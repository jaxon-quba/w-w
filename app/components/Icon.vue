<script setup lang="ts">
import { icons } from '#build/ybx-icons.mjs'

/**
 * An inline SVG icon. `name` is `ph:<name>` (Phosphor) or `simple-icons:<name>`.
 * The icon is bundled at build time because its name appears in the source; see modules/icons.ts.
 */
const props = defineProps<{ name: string }>()

const icon = computed(() => icons[props.name])

if (import.meta.dev && !icons[props.name]) {
  console.warn(`[Icon] "${props.name}" is not bundled. Write the name as a plain string in a file under app/ or content/.`)
}
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- icon bodies come from the icon packages at build time -->
  <svg
    v-if="icon"
    :viewBox="`0 0 ${icon.w} ${icon.h}`"
    width="1em"
    height="1em"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
    class="inline-block shrink-0"
    v-html="icon.b"
  />
  <span v-else aria-hidden="true" class="inline-block size-[1em] shrink-0" />
</template>
