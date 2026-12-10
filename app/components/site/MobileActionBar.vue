<script setup lang="ts">
import { site } from '#content'

/**
 * On phones, the main action stays within reach of the thumb: a bar at the
 * bottom of the screen that appears once the visitor has scrolled past the
 * first screen, and steps aside wherever the page shows the same button
 * itself or a form is on screen.
 */
const route = useRoute()
const { isOpen: briefOpen } = useBrief()
const { isOpen: menuOpen } = useMobileNav()
const { isOpen: paletteOpen } = usePalette()
const briefPreset = usePageBriefPreset()

const scrolledPast = ref(false)
const pageButtonVisible = ref(false)

const hiddenOnRoute = computed(() => route.path === '/start')
const visible = computed(() =>
  scrolledPast.value && !pageButtonVisible.value && !hiddenOnRoute.value && !briefOpen.value && !menuOpen.value && !paletteOpen.value,
)

let observer: IntersectionObserver | null = null
let pageChanges: MutationObserver | null = null
let inView = new Set<Element>()
let ticking = false

/** An element that has left the page no longer counts, whether or not the observer said so. */
function updatePageButtonVisible() {
  for (const element of inView) {
    if (!element.isConnected) inView.delete(element)
  }
  pageButtonVisible.value = inView.size > 0
}

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    ticking = false
    scrolledPast.value = window.scrollY > window.innerHeight * 0.7
    updatePageButtonVisible()
  })
}

function watchPageButtons() {
  observer?.disconnect()
  inView = new Set()
  pageButtonVisible.value = false
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      // "Visible" means mostly on screen, or filling most of the screen (the footer).
      const shown = entry.target.isConnected && (
        entry.intersectionRatio >= 0.6
        || entry.intersectionRect.height >= (entry.rootBounds?.height ?? Infinity) * 0.5
      )
      if (shown) inView.add(entry.target)
      else inView.delete(entry.target)
    }
    updatePageButtonVisible()
  }, { threshold: [0, 0.2, 0.6, 1] })
  // The page's own brief buttons and the footer make the bar redundant, and
  // it must never sit on top of a form someone is filling in.
  for (const element of document.querySelectorAll('main [data-brief-open], main form, .site-footer')) observer.observe(element)
}

onMounted(() => {
  onScroll()
  watchPageButtons()
  window.addEventListener('scroll', onScroll, { passive: true })

  // Start again whenever the page inside <main> is replaced. Waiting for the
  // element itself to change, rather than for the route, matters: during a
  // page transition the old page is still there for a moment.
  const main = document.getElementById('main')
  if (main) {
    pageChanges = new MutationObserver(() => requestAnimationFrame(watchPageButtons))
    pageChanges.observe(main, { childList: true })
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  observer?.disconnect()
  pageChanges?.disconnect()
})
</script>

<template>
  <div class="action-bar" :class="{ 'is-visible': visible }" :inert="!visible">
    <Btn :brief="briefPreset" class="flex-1">
      Start a project
    </Btn>
    <a :href="site.contact.telegram.url" target="_blank" rel="noopener" class="action-bar-icon" aria-label="Message us on Telegram (opens in a new tab)">
      <Icon name="ph:telegram-logo" />
    </a>
    <a :href="`mailto:${site.contact.email}`" class="action-bar-icon" aria-label="Email us">
      <Icon name="ph:envelope-simple" />
    </a>
  </div>
</template>

<style>
.action-bar {
  position: fixed;
  left: 0.75rem;
  right: 0.75rem;
  bottom: max(0.75rem, env(safe-area-inset-bottom));
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem;
  border-radius: 999px;
  border: 1px solid rgb(255 255 255 / 0.14);
  background: rgb(11 14 17 / 0.86);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  backdrop-filter: blur(18px) saturate(1.4);
  box-shadow: 0 20px 50px -10px rgb(0 0 0 / 0.6);
  transform: translate3d(0, 160%, 0);
  transition: transform 0.6s var(--ease-out-expo);

  /* The bar is always dark, whatever section is behind it. */
  --fg: #f4f1ea;
  --bg: var(--color-ink-900);
  --accent: var(--color-line-400);
  --on-accent: #03110f;
}

.action-bar.is-visible {
  transform: none;
}

@media (min-width: 64rem) {
  .action-bar {
    display: none;
  }
}

.action-bar-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: 1px solid rgb(255 255 255 / 0.16);
  color: #f4f1ea;
  font-size: 1.25rem;
}
</style>
