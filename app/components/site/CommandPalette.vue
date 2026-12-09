<script setup lang="ts">
import { listPages, site } from '#content'

/**
 * The command palette: Ctrl or Cmd + K (or the search button) opens a box
 * that finds any page and offers the main actions.
 */
const { isOpen, close, toggle } = usePalette()
const { open: openBrief } = useBrief()
const router = useRouter()
const route = useRoute()

interface Entry {
  id: string
  title: string
  detail: string
  group: string
  icon: string
  run: () => void
}

const panel = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const list = ref<HTMLElement | null>(null)
const query = ref('')
const activeIndex = ref(0)

const go = (path: string) => () => { router.push(path) }
const leave = (href: string) => () => { window.location.href = href }

const ICONS: Record<string, string> = {
  Products: 'ph:cube',
  Services: 'ph:wrench',
  Company: 'ph:buildings',
  Careers: 'ph:users-three',
  Legal: 'ph:file-text',
}

const entries: Entry[] = [
  { id: 'brief', title: 'Start a project', detail: 'Four short steps to a tailored plan', group: 'Actions', icon: 'ph:paper-plane-tilt', run: () => openBrief() },
  { id: 'email', title: 'Email us', detail: site.contact.email, group: 'Actions', icon: 'ph:envelope-simple', run: leave(`mailto:${site.contact.email}`) },
  { id: 'telegram', title: 'Message us on Telegram', detail: site.contact.telegram.handle, group: 'Actions', icon: 'ph:telegram-logo', run: () => { window.open(site.contact.telegram.url, '_blank', 'noopener') } },
  { id: 'call', title: 'Call us', detail: site.contact.phone, group: 'Actions', icon: 'ph:phone', run: leave(site.contact.phoneHref) },
  { id: 'pay', title: 'Pay an invoice', detail: 'Razorpay, PhonePe or Zoho Payments', group: 'Actions', icon: 'ph:credit-card', run: leave('/payment') },
  ...listPages()
    .filter(page => page.path !== '/start')
    .map((page): Entry => ({
      id: page.path,
      title: page.path === '/' ? 'Home' : page.title,
      detail: page.description,
      group: page.group,
      icon: ICONS[page.group] ?? 'ph:file-text',
      run: go(page.path),
    })),
]

const results = computed(() => {
  const words = query.value.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return entries
  return entries
    .map((entry) => {
      const title = entry.title.toLowerCase()
      const haystack = `${title} ${entry.detail.toLowerCase()} ${entry.group.toLowerCase()}`
      if (!words.every(word => haystack.includes(word))) return null
      // Matches in the title come first.
      return { entry, score: words.filter(word => title.includes(word)).length }
    })
    .filter(item => item !== null)
    .sort((a, b) => b.score - a.score)
    .map(item => item.entry)
})

const grouped = computed(() => {
  const groups: { name: string, items: { entry: Entry, index: number }[] }[] = []
  results.value.forEach((entry, index) => {
    let group = groups.find(item => item.name === entry.group)
    if (!group) {
      group = { name: entry.group, items: [] }
      groups.push(group)
    }
    group.items.push({ entry, index })
  })
  return groups
})

watch(query, () => { activeIndex.value = 0 })

watch(isOpen, (open) => {
  if (open) {
    query.value = ''
    activeIndex.value = 0
  }
})

watch(() => route.fullPath, close)

useOverlay(panel, isOpen, { onClose: close, initialFocus: () => input.value })

function run(entry: Entry | undefined) {
  if (!entry) return
  close()
  entry.run()
}

function move(delta: number) {
  const count = results.value.length
  if (!count) return
  activeIndex.value = (activeIndex.value + delta + count) % count
  nextTick(() => list.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }))
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    move(1)
  }
  else if (event.key === 'ArrowUp') {
    event.preventDefault()
    move(-1)
  }
  else if (event.key === 'Enter') {
    event.preventDefault()
    run(results.value[activeIndex.value])
  }
}

function onGlobalKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    toggle()
  }
}

onMounted(() => document.addEventListener('keydown', onGlobalKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onGlobalKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="palette">
      <div v-if="isOpen" class="palette" @mousedown.self="close()">
        <div ref="panel" class="palette-panel" data-theme="ink" role="dialog" aria-modal="true" aria-label="Search the site" data-lenis-prevent>
          <div class="palette-search">
            <Icon name="ph:magnifying-glass" class="text-xl text-muted" />
            <input
              ref="input"
              v-model="query"
              type="text"
              class="palette-input"
              placeholder="Search pages and actions"
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-list"
              aria-autocomplete="list"
              :aria-activedescendant="results.length ? `palette-option-${activeIndex}` : undefined"
              autocomplete="off"
              spellcheck="false"
              @keydown="onKeydown"
            >
            <button type="button" class="palette-esc" @click="close()">
              Esc
            </button>
          </div>

          <div id="palette-list" ref="list" class="palette-list" role="listbox" aria-label="Results">
            <template v-for="group in grouped" :key="group.name">
              <p class="palette-group t-label" role="presentation">
                {{ group.name }}
              </p>
              <button
                v-for="{ entry, index } in group.items"
                :id="`palette-option-${index}`"
                :key="entry.id"
                type="button"
                class="palette-option"
                role="option"
                tabindex="-1"
                :aria-selected="index === activeIndex"
                @click="run(entry)"
                @pointermove="activeIndex = index"
              >
                <span class="palette-option-icon" aria-hidden="true"><Icon :name="entry.icon" /></span>
                <span class="palette-option-text">
                  <span class="palette-option-title">{{ entry.title }}</span>
                  <span class="palette-option-detail">{{ entry.detail }}</span>
                </span>
                <Icon name="ph:arrow-elbow-down-left" class="palette-option-enter" />
              </button>
            </template>
            <p v-if="!results.length" class="palette-empty">
              Nothing matches "{{ query }}". Try a product or service name.
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.palette {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: max(0.75rem, env(safe-area-inset-top)) 0.75rem 0.75rem;
  background: rgb(4 6 8 / 0.6);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

@media (min-width: 48rem) {
  .palette {
    padding-top: 14vh;
  }
}

.palette-panel {
  display: flex;
  flex-direction: column;
  width: min(100%, 40rem);
  max-height: min(34rem, calc(100dvh - 1.5rem));
  border-radius: 1.25rem;
  border: 1px solid rgb(255 255 255 / 0.14);
  background: var(--color-ink-850);
  box-shadow: 0 40px 100px -20px rgb(0 0 0 / 0.8);
  overflow: hidden;
}

.palette-search {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  border-bottom: 1px solid var(--rule);
}

.palette-input {
  flex: 1;
  min-width: 0;
  height: 3.75rem;
  background: transparent;
  font-size: 1.05rem;
  color: var(--fg);
  outline: none;
}

.palette-input::placeholder {
  color: var(--faint);
}

.palette-esc {
  flex: none;
  height: 1.75rem;
  padding: 0 0.5rem;
  border-radius: 0.45rem;
  border: 1px solid var(--rule-strong);
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.65rem;
  color: var(--muted);
}

.palette-list {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0.5rem;
}

.palette-group {
  padding: 0.75rem 0.75rem 0.4rem;
  color: var(--faint);
}

.palette-option {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.8rem;
  width: 100%;
  min-height: 3.25rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.8rem;
  text-align: left;
}

.palette-option[aria-selected="true"] {
  background: rgb(255 255 255 / 0.08);
}

.palette-option-icon {
  display: grid;
  place-items: center;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 0.6rem;
  border: 1px solid var(--rule);
  color: var(--muted);
  font-size: 1.05rem;
}

.palette-option[aria-selected="true"] .palette-option-icon {
  color: var(--accent);
  border-color: rgb(45 212 191 / 0.4);
}

.palette-option-text {
  display: grid;
  min-width: 0;
}

.palette-option-title {
  font-size: 0.95rem;
  font-weight: 550;
}

.palette-option-detail {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.8rem;
  color: var(--faint);
}

.palette-option-enter {
  color: var(--faint);
  opacity: 0;
}

.palette-option[aria-selected="true"] .palette-option-enter {
  opacity: 1;
}

.palette-empty {
  padding: 2rem 1rem;
  text-align: center;
  color: var(--muted);
}

.palette-enter-active,
.palette-leave-active {
  transition: opacity 0.2s var(--ease-out-quart);
}

.palette-enter-active .palette-panel {
  transition: transform 0.4s var(--ease-out-expo);
}

.palette-enter-from,
.palette-leave-to {
  opacity: 0;
}

.palette-enter-from .palette-panel {
  transform: translate3d(0, -0.75rem, 0) scale(0.98);
}
</style>
