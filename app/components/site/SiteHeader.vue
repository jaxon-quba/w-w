<script setup lang="ts">
/** The bar at the top of every page: the logo, the way to start, and the menu. */
const board = useBoard()
</script>

<template>
  <header class="top no-print">
    <NuxtLink to="/" class="top-logo" aria-label="YBX Labs home">
      <LogoFull />
    </NuxtLink>
    <div class="top-actions">
      <NuxtLink to="/start" class="btn btn-orange btn-small top-start" data-start>
        <span>Start<span class="top-start-more"> a project</span></span>
      </NuxtLink>
      <button
        type="button"
        class="top-menu"
        aria-haspopup="dialog"
        :aria-expanded="board.isOpen.value"
        aria-controls="departures"
        @click="board.toggle()"
      >
        <span class="top-menu-glyph" aria-hidden="true"><i /><i /><i /></span>
        <span class="t-label">Menu</span>
      </button>
    </div>
  </header>
</template>

<style>
.top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-h);
  padding: 0 var(--gutter);
  pointer-events: none;
}

.top > * {
  pointer-events: auto;
}

/* The logo sits on a small plate of frosted paper, so a page scrolling under it never runs into it. */
.top-logo {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  margin-left: -0.6rem;
  padding: 0 0.6rem;
  background: rgb(244 243 239 / 0.8);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  color: var(--color-ink);
}

.top-logo svg {
  width: auto;
  height: 1.5rem;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* On a narrow screen the button shows "Start"; it still says "Start a project" to a screen reader. */
.top-start-more {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.top-menu {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  min-height: 2.75rem;
  padding: 0 0.9rem;
  border: 0;
  background: var(--color-ink);
  color: var(--color-paper);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

/* Three short rows, like the lines of the board it opens. */
.top-menu-glyph {
  display: grid;
  gap: 3px;
  width: 1rem;
}

.top-menu-glyph i {
  display: block;
  height: 2px;
  background: currentColor;
  transform-origin: left center;
  transition: transform 0.3s var(--ease-out);
}

.top-menu-glyph i:nth-child(2) {
  transform: scaleX(0.62);
}

.top-menu:hover .top-menu-glyph i:nth-child(2) {
  transform: scaleX(1);
}

.top-menu:hover .top-menu-glyph i:nth-child(3) {
  transform: scaleX(0.62);
}

@media (min-width: 40rem) {
  .top-logo svg {
    height: 1.7rem;
  }

  .top-start-more {
    position: static;
    width: auto;
    height: auto;
    overflow: visible;
    clip-path: none;
  }

  .top-actions {
    gap: 0.6rem;
  }
}
</style>
