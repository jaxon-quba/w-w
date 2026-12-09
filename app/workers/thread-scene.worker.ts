import { createThreadScene, type ThreadScene } from '../utils/thread-scene'
import type { ThreadLayout } from '../utils/threads'

/**
 * Runs the hero's WebGL scene off the main thread. The page transfers its
 * canvas here and then only sends small messages (size, pointer, start, stop);
 * see `utils/thread-scene-client.ts` for the other end.
 */
export type SceneRequest =
  | { type: 'init', canvas: OffscreenCanvas, layout: ThreadLayout }
  | { type: 'resize', width: number, height: number, pixelRatio: number }
  | { type: 'layout', layout: ThreadLayout }
  | { type: 'pointer', x: number, y: number, active: boolean }
  | { type: 'run', running: boolean }

export type SceneReply = { type: 'ready' } | { type: 'failed' } | { type: 'slow' }

interface WorkerScope {
  onmessage: ((event: MessageEvent<SceneRequest>) => void) | null
  postMessage: (message: SceneReply) => void
}

const scope = self as unknown as WorkerScope

let scene: ThreadScene | null = null
// What the page has asked for so far. Requests can arrive while the scene is
// still being prepared; they are applied as soon as it exists.
let size: { width: number, height: number, pixelRatio: number } | null = null
let layout: ThreadLayout | null = null
let running = false

scope.onmessage = async ({ data }) => {
  switch (data.type) {
    case 'init': {
      layout = data.layout
      const created = await createThreadScene(data.canvas, data.layout, {
        onSlow: () => scope.postMessage({ type: 'slow' }),
      }).catch(() => null)
      if (!created) {
        scope.postMessage({ type: 'failed' })
        return
      }
      scene = created
      if (layout !== data.layout) scene.setLayout(layout)
      if (size) scene.resize(size.width, size.height, size.pixelRatio)
      if (running) scene.start()
      scope.postMessage({ type: 'ready' })
      break
    }
    case 'resize':
      size = { width: data.width, height: data.height, pixelRatio: data.pixelRatio }
      scene?.resize(data.width, data.height, data.pixelRatio)
      break
    case 'layout':
      layout = data.layout
      scene?.setLayout(data.layout)
      break
    case 'pointer':
      scene?.setPointer(data.x, data.y, data.active)
      break
    case 'run':
      running = data.running
      if (running) scene?.start()
      else scene?.stop()
      break
  }
}
