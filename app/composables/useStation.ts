import { stationIndex, type StationName } from '~/world/config'
import type { WorldState } from '~/world/scene'

/**
 * Puts the flock at this page's station. The page opens with the flock
 * loose; a moment later it gathers into the station's formation, as the
 * page's answer is given. `said` turns true at that moment.
 */
export function useStation(station: StationName, extra: Partial<WorldState> = {}) {
  const world = useWorld()
  const said = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  onMounted(() => {
    world.setCovered(false)
    delete document.documentElement.dataset.covered
    // The world is this page's first screen, and scrolls away with it.
    world.setTravels(true)
    world.set({ phase: 0, variant: 0, mosaic: 0, picture: 0, ...extra, station: stationIndex(station), lock: 0 })
    timer = setTimeout(() => {
      said.value = true
      world.set({ ...extra, lock: 1 })
    }, 420)
  })
  onBeforeUnmount(() => {
    clearTimeout(timer)
    world.setTravels(false)
  })

  return { said, world }
}

/**
 * For pages that are plain reading (the policies) or that must not be
 * disturbed (payments): the world is not drawn behind them.
 */
export function useCoveredWorld() {
  const world = useWorld()
  onMounted(() => {
    document.documentElement.dataset.covered = ''
    world.setCovered(true)
  })
  onBeforeUnmount(() => {
    delete document.documentElement.dataset.covered
    world.setCovered(false)
  })
}
