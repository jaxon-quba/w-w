<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator color="#2dd4bf" :height="2" :throttle="120" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <TurnstileChallengeModal />
</template>
