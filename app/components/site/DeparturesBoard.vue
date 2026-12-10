<script setup lang="ts">
import { departuresBoard, legalLinks, site } from '#content'

/**
 * The menu, as an airport departures board: one row for everything a visitor
 * can go to, each with its true status. Products that are public say "Live"
 * and link out as well.
 *
 * When it opens, every character flips through a few others before it
 * settles, the way a split-flap board does. Readers of the page's text, and
 * anyone who asks for reduced motion, get the finished rows at once: each row
 * is an ordinary link with an ordinary name.
 */
const rows = departuresBoard()
const { isOpen, close } = useBoard()
const sound = useSound()
const route = useRoute()

const panel = ref<HTMLElement | null>(null)
useOverlay(panel, isOpen, { onClose: close })
watch(() => route.fullPath, close)

// Column widths, in characters. A phone shows the name and the status only.
const NAME = 15
const REMARK = 27
const STATUS = 10

const cells = (text: string, width: number) => text.toUpperCase().slice(0, width).padEnd(width, ' ').split('')
const number = (index: number) => String(index + 1).padStart(2, '0')

const FLAPS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
let frame = 0

/** Flips every character from a blank through a few others to its own. */
function flip() {
  cancelAnimationFrame(frame)
  const board = panel.value
  if (!board) return
  const flaps = [...board.querySelectorAll<HTMLElement>('.flap')]
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    for (const flap of flaps) flap.textContent = flap.dataset.to ?? ''
    return
  }
  const plan = flaps.map((flap) => {
    const row = Number(flap.dataset.row)
    const column = Number(flap.dataset.column)
    const target = flap.dataset.to ?? ' '
    flap.textContent = ' '
    return {
      flap,
      target,
      // Rows start one after another, and each row settles from left to right.
      start: 120 + row * 46 + column * 9,
      turns: target === ' ' ? 0 : 3 + ((row * 7 + column * 3) % 4),
      shown: -1,
    }
  })
  const began = performance.now()
  const step = (now: number) => {
    const elapsed = now - began
    let busy = false
    for (const item of plan) {
      if (item.shown === item.turns) continue
      busy = true
      const turn = Math.min(item.turns, Math.floor((elapsed - item.start) / 44))
      if (turn < 0 || turn === item.shown) continue
      item.shown = turn
      item.flap.textContent = turn === item.turns ? item.target : FLAPS[(item.target.charCodeAt(0) + turn * 7) % FLAPS.length]!
      if (turn === item.turns && item.target !== ' ') sound.play('flap')
    }
    if (busy) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

watch(isOpen, (open) => {
  if (open) nextTick(flip)
  else cancelAnimationFrame(frame)
}, { immediate: true, flush: 'post' })

onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <Teleport to="body">
    <Transition name="board">
      <div
        v-if="isOpen"
        id="departures"
        ref="panel"
        class="board"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabindex="-1"
        data-lenis-prevent
      >
        <div class="board-top">
          <p class="board-title t-label">
            <Icon name="ph:airplane-takeoff" /> Departures
          </p>
          <button type="button" class="board-close t-label" @click="close()">
            Close <Icon name="ph:x" />
          </button>
        </div>

        <nav class="board-rows" aria-label="Menu">
          <div class="board-head t-label" aria-hidden="true">
            <span>No</span>
            <span>Destination</span>
            <span class="board-wide">Remark</span>
            <span>Status</span>
          </div>
          <ul>
            <li v-for="(row, index) in rows" :key="row.to" class="board-row" :data-live="row.live ? '' : undefined">
              <NuxtLink
                :to="row.to"
                class="board-link"
                :aria-current="route.path === row.to ? 'page' : undefined"
              >
                <!-- What a screen reader hears. The flaps below are for the eye only. -->
                <span class="sr-only">{{ row.name }}. {{ row.remark }}. {{ row.status }}.</span>
                <span class="flaps" aria-hidden="true">
                  <i v-for="(char, column) in cells(number(index), 2)" :key="column" class="flap" :data-row="index" :data-column="column" :data-to="char">{{ char }}</i>
                </span>
                <span class="flaps" aria-hidden="true">
                  <i v-for="(char, column) in cells(row.name, NAME)" :key="column" class="flap" :data-row="index" :data-column="column + 3" :data-to="char">{{ char }}</i>
                </span>
                <span class="flaps board-wide" aria-hidden="true">
                  <i v-for="(char, column) in cells(row.remark, REMARK)" :key="column" class="flap" :data-row="index" :data-column="column + 19" :data-to="char">{{ char }}</i>
                </span>
                <span class="flaps board-status" aria-hidden="true">
                  <i v-for="(char, column) in cells(row.status, STATUS)" :key="column" class="flap" :data-row="index" :data-column="column + 47" :data-to="char">{{ char }}</i>
                </span>
              </NuxtLink>
              <a v-if="row.live" :href="row.live.url" class="board-out t-label" target="_blank" rel="noopener">
                {{ row.live.label }} <Icon name="ph:arrow-up-right" /><span class="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </nav>

        <div class="board-foot">
          <StatusLine inline />
          <p class="board-contact t-label">
            <a :href="`mailto:${site.contact.email}`">{{ site.contact.email }}</a>
            <a :href="site.contact.telegram.url" target="_blank" rel="noopener">Telegram<span class="sr-only"> (opens in a new tab)</span></a>
            <NuxtLink v-for="link in legalLinks" :key="link.href" :to="link.href">
              {{ link.label }}
            </NuxtLink>
            <NuxtLink to="/payment">
              Pay an invoice
            </NuxtLink>
          </p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.board {
  --flap: clamp(0.62rem, 0.2rem + 1.02vw, 1.02rem);
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  flex-direction: column;
  padding: 0 var(--gutter) 1.25rem;
  background: var(--color-ink);
  color: var(--color-paper);
  overflow-y: auto;
  overscroll-behavior: contain;
  outline: none;
}

.board-top {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: var(--header-h);
}

.board-title {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--color-orange);
}

.board-title svg {
  font-size: 1.15rem;
}

.board-close {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 2.75rem;
  padding: 0 0.9rem;
  border: 0;
  background: var(--color-paper);
  color: var(--color-ink);
  cursor: pointer;
}

.board-rows {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 1rem 0 1.5rem;
}

.board-head,
.board-link {
  display: grid;
  grid-template-columns: calc(var(--flap) * 2.4) calc(var(--flap) * 15 * 1.12) 1fr;
  align-items: center;
  column-gap: calc(var(--flap) * 1.1);
}

.board-head {
  padding-bottom: 0.7rem;
  color: rgb(244 243 239 / 0.55);
}

.board .board-wide {
  display: none;
}

.board-row {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 1rem;
  border-top: 1px solid rgb(244 243 239 / 0.12);
}

.board-row:last-child {
  border-bottom: 1px solid rgb(244 243 239 / 0.12);
}

.board-link {
  flex: 1 1 auto;
  min-height: 3rem;
  padding: 0.3rem 0;
}

.flaps {
  display: flex;
  gap: calc(var(--flap) * 0.12);
}

/* One flap: a dark tile with a seam across its middle. */
.flap {
  display: grid;
  place-items: center;
  width: var(--flap);
  height: calc(var(--flap) * 1.62);
  background: linear-gradient(#232326 0 49%, #0a0a0b 49% 52%, #1b1b1e 52% 100%);
  font-family: var(--font-mono);
  font-style: normal;
  font-size: calc(var(--flap) * 0.98);
  font-weight: 700;
  line-height: 1;
  color: var(--color-paper);
  white-space: pre;
}

.board-status .flap {
  color: rgb(244 243 239 / 0.7);
}

.board-row[data-live] .board-status .flap {
  color: var(--color-orange);
}

.board-link:hover .flap,
.board-link:focus-visible .flap,
.board-link[aria-current="page"] .flap {
  background: linear-gradient(#3a3a3e 0 49%, #0a0a0b 49% 52%, #2f2f33 52% 100%);
}

.board-link:focus-visible {
  outline-color: var(--color-orange);
}

.board-out {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  margin-left: calc(var(--flap) * 3.5);
  color: var(--color-orange);
  white-space: nowrap;
}

.board-out:hover {
  text-decoration: underline;
  text-underline-offset: 0.3em;
}

.board-foot {
  flex: none;
  display: grid;
  gap: 0.6rem;
  padding-top: 1rem;
  color: rgb(244 243 239 / 0.6);
}

.board-contact {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.4rem;
}

.board-contact a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  color: rgb(244 243 239 / 0.82);
}

.board-contact a:hover {
  color: var(--color-paper);
  text-decoration: underline;
  text-decoration-color: var(--color-orange);
  text-underline-offset: 0.3em;
}

/* On a wide screen the board has all four columns, and the link out sits at the end of its row. */
@media (min-width: 62rem) {
  .board-head,
  .board-link {
    grid-template-columns: calc(var(--flap) * 2.4) calc(var(--flap) * 15 * 1.12) calc(var(--flap) * 27 * 1.12) 1fr;
  }

  .board .board-wide {
    display: flex;
  }

  .board .board-head .board-wide {
    display: block;
  }

  .board-link {
    flex: 0 1 auto;
  }

  .board-out {
    margin-left: 0;
  }
}

@media (max-width: 30rem) {
  .board {
    --flap: clamp(0.6rem, 2.72vw, 0.8rem);
  }
}

/* It comes down like a board being lowered. */
.board-enter-active,
.board-leave-active {
  transition: transform 0.5s var(--ease-out), opacity 0.2s linear;
}

.board-enter-from,
.board-leave-to {
  transform: translateY(-100%);
}

.board-leave-to {
  opacity: 0.6;
}
</style>
