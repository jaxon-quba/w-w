<script setup lang="ts">
/**
 * The project brief as an overlay. Any button with `brief` opens it; the same
 * form is also a page at /start.
 */
const { isOpen, preset, close } = useBrief()
const route = useRoute()

const dialog = ref<HTMLElement | null>(null)

useOverlay(dialog, isOpen, { onClose: close })

// The brief is already on the page at /start; there the overlay is not needed.
watch(() => route.path, close)
</script>

<template>
  <Teleport to="body">
    <Transition name="brief-modal">
      <div v-if="isOpen" class="brief-modal" @mousedown.self="close()">
        <div
          ref="dialog"
          class="brief-modal-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Start a project"
          tabindex="-1"
          data-lenis-prevent
        >
          <aside class="brief-modal-side grain" data-theme="ink">
            <div>
              <LogoMark class="w-9 text-line-400" />
              <p class="t-h3 mt-6">
                Start a <em>project</em>.
              </p>
              <p class="mt-3 text-[0.95rem] text-muted">
                Four short steps. You get a tailored plan with scope, timeline and cost.
              </p>
            </div>
            <TrustNotes />
          </aside>

          <div class="brief-modal-main" data-theme="paper">
            <button type="button" class="brief-modal-close" aria-label="Close" @click="close()">
              <Icon name="ph:x" />
            </button>
            <BriefForm :preset="preset" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.brief-modal {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  padding: 0;
  background: rgb(4 6 8 / 0.72);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

@media (min-width: 48rem) {
  .brief-modal {
    padding: 1.5rem;
  }
}

.brief-modal-panel {
  position: relative;
  display: grid;
  width: 100%;
  height: 100dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  outline: none;
  background: var(--color-paper-100);
}

@media (min-width: 48rem) {
  .brief-modal-panel {
    width: min(100%, 62rem);
    height: auto;
    max-height: calc(100dvh - 3rem);
    border-radius: 1.75rem;
    box-shadow: 0 50px 120px -30px rgb(0 0 0 / 0.7);
  }
}

@media (min-width: 64rem) {
  .brief-modal-panel {
    grid-template-columns: 19rem minmax(0, 1fr);
  }
}

.brief-modal-side {
  display: none;
}

@media (min-width: 64rem) {
  .brief-modal-side {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 2.5rem;
    padding: 2.25rem 2rem;
  }
}

.brief-modal-main {
  position: relative;
  padding: 4.25rem var(--edge) calc(2rem + env(safe-area-inset-bottom));
  min-height: 100%;
}

@media (min-width: 48rem) {
  .brief-modal-main {
    padding: 2.75rem 2.5rem 2.5rem;
    min-height: 36rem;
  }
}

/* Keep the step line clear of the close button. */
.brief-modal-main .brief-progress {
  margin-right: 3.25rem;
}

.brief-modal-close {
  position: absolute;
  top: max(0.9rem, env(safe-area-inset-top));
  right: 0.9rem;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  border: 1px solid var(--rule-strong);
  background: var(--bg);
  font-size: 1.1rem;
  transition: background-color 0.2s, color 0.2s;
}

.brief-modal-close:hover {
  background: var(--fg);
  color: var(--bg);
}

.brief-modal-enter-active,
.brief-modal-leave-active {
  transition: opacity 0.3s var(--ease-out-quart);
}

.brief-modal-enter-active .brief-modal-panel,
.brief-modal-leave-active .brief-modal-panel {
  transition: transform 0.55s var(--ease-out-expo);
}

.brief-modal-enter-from,
.brief-modal-leave-to {
  opacity: 0;
}

.brief-modal-enter-from .brief-modal-panel {
  transform: translate3d(0, 2rem, 0) scale(0.98);
}
</style>
