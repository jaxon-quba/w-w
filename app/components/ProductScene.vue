<script setup lang="ts">
import type { SceneName } from '#content'

/** Shows the interactive scene that belongs to a product. */
defineProps<{ name: SceneName }>()
</script>

<template>
  <ScenesRouterScene v-if="name === 'router'" />
  <ScenesVerifyScene v-else-if="name === 'verify'" />
  <ScenesWorkspaceScene v-else-if="name === 'workspace'" />
  <ScenesSaysoScene v-else />
</template>
