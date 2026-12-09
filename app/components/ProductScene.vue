<script setup lang="ts">
import type { SceneName } from '#content'

/** Shows the interactive scene that belongs to a product. */
defineProps<{ name: SceneName }>()
</script>

<template>
  <RouterScene v-if="name === 'router'" />
  <VerifyScene v-else-if="name === 'verify'" />
  <WorkspaceScene v-else-if="name === 'workspace'" />
  <SaysoScene v-else />
</template>
