<script setup lang="ts">
/**
 * The frame around an interactive product scene: a title bar that says what
 * the scene is, and whether it is a simulation or the real product.
 */
defineProps<{
  title: string
  /** For example "Simulation" or "Real screenshots". */
  note: string
  /** A short label for assistive technology describing the whole scene. */
  label: string
}>()
</script>

<template>
  <figure class="scene" data-theme="ink" :aria-label="label">
    <figcaption class="scene-bar">
      <span class="scene-dots" aria-hidden="true"><i /><i /><i /></span>
      <span class="scene-title">{{ title }}</span>
      <span class="scene-note">{{ note }}</span>
    </figcaption>
    <div class="scene-body">
      <slot />
    </div>
  </figure>
</template>

<style>
.scene {
  position: relative;
  border-radius: 1.4rem;
  border: 1px solid rgb(255 255 255 / 0.1);
  background:
    radial-gradient(120% 80% at 80% -10%, rgb(45 212 191 / 0.09), transparent 60%),
    linear-gradient(180deg, #0d1115, #090c0f);
  box-shadow:
    0 0 0 1px rgb(0 0 0 / 0.4),
    0 40px 80px -30px rgb(0 0 0 / 0.55);
  overflow: hidden;
  --bg: #0b0e12;
}

.scene-bar {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-height: 2.9rem;
  padding: 0 1rem;
  border-bottom: 1px solid var(--rule);
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  color: var(--muted);
}

.scene-dots {
  display: inline-flex;
  gap: 0.35rem;
}

.scene-dots i {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.16);
}

.scene-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--fg);
}

.scene-note {
  flex: none;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  text-transform: uppercase;
  font-size: 0.6rem;
  letter-spacing: 0.12em;
}

.scene-body {
  position: relative;
}
</style>
