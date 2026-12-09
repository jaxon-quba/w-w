<script setup lang="ts">
// The security check (Turnstile) is loaded the first time a form asks for it.
const { modalOpen } = useTurnstileChallenge()
const securityCheckUsed = ref(false)
watch(modalOpen, (open) => { if (open) securityCheckUsed.value = true }, { immediate: true })
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator color="#2dd4bf" :height="2" :throttle="120" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <LazyTurnstileChallengeModal v-if="securityCheckUsed" />
</template>
