import { LINE_RGB, type ThreadLayout } from './threads'

/**
 * The live hero scene: the threads from `threads.ts`, drawn as glowing ribbons
 * with WebGL2. Each thread is one instance of a single strip of triangles;
 * the vertex shader bends the strip along the thread's curve, lets it drift,
 * and pushes it away from the pointer.
 *
 * Resolves to null when WebGL2 is not available; the caller keeps the SVG
 * poster.
 *
 * This file touches no DOM, so it runs in a worker: the page hands its canvas
 * over (see `thread-scene-client.ts` and `workers/thread-scene.worker.ts`) and
 * creating the WebGL context, compiling the shaders and drawing every frame
 * all happen off the main thread. Creating a context alone can take hundreds
 * of milliseconds on a machine without a graphics chip.
 */

const SEGMENTS = 110
const INK: [number, number, number] = [7 / 255, 9 / 255, 11 / 255]

const VERTEX = /* glsl */ `#version 300 es
precision highp float;

layout(location = 0) in vec2 a_strip;    // x: position along the thread 0..1, y: side -1 or +1
layout(location = 1) in vec4 a_curveA;   // start.xy, c1.xy
layout(location = 2) in vec4 a_curveB;   // c2.xy, phase, weight
layout(location = 3) in vec3 a_color;

uniform vec2 u_focus;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_drift;
uniform float u_width;
uniform vec3 u_pointer;                  // xy in 0..1, z: strength 0..1

out float v_side;
out float v_along;
out float v_phase;
out vec3 v_color;

vec2 curve(float t) {
  float it = 1.0 - t;
  vec2 p = it * it * it * a_curveA.xy
    + 3.0 * it * it * t * a_curveA.zw
    + 3.0 * it * t * t * a_curveB.xy
    + t * t * t * u_focus;

  // Loose where the threads are scattered, still where they meet.
  float loose = it * it;
  float phase = a_curveB.z * 6.2831853;
  p.x += u_drift * loose * 0.034 * sin(t * 6.5 + u_time * 0.5 + phase);
  p.y += u_drift * loose * 0.014 * cos(t * 4.5 - u_time * 0.37 + phase * 1.7);

  // The pointer parts the threads like a hand through water.
  vec2 aspect = vec2(u_resolution.x / u_resolution.y, 1.0);
  vec2 away = (p - u_pointer.xy) * aspect;
  float distance = length(away);
  float push = u_pointer.z * 0.075 * smoothstep(0.3, 0.0, distance) * (0.2 + 0.8 * it);
  p += (away / max(distance, 0.0001)) / aspect * push;

  return p;
}

void main() {
  float t = a_strip.x;
  vec2 here = curve(t);
  vec2 ahead = curve(min(t + 0.008, 1.0));
  vec2 behind = curve(max(t - 0.008, 0.0));
  vec2 tangent = normalize((ahead - behind) * u_resolution);
  vec2 normal = vec2(-tangent.y, tangent.x);

  // Slightly thicker as the threads gather.
  float halfWidth = u_width * a_curveB.w * mix(0.85, 1.25, smoothstep(0.5, 1.0, t));
  vec2 pixel = here * u_resolution + normal * a_strip.y * halfWidth;
  vec2 clip = pixel / u_resolution * 2.0 - 1.0;

  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_side = a_strip.y;
  v_along = t;
  v_phase = a_curveB.z;
  v_color = a_color;
}
`

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;

in float v_side;
in float v_along;
in float v_phase;
in vec3 v_color;

uniform float u_time;
uniform vec3 u_line;

out vec4 outColor;

void main() {
  float d = abs(v_side);
  float core = exp(-d * d * 26.0);
  float glow = exp(-d * d * 3.2) * 0.2;

  // Faint while scattered, bright once unified.
  float presence = mix(0.07, 1.0, smoothstep(0.02, 0.9, v_along));
  presence *= smoothstep(0.0, 0.05, v_along);

  // Pulses of light travel along each thread towards the meeting point.
  float travel = fract(v_along * 1.6 - u_time * 0.14 + v_phase);
  float pulse = smoothstep(0.86, 0.985, travel) * (1.0 - smoothstep(0.985, 1.0, travel));

  vec3 color = mix(v_color, u_line, smoothstep(0.4, 0.97, v_along));
  float strength = (core + glow) * presence * (1.0 + pulse * 2.2);

  outColor = vec4(color * strength, 1.0);
}
`

export interface ThreadScene {
  resize: (width: number, height: number, pixelRatio: number) => void
  setLayout: (layout: ThreadLayout) => void
  setPointer: (x: number, y: number, active: boolean) => void
  start: () => void
  stop: () => void
  destroy: () => void
}

function shader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const created = gl.createShader(type)!
  gl.shaderSource(created, source)
  gl.compileShader(created)
  return created
}

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

/**
 * Compiles and links the program without holding up the page. Where the
 * browser can compile in the background (KHR_parallel_shader_compile, which
 * nearly all do), this waits for it a frame at a time; asking for the result
 * any earlier would block until the compiler is done.
 */
async function buildProgram(gl: WebGL2RenderingContext): Promise<WebGLProgram> {
  const vertex = shader(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = shader(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()!
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)

  const parallel = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null
  if (parallel) {
    // Give up waiting after about ten seconds; the check below then reports what happened.
    for (let frames = 0; frames < 600 && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR); frames++) {
      await nextFrame()
      if (gl.isContextLost()) throw new Error('context lost')
    }
  }

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || gl.getShaderInfoLog(vertex) || gl.getShaderInfoLog(fragment) || 'link failed'
    throw new Error(`Shaders failed to build: ${message}`)
  }
  return program
}

export async function createThreadScene(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  layout: ThreadLayout,
  options: { onSlow?: () => void } = {},
): Promise<ThreadScene | null> {
  const gl = (canvas as HTMLCanvasElement).getContext('webgl2', {
    alpha: false,
    // The ribbons fade out softly at their edges, so multisampling would only cost time.
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'default',
    preserveDrawingBuffer: false,
  })
  if (!gl) return null

  let program: WebGLProgram
  try {
    program = await buildProgram(gl)
  }
  catch (error) {
    console.warn('[hero] WebGL scene unavailable, keeping the poster.', error)
    return null
  }

  const uniforms = {
    focus: gl.getUniformLocation(program, 'u_focus'),
    resolution: gl.getUniformLocation(program, 'u_resolution'),
    time: gl.getUniformLocation(program, 'u_time'),
    drift: gl.getUniformLocation(program, 'u_drift'),
    width: gl.getUniformLocation(program, 'u_width'),
    pointer: gl.getUniformLocation(program, 'u_pointer'),
    line: gl.getUniformLocation(program, 'u_line'),
  }

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)

  // One strip, shared by every thread.
  const strip = new Float32Array((SEGMENTS + 1) * 4)
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS
    strip.set([t, -1, t, 1], i * 4)
  }
  const stripBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, stripBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  // Per-thread data: 4 + 4 + 3 floats.
  const STRIDE = 11 * 4
  const instanceBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer)
  for (const [location, size, offset] of [[1, 4, 0], [2, 4, 16], [3, 3, 32]] as const) {
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, STRIDE, offset)
    gl.vertexAttribDivisor(location, 1)
  }

  let threadCount = 0
  let focus = layout.focus

  function setLayout(next: ThreadLayout) {
    focus = next.focus
    threadCount = next.threads.length
    const data = new Float32Array(threadCount * 11)
    next.threads.forEach((thread, index) => {
      data.set([
        thread.start[0], thread.start[1], thread.c1[0], thread.c1[1],
        thread.c2[0], thread.c2[1], thread.phase, thread.weight,
        thread.rgb[0], thread.rgb[1], thread.rgb[2],
      ], index * 11)
    })
    gl!.bindBuffer(gl!.ARRAY_BUFFER, instanceBuffer)
    gl!.bufferData(gl!.ARRAY_BUFFER, data, gl!.STATIC_DRAW)
  }
  setLayout(layout)

  gl.disable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)
  gl.clearColor(INK[0], INK[1], INK[2], 1)

  let pixelRatio = 1
  let running = false
  let frame = 0
  let startedAt = 0
  let lastFrame = 0
  let drift = 0
  const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, strength: 0, target: 0 }

  // Watch the frame rate for the first second and a half; give up gracefully on slow devices.
  let measured = 0
  let measuredTime = 0
  let measuring = true

  function resize(width: number, height: number, ratio: number) {
    pixelRatio = ratio
    const w = Math.max(1, Math.round(width * ratio))
    const h = Math.max(1, Math.round(height * ratio))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl!.viewport(0, 0, w, h)
    if (!running) draw(performance.now())
  }

  function draw(now: number) {
    const seconds = (now - startedAt) / 1000
    const delta = Math.min(0.05, (now - lastFrame) / 1000 || 0.016)
    lastFrame = now

    drift += (1 - drift) * Math.min(1, delta * 0.9)
    pointer.x += (pointer.targetX - pointer.x) * Math.min(1, delta * 7)
    pointer.y += (pointer.targetY - pointer.y) * Math.min(1, delta * 7)
    pointer.strength += (pointer.target - pointer.strength) * Math.min(1, delta * 4)

    gl!.clear(gl!.COLOR_BUFFER_BIT)
    gl!.useProgram(program)
    gl!.bindVertexArray(vao)
    gl!.uniform2f(uniforms.focus, focus[0], focus[1])
    gl!.uniform2f(uniforms.resolution, canvas.width, canvas.height)
    gl!.uniform1f(uniforms.time, seconds)
    gl!.uniform1f(uniforms.drift, drift)
    gl!.uniform1f(uniforms.width, 9 * pixelRatio)
    gl!.uniform3f(uniforms.pointer, pointer.x, pointer.y, pointer.strength)
    gl!.uniform3f(uniforms.line, LINE_RGB[0], LINE_RGB[1], LINE_RGB[2])
    gl!.drawArraysInstanced(gl!.TRIANGLE_STRIP, 0, (SEGMENTS + 1) * 2, threadCount)
  }

  function loop(now: number) {
    if (!running) return
    const previous = lastFrame
    draw(now)

    if (measuring && previous) {
      measured++
      measuredTime += now - previous
      if (measured === 90) {
        measuring = false
        if (measuredTime / measured > 45) {
          options.onSlow?.()
          return
        }
      }
    }
    frame = requestAnimationFrame(loop)
  }

  function start() {
    if (running) return
    running = true
    const now = performance.now()
    if (!startedAt) startedAt = now
    lastFrame = 0
    frame = requestAnimationFrame(loop)
  }

  function stop() {
    running = false
    cancelAnimationFrame(frame)
  }

  return {
    resize,
    setLayout,
    setPointer(x, y, active) {
      pointer.targetX = x
      pointer.targetY = y
      pointer.target = active ? 1 : 0
    },
    start,
    stop,
    destroy() {
      stop()
      gl.deleteBuffer(stripBuffer)
      gl.deleteBuffer(instanceBuffer)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
      // Hand the context back now, rather than whenever the canvas is collected.
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
