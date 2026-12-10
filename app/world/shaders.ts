/**
 * The shaders of the world. Colours are written as they should appear on
 * screen; nothing is converted on the way out (see scene.ts).
 */

/** Turns a dart's own coordinates into the world's, from its position, heading and up. */
const DART_PLACEMENT = /* glsl */ `
  attribute vec3 iPos;
  attribute vec3 iDir;
  attribute vec3 iUp;
  attribute vec3 iCol;
  attribute float iSize;
  uniform float uSize;

  vec3 dartX;
  vec3 dartY;
  vec3 dartZ;

  vec3 placeDart(vec3 local) {
    dartZ = normalize(iDir);
    vec3 side = cross(iUp, dartZ);
    float sideLength = length(side);
    // A dart pointing straight up has no "side" from up alone.
    dartX = sideLength > 0.001 ? side / sideLength : normalize(cross(vec3(0.0, 0.0, 1.0), dartZ));
    dartY = cross(dartZ, dartX);
    local *= uSize * iSize;
    return iPos + dartX * local.x + dartY * local.y + dartZ * local.z;
  }
`

export const dartVertex = /* glsl */ `
  ${DART_PLACEMENT}
  attribute vec3 bary;
  varying vec3 vNormal;
  varying vec3 vBary;
  varying vec3 vCol;
  varying float vDistance;

  void main() {
    vec3 world = placeDart(position);
    vNormal = dartX * normal.x + dartY * normal.y + dartZ * normal.z;
    vBary = bary;
    vCol = iCol;
    vec4 view = viewMatrix * vec4(world, 1.0);
    vDistance = -view.z;
    gl_Position = projectionMatrix * view;
  }
`

export const dartFragment = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uKey;
  uniform vec3 uSky;
  uniform vec3 uBounce;
  uniform vec3 uPaper;
  uniform vec3 uInk;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uWhiteout;
  varying vec3 vNormal;
  varying vec3 vBary;
  varying vec3 vCol;
  varying float vDistance;

  void main() {
    vec3 n = normalize(vNormal);
    if (!gl_FrontFacing) n = -n;
    float facing = dot(n, uLight);
    // Paper: soft on the lit side, and a little light comes through from behind.
    float lit = clamp(facing * 0.7 + 0.3, 0.0, 1.0);
    float through = clamp(-facing, 0.0, 1.0) * 0.12;
    vec3 ambient = mix(uBounce, uSky, n.y * 0.5 + 0.5);
    vec3 colour = min(vCol * (ambient + uKey * (lit + through)), vec3(1.0));
    // A soft sheen where a face turns to the light: it is what shows the folds of dark paper.
    float sheen = pow(clamp(facing, 0.0, 1.0), 6.0);
    colour += sheen * 0.11 * (1.0 - dot(vCol, vec3(0.333)));

    // A pencil line along every edge and fold, so white paper reads on a white floor.
    vec3 width = fwidth(vBary);
    vec3 inside = smoothstep(vec3(0.0), width * 1.2, vBary);
    float edge = 1.0 - min(min(inside.x, inside.y), inside.z);
    float fine = clamp(1.0 - max(max(width.x, width.y), width.z) * 2.4, 0.0, 1.0);
    // On dark paper the line is lighter than the paper instead.
    float dark = 1.0 - smoothstep(0.2, 0.6, dot(vCol, vec3(0.333)));
    colour = mix(colour, mix(uInk, vec3(0.34), dark), edge * (0.07 + 0.3 * fine));

    float fog = smoothstep(uFogNear, uFogFar, vDistance);
    colour = mix(colour, uPaper, max(fog, uWhiteout));
    gl_FragColor = vec4(colour, 1.0);
  }
`

/** A dart's shadow: the dart itself, laid on the floor along the light. */
export const dartShadowVertex = /* glsl */ `
  ${DART_PLACEMENT}
  uniform vec3 uLight;
  varying float vHeight;

  void main() {
    vec3 world = placeDart(position);
    vHeight = max(world.y, 0.0);
    world.xz -= uLight.xz * (world.y / uLight.y);
    world.y = 0.0;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`

/** The same, for one object (the ring, the screen). */
export const objectShadowVertex = /* glsl */ `
  uniform vec3 uLight;
  varying float vHeight;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vHeight = max(world.y, 0.0);
    world.xz -= uLight.xz * (world.y / uLight.y);
    world.y = 0.0;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

export const shadowFragment = /* glsl */ `
  uniform float uStrength;
  uniform float uFalloff;
  varying float vHeight;

  void main() {
    // The higher the dart, the fainter its shadow.
    float alpha = uStrength * exp(-vHeight * uFalloff);
    gl_FragColor = vec4(alpha);
  }
`

export const floorVertex = /* glsl */ `
  varying vec3 vWorld;
  varying float vDistance;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 view = viewMatrix * world;
    vDistance = -view.z;
    gl_Position = projectionMatrix * view;
  }
`

/**
 * The studio floor: a cutting-mat grid, and an airfield painted on it. The
 * lines are computed, so they stay sharp at any distance; only the numerals
 * come from a picture.
 */
export const floorFragment = /* glsl */ `
  uniform sampler2D tShadow;
  uniform sampler2D tNumerals;
  uniform float uHasNumerals;
  uniform vec2 uResolution;
  uniform float uRunwayX;
  uniform vec3 uNumeral;
  uniform float uAccent;
  uniform float uSpacing;
  uniform float uStations;
  uniform vec3 uPaper;
  uniform vec3 uPaint;
  uniform vec3 uOrange;
  uniform vec3 uShadow;
  uniform float uShadowStrength;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uWhiteout;
  uniform float uMarkings;
  varying vec3 vWorld;
  varying float vDistance;

  // 1 inside a band of half-width w around 0, with an edge one pixel soft.
  float band(float d, float w) {
    float soft = fwidth(d) * 0.75;
    return 1.0 - smoothstep(w - soft, w + soft, abs(d));
  }

  float box(vec2 p, vec2 centre, vec2 extent) {
    vec2 d = abs(p - centre) - extent;
    vec2 soft = fwidth(p) * 0.75;
    vec2 inside = 1.0 - smoothstep(-soft, soft, d);
    return inside.x * inside.y;
  }

  void main() {
    float x = vWorld.x - uRunwayX;
    float z = vWorld.z;
    vec3 colour = uPaper;

    // Lines thinner than a pixel fade out instead of shimmering.
    float detail = clamp(1.0 - fwidth(z) * 0.55, 0.0, 1.0);
    float paint = 0.0;
    float accent = 0.0;

    // The mat: a fine grid, heavier every five units.
    vec2 cell = abs(fract(vec2(x, z) + 0.5) - 0.5);
    vec2 cell5 = abs(fract(vec2(x, z) / 5.0 + 0.5) - 0.5) * 5.0;
    float grid = max(band(cell.x, 0.012), band(cell.y, 0.012)) * 0.2;
    grid = max(grid, max(band(cell5.x, 0.02), band(cell5.y, 0.02)) * 0.38);
    paint = max(paint, grid * detail * detail);

    // The runway: two fine edges and a dashed centre line.
    paint = max(paint, band(abs(x) - 5.6, 0.035) * 0.75);
    float dash = step(fract(z / 4.0), 0.56);
    float centreLine = band(x, 0.075) * dash * 0.9;

    // Around each station: threshold bars, a painted number, and two aiming blocks.
    float station = clamp(floor(-z / uSpacing + 0.5), 0.0, uStations - 1.0);
    float local = z + station * uSpacing;
    // Where the number is painted on the centre line, the line stops for it, as on a real runway.
    float onLine = uAccent * step(abs(uNumeral.z), 1.5) * step(uNumeral.x - 0.7, local) * step(local, uNumeral.x + uNumeral.y + 0.7);
    paint = max(paint, centreLine * (1.0 - onLine));
    float bars = step(abs(local - 12.6), 1.5) * step(0.7, abs(x)) * step(abs(x), 5.0)
      * step(fract((abs(x) - 0.7) / 0.72), 0.5);
    paint = max(paint, bars * 0.85);
    // A short orange bar across the centre line marks where the formation hangs.
    accent = box(vec2(x, local), vec2(0.0, 0.0), vec2(1.1, 0.06)) * uAccent;

    if (uHasNumerals * uAccent > 0.5) {
      vec2 uv = vec2((x - uNumeral.z + 1.45) / 2.9, (local - uNumeral.x) / uNumeral.y);
      if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
        // The picture holds twelve numbers, four across and three down.
        float column = mod(station, 4.0);
        float row = floor(station / 4.0);
        vec2 atlas = vec2((column + uv.x) / 4.0, (row + uv.y) / 3.0);
        paint = max(paint, texture2D(tNumerals, atlas).r * 0.95);
      }
    }

    colour = mix(colour, uPaint, paint * uMarkings);
    colour = mix(colour, uOrange, accent * uMarkings * 0.9);

    float shadow = texture2D(tShadow, gl_FragCoord.xy / uResolution).r;
    colour = mix(colour, colour * uShadow, clamp(shadow * uShadowStrength, 0.0, 1.0));

    float fog = smoothstep(uFogNear, uFogFar, vDistance);
    colour = mix(colour, uPaper, max(fog, uWhiteout));
    gl_FragColor = vec4(colour, 1.0);
  }
`

export const objectVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec2 vUv;
  varying float vDistance;

  void main() {
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 view = viewMatrix * modelMatrix * vec4(position, 1.0);
    vDistance = -view.z;
    gl_Position = projectionMatrix * view;
  }
`

/** A solid object in one colour, lit like the darts: the ring. */
export const solidFragment = /* glsl */ `
  uniform vec3 uColour;
  uniform vec3 uLight;
  uniform vec3 uKey;
  uniform vec3 uSky;
  uniform vec3 uBounce;
  uniform vec3 uPaper;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uWhiteout;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying float vDistance;

  void main() {
    vec3 n = normalize(vNormal);
    float lit = clamp(dot(n, uLight) * 0.5 + 0.5, 0.0, 1.0);
    vec3 ambient = mix(uBounce, uSky, n.y * 0.5 + 0.5);
    vec3 colour = uColour * (ambient * 0.9 + uKey * lit * 1.25);
    float fog = smoothstep(uFogNear, uFogFar, vDistance);
    colour = mix(colour, uPaper, max(fog, uWhiteout));
    gl_FragColor = vec4(colour, uOpacity);
  }
`

/** The product's real screen, as a card with a thin ink edge. */
export const pictureFragment = /* glsl */ `
  uniform sampler2D tPicture;
  uniform vec3 uInk;
  uniform vec3 uPaper;
  uniform float uOpacity;
  uniform float uWhiteout;
  uniform vec2 uSizePx;
  varying vec2 vUv;

  void main() {
    // The picture arrives upside down from an ImageBitmap.
    vec3 colour = texture2D(tPicture, vec2(vUv.x, 1.0 - vUv.y)).rgb;
    vec2 edge = min(vUv, 1.0 - vUv) * uSizePx;
    float line = 1.0 - smoothstep(0.012, 0.022, min(edge.x, edge.y));
    colour = mix(colour, uInk, line);
    colour = mix(colour, uPaper, uWhiteout);
    gl_FragColor = vec4(colour, uOpacity);
  }
`

export const screenVertex = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

/** One direction of a soft blur, for the shadows. */
export const blurFragment = /* glsl */ `
  uniform sampler2D tSource;
  uniform vec2 uStep;
  varying vec2 vUv;

  void main() {
    vec4 sum = texture2D(tSource, vUv) * 0.227027;
    sum += texture2D(tSource, vUv + uStep * 1.384615) * 0.316216;
    sum += texture2D(tSource, vUv - uStep * 1.384615) * 0.316216;
    sum += texture2D(tSource, vUv + uStep * 3.230769) * 0.070270;
    sum += texture2D(tSource, vUv - uStep * 3.230769) * 0.070270;
    gl_FragColor = sum;
  }
`

/**
 * The last step: focus. What is at the formation's distance stays sharp;
 * the floor at the visitor's feet and the far end of the runway go soft, as
 * they do when a small model is photographed up close.
 */
export const focusFragment = (taps: number) => /* glsl */ `
  uniform sampler2D tColour;
  uniform sampler2D tDepth;
  uniform vec2 uTexel;
  uniform float uNear;
  uniform float uFar;
  uniform float uFocus;
  uniform float uRange;
  uniform float uMaxBlur;
  uniform float uGrain;
  uniform float uTime;
  varying vec2 vUv;

  float distanceAt(vec2 uv) {
    float depth = texture2D(tDepth, uv).x * 2.0 - 1.0;
    return 2.0 * uNear * uFar / (uFar + uNear - depth * (uFar - uNear));
  }

  // How blurred a point at this distance is, in pixels.
  float blurAt(float distance) {
    float off = (distance - uFocus) / uFocus;
    // Things nearer than the focus blur faster than things beyond it.
    off = off < 0.0 ? -off * 1.7 : off * 0.62;
    return clamp((off - uRange) / (1.0 - uRange), 0.0, 1.0) * uMaxBlur;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec3 colour = texture2D(tColour, vUv).rgb;
    ${taps > 0 ? /* glsl */ `
    float radius = blurAt(distanceAt(vUv));
    if (radius > 0.5) {
      vec3 sum = colour;
      float weight = 1.0;
      float turn = hash(vUv * 937.0) * 6.2831853;
      for (int i = 0; i < ${taps}; i++) {
        float fi = float(i) + 0.5;
        float r = sqrt(fi / ${taps}.0);
        float a = fi * 2.39996323 + turn;
        vec2 uv = vUv + vec2(cos(a), sin(a)) * r * radius * uTexel;
        // A sharp neighbour does not smear into a soft area, and the reverse.
        float theirs = blurAt(distanceAt(uv));
        float w = clamp(theirs - r * radius + 1.5, 0.0, 1.0);
        sum += texture2D(tColour, uv).rgb * w;
        weight += w;
      }
      colour = sum / weight;
    }` : ''}
    // No darkening towards the edges: they meet the page, which is the floor's own colour.
    colour += (hash(vUv * 1217.0 + uTime) - 0.5) * uGrain;
    gl_FragColor = vec4(colour, 1.0);
  }
`
