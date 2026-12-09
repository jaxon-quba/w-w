import SceneWorker from '../workers/thread-scene.worker?worker'
import type { SceneReply, SceneRequest } from '../workers/thread-scene.worker'
import type { ThreadScene } from './thread-scene'
import type { ThreadLayout } from './threads'

/**
 * The page's end of the hero scene. It hands the canvas to a worker, which
 * does all the WebGL work (see `workers/thread-scene.worker.ts`), and returns
 * the same controls the scene itself has.
 *
 * Returns null where a canvas cannot be handed to a worker (older browsers);
 * the hero then keeps its SVG poster. A canvas can be handed over only once,
 * so call this once per canvas element.
 */
export function createWorkerThreadScene(
  canvas: HTMLCanvasElement,
  layout: ThreadLayout,
  on: { ready: () => void, failed: () => void, slow: () => void },
): ThreadScene | null {
  if (typeof Worker === 'undefined' || typeof canvas.transferControlToOffscreen !== 'function') return null

  let worker: Worker
  try {
    const offscreen = canvas.transferControlToOffscreen()
    worker = new SceneWorker()
    // Plain data only: the layout may be a reactive object.
    const init: SceneRequest = { type: 'init', canvas: offscreen, layout: JSON.parse(JSON.stringify(layout)) }
    worker.postMessage(init, [offscreen])
  }
  catch {
    return null
  }

  const send = (message: SceneRequest) => worker.postMessage(message)

  worker.onmessage = ({ data }: MessageEvent<SceneReply>) => on[data.type]()
  worker.onerror = () => on.failed()

  // Pointer positions arrive far more often than frames are drawn; send the latest once per frame.
  let pointer: { x: number, y: number, active: boolean } | null = null
  let pointerFrame = 0

  return {
    resize: (width, height, pixelRatio) => send({ type: 'resize', width, height, pixelRatio }),
    setLayout: next => send({ type: 'layout', layout: JSON.parse(JSON.stringify(next)) }),
    setPointer(x, y, active) {
      pointer = { x, y, active }
      if (pointerFrame) return
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0
        if (pointer) send({ type: 'pointer', ...pointer })
      })
    },
    start: () => send({ type: 'run', running: true }),
    stop: () => send({ type: 'run', running: false }),
    destroy() {
      cancelAnimationFrame(pointerFrame)
      // Ending the worker releases its WebGL context with it.
      worker.terminate()
    },
  }
}
