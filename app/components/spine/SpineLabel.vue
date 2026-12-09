<script setup lang="ts">
/**
 * A section's label, with the node where the line passes through it:
 *
 *   ●──── 02  PRODUCTS
 *
 * Place it at the left edge of a `.wrap` column; the node positions itself on
 * the rail from there.
 */
defineProps<{
  /** Two-digit position in the page, for example "02". */
  index?: string
  /** The label text. Use the default slot instead for a label with links in it. */
  label?: string
}>()
</script>

<template>
  <p class="spine-label t-label">
    <span class="spine-node" data-spine-node aria-hidden="true" />
    <slot>
      <span v-if="index" class="text-accent">{{ index }}</span>
      <span>{{ label }}</span>
    </slot>
  </p>
</template>

<style>
.spine-label {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--muted);
  /* Mobile: the rail sits in the page gutter, half-way between the screen edge and the text. */
  --spine-offset: calc(var(--edge) / -2);
}

@media (min-width: 64rem) {
  .spine-label {
    /* Desktop: the rail is the left edge of the content column. */
    --spine-offset: calc(var(--rail) * -1);
  }
}

.spine-node {
  position: absolute;
  top: 50%;
  left: var(--spine-offset);
  width: 9px;
  height: 9px;
  margin: -4.5px 0 0 -4.5px;
  border-radius: 50%;
  border: 1.5px solid var(--faint);
  background: var(--bg);
  transition: border-color 0.4s, background-color 0.4s, box-shadow 0.6s;
  z-index: 6;
}

/* The tick that joins the node to its label on wide screens. */
@media (min-width: 64rem) {
  .spine-node::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 100%;
    width: calc(var(--rail) - 1.6rem);
    height: 1px;
    margin-left: 6px;
    background: var(--rule-strong);
    transform-origin: 0 50%;
    transform: scaleX(0);
    transition: transform 0.9s var(--ease-out-expo) 0.1s;
  }

  .spine-node.is-reached::after {
    transform: scaleX(1);
  }
}

.spine-node.is-reached {
  border-color: var(--accent);
  background: var(--accent);
  box-shadow: 0 0 0 5px color-mix(in oklab, var(--accent) 18%, transparent);
}
</style>
