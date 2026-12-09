<script setup lang="ts">
import { plainText, splitWords } from '#shared/inline'

/**
 * A display heading whose words rise out of a mask when it scrolls into view.
 * `_word_` in the text is set in the serif italic. Screen readers get the plain
 * sentence; the animated words are hidden from them.
 */
const props = withDefaults(defineProps<{
  text: string
  tag?: 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'span'
  /** Set to false for headings at the top of a page, which animate on load instead. */
  reveal?: boolean
  /** Delay the first word by this many steps, to follow another heading. */
  offset?: number
}>(), {
  tag: 'h2',
  reveal: true,
  offset: 0,
})

const label = computed(() => plainText(props.text))
const words = computed(() => splitWords(props.text))

// Naming with aria-label is only valid on elements that have a role, such as headings.
// For other tags the words are simply left readable.
const isHeading = computed(() => props.tag.startsWith('h'))
</script>

<template>
  <component :is="tag" :data-split="reveal ? '' : undefined" :aria-label="isHeading ? label : undefined">
    <span :aria-hidden="isHeading ? 'true' : undefined">
      <template v-for="(word, index) in words" :key="index">
        <span class="split-word"><span :style="{ '--i': index + offset }"><template v-for="(part, partIndex) in word" :key="partIndex"><em v-if="part.em">{{ part.text }}</em><template v-else>{{ part.text }}</template></template></span></span>{{ ' ' }}
      </template>
    </span>
  </component>
</template>
