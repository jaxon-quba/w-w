<script setup lang="ts">
import { images } from '#build/ybx-images.mjs'

/**
 * A responsive picture from `content/images/`. AVIF first, WebP as fallback,
 * with the intrinsic size set so the page does not shift while it loads.
 */
const props = withDefaults(defineProps<{
  /** Name of the master without its extension, for example `flavorgpt/chat`. */
  name: string
  /** Optional real crop for a narrow screen, encoded by the same pipeline. */
  narrowName?: string
  /** When the narrow crop is used. Keep it equal to the breakpoint of the layout around the picture. */
  narrowMedia?: string
  alt: string
  /** The `sizes` attribute: how wide the picture is shown at each breakpoint. */
  sizes?: string
  /** Load immediately and with high priority. Use for the one picture at the top of a page. */
  eager?: boolean
  /** Classes for the <img> element. */
  imgClass?: string
}>(), {
  narrowName: undefined,
  narrowMedia: '(max-width: 41.99rem)',
  sizes: '100vw',
  eager: false,
  imgClass: '',
})

function lookup(name: string) {
  const found = (images as Record<string, typeof images[keyof typeof images]>)[name]
  if (!found) throw new Error(`[Pic] No picture named "${name}" in the image manifest.`)
  return found
}
const entry = computed(() => lookup(props.name))
const narrow = computed(() => props.narrowName ? lookup(props.narrowName) : undefined)

const srcset = (variants: [number, string][]) => variants.map(([width, url]) => `${url} ${width}w`).join(', ')

const fallback = computed(() => {
  const variants = entry.value.webp
  return (variants.find(([width]) => width >= 1200) ?? variants[variants.length - 1]!)[1]
})
</script>

<template>
  <picture>
    <template v-if="narrow">
      <source :media="narrowMedia" type="image/avif" :srcset="srcset(narrow.avif)" :sizes="sizes" :width="narrow.w" :height="narrow.h">
      <source :media="narrowMedia" type="image/webp" :srcset="srcset(narrow.webp)" :sizes="sizes" :width="narrow.w" :height="narrow.h">
    </template>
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
      :style="entry.blur ? { backgroundImage: `url(${entry.blur})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined"
    >
  </picture>
</template>
