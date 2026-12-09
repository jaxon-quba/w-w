<script setup lang="ts">
import type { Action } from '#content'

/** Renders a product's or page's actions from content: the first as the main button, the rest as secondary. */
withDefaults(defineProps<{
  actions: Action[]
  size?: 'sm' | 'md' | 'lg'
}>(), {
  size: 'md',
})
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <template v-for="(action, index) in actions" :key="action.label">
      <Btn
        v-if="action.brief"
        :brief="action.brief"
        :variant="index === 0 ? 'primary' : 'secondary'"
        :size="size"
        :arrow="index === 0"
      >
        {{ action.label }}
      </Btn>
      <Btn
        v-else
        :to="action.href"
        :variant="index === 0 ? 'primary' : 'secondary'"
        :size="size"
        :arrow="index === 0 || !!action.external"
      >
        {{ action.label }}
      </Btn>
    </template>
  </div>
</template>
