<script setup lang="ts">
/**
 * Marks invented placeholder content. Anything tagged like this is shown in
 * development and staging only, and is hidden in production.
 */
</script>

<template>
  <span class="sample-tag" title="Placeholder content. Hidden in production until it is replaced with a real example.">
    <span class="sample-tag-dot" aria-hidden="true" />
    Sample
  </span>
</template>

<style>
.sample-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  border: 1px dashed color-mix(in oklab, var(--color-signal-warn) 70%, var(--fg));
  background: color-mix(in oklab, var(--color-signal-warn) 14%, transparent);
  color: var(--fg);
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

.sample-tag-dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--color-signal-warn);
}
</style>
