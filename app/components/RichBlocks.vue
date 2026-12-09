<script setup lang="ts">
import type { Block } from '#content'
import { plainText } from '#shared/inline'

/** Renders long-form content (legal text, job descriptions) from blocks. */
const props = defineProps<{ blocks: Block[] }>()

/** A stable id per heading, so sections can be linked to. */
const slug = (text: string) => plainText(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const items = computed(() => props.blocks.map(block => ({
  block,
  id: block.kind === 'heading' ? slug(block.text) : undefined,
})))
</script>

<template>
  <div class="prose-ybx">
    <template v-for="({ block, id }, index) in items" :key="index">
      <component :is="`h${block.level}`" v-if="block.kind === 'heading'" :id="id">
        <RichInline :text="block.text" />
      </component>
      <p v-else-if="block.kind === 'paragraph'">
        <RichInline :text="block.text" />
      </p>
      <component :is="block.ordered ? 'ol' : 'ul'" v-else>
        <li v-for="(item, itemIndex) in block.items" :key="itemIndex">
          <RichInline :text="item" />
        </li>
      </component>
    </template>
  </div>
</template>
