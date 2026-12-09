<script setup lang="ts">
import { isSafeHref, parseInline } from '#shared/inline'

/** Renders content text with its light markup: **strong**, _emphasis_, [label](href). */
const props = defineProps<{ text: string }>()

const tokens = computed(() => parseInline(props.text))
</script>

<template>
  <template v-for="(token, index) in tokens" :key="index">
    <strong v-if="token.type === 'strong'">{{ token.text }}</strong>
    <em v-else-if="token.type === 'em'">{{ token.text }}</em>
    <template v-else-if="token.type === 'link'">
      <NuxtLink v-if="isSafeHref(token.href) && token.href.startsWith('/')" :to="token.href">{{ token.text }}</NuxtLink>
      <a v-else-if="isSafeHref(token.href)" :href="token.href" :rel="token.href.startsWith('http') ? 'noopener' : undefined">{{ token.text }}</a>
      <template v-else>{{ token.text }}</template>
    </template>
    <template v-else>{{ token.text }}</template>
  </template>
</template>
