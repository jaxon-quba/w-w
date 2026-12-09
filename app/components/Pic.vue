<script setup lang="ts">
import { images } from '#build/ybx-images.mjs'

/**
 * A responsive picture from `content/images/`. AVIF first, WebP as fallback,
 * with the intrinsic size set so the page does not shift while it loads.
 */
const props = withDefaults(defineProps<{
  /** Name of the master without its extension, for example `flavorgpt/chat`. */
  name: string
  alt: string
  /** The `sizes` attribute: how wide the picture is shown at each breakpoint. */
  sizes?: string
  /** Load immediately and with high priority. Use for the one picture at the top of a page. */
  eager?: boolean
  /** Classes for the <img> element. */
  imgClass?: string
}>(), {
  sizes: '100vw',
  eager: false,
  imgClass: '',
})

const entry = computed(() => {
  const found = (images as Record<string, typeof images[keyof typeof images]>)[props.name]
  if (!found) throw new Error(`[Pic] No picture named "${props.name}" in content/images/.`)
  return found
})

const srcset = (variants: [number, string][]) => variants.map(([width, url]) => `${url} ${width}w`).join(', ')

const fallback = computed(() => {
  const variants = entry.value.webp
  return (variants.find(([width]) => width >= 1200) ?? variants[variants.length - 1]!)[1]
})
</script>

<template>
  <picture>
    <source type="image/avif" :srcset="srcset(entry.avif)" :sizes="sizes">
    <source type="image/webp" :srcset="srcset(entry.webp)" :sizes="sizes">
    <img
      :src="fallback"
      :width="entry.w"
      :height="entry.h"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      decoding="async"
      :class="imgClass"
      :style="{ backgroundImage: `url(${entry.blur})`, backgroundSize: 'cover', backgroundPosition: 'center' }"
    >
  </picture>
</template>
