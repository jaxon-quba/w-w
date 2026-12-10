<script setup lang="ts">
// The security check (Turnstile) is loaded the first time a form asks for it.
const { modalOpen } = useTurnstileChallenge()
const securityCheckUsed = ref(false)
watch(modalOpen, (open) => { if (open) securityCheckUsed.value = true }, { immediate: true })
onMounted(() => { document.documentElement.dataset.appReady = 'true' })
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <LazyTurnstileChallengeModal v-if="securityCheckUsed" />
</template>
