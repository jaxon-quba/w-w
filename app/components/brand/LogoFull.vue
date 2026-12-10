<script setup lang="ts">
import { LOGO_LABS_PATH, LOGO_MARK_PATH, LOGO_YBX_PATH } from '~/utils/logo'

/** The full logo, in one colour: the mark, "YBX" and the "Labs" superscript. Coloured by `currentColor`. */
</script>

<template>
  <svg viewBox="0 0 557 136" fill="currentColor" role="img" aria-label="YBX Labs">
    <path fill-rule="evenodd" clip-rule="evenodd" :d="LOGO_MARK_PATH" />
    <path :d="LOGO_YBX_PATH" />
    <path :d="LOGO_LABS_PATH" />
  </svg>
</template>
