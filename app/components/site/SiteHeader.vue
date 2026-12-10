<script setup lang="ts">
import { navigation } from '#content'

/**
 * The floating header. It reads which surface (ink or paper) is underneath it
 * and takes that surface's colours, so it stays legible over every section.
 */
const groups = navigation()
const route = useRoute()
const { open: openPalette } = usePalette()
const { open: openMobileNav } = useMobileNav()
const briefPreset = usePageBriefPreset()

const headerEl = ref<HTMLElement | null>(null)
// The first paint uses what the page declares; after that the header measures (see readSurface).
const surface = ref<'ink' | 'paper'>(route.meta.headerSurface === 'paper' ? 'paper' : 'ink')
const scrolled = ref(false)
const hidden = ref(false)
const activeGroup = ref<string | null>(null)

const active = computed(() => groups.find(group => group.label === activeGroup.value) ?? null)

let closeTimer: ReturnType<typeof setTimeout> | undefined
let openTimer: ReturnType<typeof setTimeout> | undefined
// True while the open menu was opened by the pointer resting on its button.
let openedByHover = false

// How long the pointer must rest on another button before an open menu
// switches to it. A pointer heading diagonally from a button to a link in
// its menu crosses the neighbouring buttons on the way; this lets it pass.
const SWITCH_DELAY = 220

function show(label: string, delay = 70) {
  clearTimeout(closeTimer)
  clearTimeout(openTimer)
  const wait = activeGroup.value && activeGroup.value !== label ? SWITCH_DELAY : activeGroup.value ? 0 : delay
  openTimer = setTimeout(() => {
    if (activeGroup.value !== label) openedByHover = true
    activeGroup.value = label
  }, wait)
}

/** The pointer left a button before the menu switched to it: it was only passing. */
function cancelOpen() {
  clearTimeout(openTimer)
}

/** The pointer is over the header bar or the open menu: keep the menu open. */
function keepOpen() {
  clearTimeout(closeTimer)
}

function scheduleClose(delay = 300) {
  clearTimeout(openTimer)
  clearTimeout(closeTimer)
  closeTimer = setTimeout(() => {
    activeGroup.value = null
    openedByHover = false
  }, delay)
}

function toggle(label: string) {
  clearTimeout(openTimer)
  clearTimeout(closeTimer)
  // A mouse reaches the button before it clicks it, so the menu is already
  // open by then. That click keeps it open; it must not close what it just opened.
  const keepOpen = activeGroup.value === label && openedByHover
  openedByHover = false
  if (keepOpen) return
  activeGroup.value = activeGroup.value === label ? null : label
}

function closeNow(returnFocus = false) {
  const label = activeGroup.value
  clearTimeout(openTimer)
  clearTimeout(closeTimer)
  openedByHover = false
  activeGroup.value = null
  if (returnFocus && label) {
    headerEl.value?.querySelector<HTMLElement>(`[data-nav-trigger="${label}"]`)?.focus()
  }
}

function onFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (!next || !headerEl.value?.contains(next)) scheduleClose(0)
}

const isCurrent = (href: string) => route.path === href || route.path.startsWith(`${href}/`)

let lastY = 0
let ticking = false

function readSurface() {
  ticking = false
  const y = window.scrollY
  scrolled.value = y > 12

  // Hide on the way down, show on the way up. Never hide while a menu is open.
  const delta = y - lastY
  if (Math.abs(delta) > 6) {
    hidden.value = delta > 0 && y > 480 && !activeGroup.value
    lastY = y
  }

  const header = headerEl.value
  if (!header) return
  const probeY = header.getBoundingClientRect().height / 2 + 14
  const found = document
    .elementsFromPoint(window.innerWidth / 2, probeY)
    .find(element => !header.contains(element) && element.closest('[data-theme]'))
  const theme = found?.closest<HTMLElement>('[data-theme]')?.dataset.theme
  if (theme === 'ink' || theme === 'paper') surface.value = theme
}

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(readSurface)
}

onMounted(() => {
  readSurface()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  clearTimeout(openTimer)
  clearTimeout(closeTimer)
})

const nuxtApp = useNuxtApp()
nuxtApp.hook('page:finish', () => {
  closeNow()
  hidden.value = false
  if (import.meta.client) requestAnimationFrame(readSurface)
})
// The new page is only in place once its transition has finished; until then
// the old page may still be what lies under the header.
nuxtApp.hook('page:transition:finish', () => {
  if (import.meta.client) requestAnimationFrame(readSurface)
})
</script>

<template>
  <header
    ref="headerEl"
    class="site-header"
    :class="{ 'is-scrolled': scrolled, 'is-hidden': hidden, 'is-open': !!active }"
    :data-surface="surface"
    @keydown.esc="closeNow(true)"
    @focusout="onFocusOut"
  >
    <div class="wrap-flush">
      <div
        class="header-bar"
        @pointerenter="$event.pointerType === 'mouse' && keepOpen()"
        @pointerleave="$event.pointerType === 'mouse' && scheduleClose()"
      >
        <NuxtLink to="/" class="header-logo" aria-label="YBX Labs home">
          <LogoFull class="h-[1.55rem] w-auto" />
        </NuxtLink>

        <nav class="header-nav" aria-label="Main">
          <div
            v-for="group in groups"
            :key="group.label"
            class="contents"
            @pointerenter="$event.pointerType === 'mouse' && show(group.label)"
            @pointerleave="$event.pointerType === 'mouse' && cancelOpen()"
          >
            <button
              type="button"
              class="nav-trigger"
              :class="{ 'is-current': isCurrent(group.href) || group.links.some(link => isCurrent(link.href)) }"
              :data-nav-trigger="group.label"
              :aria-expanded="activeGroup === group.label"
              aria-controls="header-mega"
              @click="toggle(group.label)"
            >
              {{ group.label }}
              <Icon name="ph:caret-down" class="nav-caret" :class="{ 'rotate-180': activeGroup === group.label }" />
            </button>
          </div>
          <NuxtLink to="/contact-us" class="nav-trigger" :class="{ 'is-current': isCurrent('/contact-us') }">Contact</NuxtLink>
        </nav>

        <div class="header-actions">
          <button type="button" class="palette-button" aria-keyshortcuts="Control+K Meta+K" aria-haspopup="dialog" @click="openPalette()">
            <Icon name="ph:magnifying-glass" class="text-[1.05rem]" />
            <span class="max-xl:sr-only">Search</span>
            <kbd class="hidden xl:inline-flex" aria-hidden="true">Ctrl K</kbd>
          </button>
          <Btn :brief="briefPreset" size="sm" class="max-sm:hidden">
            Start a project
          </Btn>
          <button type="button" class="menu-button" aria-label="Open menu" aria-haspopup="dialog" @click="openMobileNav()">
            <Icon name="ph:list" class="text-[1.35rem]" />
          </button>
        </div>
      </div>

      <div
        id="header-mega"
        class="header-mega"
        :class="{ 'is-visible': !!active }"
        :inert="!active"
        @pointerenter="$event.pointerType === 'mouse' && keepOpen()"
        @pointerleave="$event.pointerType === 'mouse' && scheduleClose()"
      >
        <div v-if="active" :key="active.label" class="mega-inner">
          <div class="mega-aside">
            <p class="t-label text-faint">{{ active.label }}</p>
            <NuxtLink :to="active.href" class="mega-all" @click="closeNow()">
              <span v-if="active.label === 'Products'">Four products, built in-house</span>
              <span v-else-if="active.label === 'Services'">The team behind the products, for hire</span>
              <span v-else>One accountable team</span>
              <span class="link mt-4 text-sm">
                {{ active.label === 'Company' ? 'About YBX Labs' : `All ${active.label.toLowerCase()}` }}
                <Icon name="ph:arrow-right" />
              </span>
            </NuxtLink>
          </div>
          <ul class="mega-links" :class="active.links.length > 5 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'">
            <li v-for="link in active.links" :key="link.href">
              <NuxtLink :to="link.href" class="mega-link" :aria-current="route.path === link.href ? 'page' : undefined" @click="closeNow()">
                <span class="mega-link-title">
                  {{ link.label }}
                  <Icon name="ph:arrow-right" class="mega-link-arrow" />
                </span>
                <span v-if="link.description" class="mega-link-text">{{ link.description }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </header>
</template>

<style>
.site-header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  padding-top: max(0.75rem, env(safe-area-inset-top));
  transition: transform 0.5s var(--ease-out-expo);
  pointer-events: none;

  --h-fg: #f4f1ea;
  --h-muted: #a4abb3;
  --h-bg: rgb(9 12 15 / 0.62);
  --h-solid: rgb(11 14 17 / 0.94);
  --h-border: rgb(255 255 255 / 0.1);
  --h-hover: rgb(255 255 255 / 0.07);
  --h-accent: var(--color-line-400);
  --h-on-accent: #03110f;

  /* The header sits outside the page's themed sections, so it sets the
     semantic colours itself for the buttons and links inside it. */
  --fg: var(--h-fg);
  --muted: var(--h-muted);
  --faint: var(--h-muted);
  --bg: var(--h-solid);
  --rule: var(--h-border);
  --rule-strong: var(--h-border);
  --accent: var(--h-accent);
  --on-accent: var(--h-on-accent);
}

.site-header[data-surface="paper"] {
  --h-fg: #0d1114;
  --h-muted: #4d545c;
  --h-bg: rgb(245 242 235 / 0.72);
  --h-solid: rgb(251 249 244 / 0.96);
  --h-border: rgb(13 17 20 / 0.12);
  --h-hover: rgb(13 17 20 / 0.06);
  --h-accent: var(--color-line-700);
  --h-on-accent: #ffffff;
}

.site-header.is-hidden {
  transform: translate3d(0, -130%, 0);
}

.header-bar {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  height: 3.5rem;
  padding: 0 0.6rem 0 1.15rem;
  border-radius: 999px;
  border: 1px solid transparent;
  color: var(--h-fg);
  transition:
    background-color 0.4s var(--ease-out-quart),
    border-color 0.4s var(--ease-out-quart),
    color 0.3s,
    backdrop-filter 0.4s;
}

.site-header.is-scrolled .header-bar,
.site-header.is-open .header-bar {
  background: var(--h-bg);
  border-color: var(--h-border);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  backdrop-filter: blur(18px) saturate(1.4);
}

.header-logo {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  color: var(--h-fg);
  --logo-accent-from: var(--h-accent);
  --logo-accent-to: var(--h-accent);
}

.site-header[data-surface="ink"] .header-logo {
  --logo-accent-from: #2dd4bf;
  --logo-accent-to: #22d3ee;
}

.header-nav {
  display: none;
  align-items: center;
  gap: 0.15rem;
}

@media (min-width: 64rem) {
  .header-nav {
    display: flex;
  }
}

.nav-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 2.5rem;
  padding: 0 0.85rem;
  border-radius: 999px;
  font-size: 0.925rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--h-muted);
  transition: color 0.2s, background-color 0.2s;
}

.nav-trigger:hover,
.nav-trigger[aria-expanded="true"],
.nav-trigger.is-current {
  color: var(--h-fg);
}

.nav-trigger:hover,
.nav-trigger[aria-expanded="true"] {
  background: var(--h-hover);
}

.nav-caret {
  font-size: 0.7rem;
  transition: transform 0.35s var(--ease-out-expo);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.palette-button,
.menu-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-width: 2.5rem;
  height: 2.5rem;
  padding: 0 0.7rem;
  border-radius: 999px;
  color: var(--h-muted);
  font-size: 0.875rem;
  transition: color 0.2s, background-color 0.2s;
}

.palette-button:hover,
.menu-button:hover {
  color: var(--h-fg);
  background: var(--h-hover);
}

.palette-button kbd {
  align-items: center;
  height: 1.4rem;
  padding: 0 0.4rem;
  border-radius: 0.4rem;
  border: 1px solid var(--h-border);
  font-size: 0.65rem;
  letter-spacing: 0.04em;
  color: var(--h-muted);
}

.menu-button {
  color: var(--h-fg);
}

@media (min-width: 64rem) {
  .menu-button {
    display: none;
  }
}

.header-mega {
  pointer-events: none;
  position: absolute;
  left: 0;
  right: 0;
  margin: 0.5rem auto 0;
  width: min(100% - 2 * var(--edge), var(--wrap));
  border-radius: 1.5rem;
  border: 1px solid var(--h-border);
  background: var(--h-solid);
  color: var(--h-fg);
  -webkit-backdrop-filter: blur(24px) saturate(1.4);
  backdrop-filter: blur(24px) saturate(1.4);
  box-shadow: 0 30px 80px -20px rgb(0 0 0 / 0.45);
  opacity: 0;
  transform: translate3d(0, -0.5rem, 0) scale(0.985);
  transform-origin: 50% 0;
  visibility: hidden;
  transition:
    opacity 0.25s var(--ease-out-quart),
    transform 0.45s var(--ease-out-expo),
    visibility 0s 0.25s;
}

.header-mega.is-visible {
  pointer-events: auto;
  opacity: 1;
  transform: none;
  visibility: visible;
  transition-delay: 0s;
}

/* Bridges the gap between the bar and the menu, so a pointer moving down from
   a button into the menu never leaves the two of them on the way. */
.header-mega::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 100%;
  height: 0.75rem;
}

.mega-inner {
  display: grid;
  grid-template-columns: 17rem 1fr;
  gap: 1rem;
  padding: 1rem;
  animation: fade-in 0.3s var(--ease-out-quart) both;
}

.mega-aside {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2rem;
  padding: 1.25rem;
  border-radius: 1rem;
  background: var(--h-hover);
}

.mega-all {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  font-size: 1.5rem;
  line-height: 1.1;
  letter-spacing: -0.03em;
  font-weight: 500;
}

.mega-links {
  display: grid;
  gap: 0.25rem;
  align-content: start;
}

.mega-link {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  height: 100%;
  padding: 0.9rem 1rem;
  border-radius: 0.9rem;
  transition: background-color 0.2s;
}

.mega-link:hover,
.mega-link:focus-visible {
  background: var(--h-hover);
}

.mega-link-title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 1.02rem;
  font-weight: 550;
  letter-spacing: -0.015em;
}

.mega-link-arrow {
  font-size: 0.8rem;
  color: var(--h-accent);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.25s, transform 0.4s var(--ease-out-expo);
}

.mega-link:hover .mega-link-arrow,
.mega-link:focus-visible .mega-link-arrow,
.mega-link[aria-current="page"] .mega-link-arrow {
  opacity: 1;
  transform: none;
}

.mega-link-text {
  font-size: 0.85rem;
  line-height: 1.4;
  color: var(--h-muted);
}
</style>
