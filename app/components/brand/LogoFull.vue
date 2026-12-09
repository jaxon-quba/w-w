<script setup lang="ts">
import { LOGO_LABS_PATH, LOGO_MARK_PATH, LOGO_YBX_PATH } from '~/utils/logo'

/** The full logo: shard, "YBX" and the "Labs" superscript in the brand gradient. */
const gradientId = useId()
</script>

<template>
  <svg viewBox="0 0 557 136" fill="none" role="img" aria-label="YBX Labs">
    <path fill-rule="evenodd" clip-rule="evenodd" :d="LOGO_MARK_PATH" fill="currentColor" />
    <path :d="LOGO_YBX_PATH" fill="currentColor" />
    <path :d="LOGO_LABS_PATH" :fill="`url(#${gradientId})`" />
    <defs>
      <linearGradient :id="gradientId" x1="437.76" y1="26.72" x2="556.76" y2="26.72" gradientUnits="userSpaceOnUse">
        <stop stop-color="var(--logo-accent-from, #2DD4BF)" />
        <stop offset="1" stop-color="var(--logo-accent-to, #22D3EE)" />
      </linearGradient>
    </defs>
  </svg>
</template>
