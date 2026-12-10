import type { InjectionKey } from 'vue'
import type { WorldState } from '~/world/scene'

/**
 * The home page as a film: the page's scroll position decides where the
 * camera is on the runway and what the flock is doing.
 *
 * Each chapter is a tall block with a screen-high stage that stays put while
 * the block scrolls past. `progress` runs from 0 to 1 over that time. Between
 * two chapters there is one screen of travel, with no words, while the camera
 * flies to the next station.
 *
 * Without scripts, with reduced motion, or where the world cannot run, none
 * of this starts: chapters are ordinary sections, one after another, each
 * with its still frame and all of its words.
 */

export interface ChapterEntry {
  element: HTMLElement
  /** The station on the runway this chapter holds. */
  station: number
  progress: Ref<number>
  /** What the world does at each point of the chapter. */
  score: (progress: number) => Partial<WorldState>
  top: number
  height: number
}

export interface Film {
  /** True when the film is running: stages are held and words arrive with the scroll. */
  on: Ref<boolean>
  register(entry: Omit<ChapterEntry, 'top' | 'height'>): () => void
  /** Works the state out again, when something other than scrolling changed it. */
  refresh(): void
}

export const FILM: InjectionKey<Film> = Symbol('film')

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** How firmly the flock holds its formation through a chapter: it gathers, holds, and lets go. */
export const gatherAndRelease = (progress: number) => smoothstep(0.12, 0.42, progress) * (1 - smoothstep(0.88, 0.99, progress))

/**
 * Whether this visit gets the film and the live world. It is decided once, by
 * a few lines of script in the page's head (nuxt.config.ts), before anything
 * is drawn: not with reduced motion, not with data saver, not on a browser
 * that cannot run the world, and not when the address says `?world=0`.
 */
export function filmWanted(): boolean {
  return import.meta.client && document.documentElement.classList.contains('film')
}

export function provideFilm(): Film {
  const world = useWorld()
  const on = ref(false)
  const chapters: ChapterEntry[] = []
  let frame = 0

  function measure() {
    for (const chapter of chapters) {
      const box = chapter.element.getBoundingClientRect()
      chapter.top = box.top + window.scrollY
      chapter.height = box.height
    }
    chapters.sort((a, b) => a.top - b.top)
  }

  function update() {
    frame = 0
    if (!chapters.length) return
    const y = window.scrollY
    const screen = window.innerHeight
    let station = chapters[0]!.station
    let state: Partial<WorldState> = {}
    for (let i = 0; i < chapters.length; i++) {
      const chapter = chapters[i]!
      const held = Math.max(1, chapter.height - screen)
      const progress = on.value ? clamp01((y - chapter.top) / held) : (y + screen * 0.5 >= chapter.top ? 0.6 : 0)
      chapter.progress.value = progress
      const end = chapter.top + held
      const next = chapters[i + 1]
      if (y >= chapter.top - 1 || i === 0) {
        station = chapter.station
        state = chapter.score(progress)
        if (next && y > end) {
          // Between two chapters: flying to the next station, in formation with nobody.
          const travel = smoothstep(0, 1, clamp01((y - end) / Math.max(1, next.top - end)))
          station = chapter.station + (next.station - chapter.station) * travel
          state = { ...chapter.score(1), lock: 0 }
        }
      }
    }
    world.set({ picture: 0, mosaic: 0, phase: 0, variant: 0, ...state, station })
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update)
  }

  const remeasure = () => {
    measure()
    schedule()
  }

  onMounted(() => {
    on.value = filmWanted()
    nextTick(() => {
      remeasure()
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', remeasure, { passive: true })
      // Fonts and pictures arriving change the page's height.
      document.fonts?.ready.then(remeasure)
      window.addEventListener('load', remeasure, { once: true })
    })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', remeasure)
    cancelAnimationFrame(frame)
  })

  const film: Film = {
    on,
    register(entry) {
      const chapter: ChapterEntry = { ...entry, top: 0, height: 0 }
      chapters.push(chapter)
      if (import.meta.client) nextTick(remeasure)
      return () => {
        const index = chapters.indexOf(chapter)
        if (index >= 0) chapters.splice(index, 1)
      }
    },
    refresh: schedule,
  }
  provide(FILM, film)
  return film
}
