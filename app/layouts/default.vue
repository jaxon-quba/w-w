<script setup lang="ts">
/**
 * The layout of every page except the payment pages.
 *
 * `SpineLine` draws the line over `<main>`; pages only place its markers
 * (see components/spine/SpineLine.vue).
 */
</script>

<template>
  <div class="site-shell" data-theme="ink">
    <a href="#main" class="skip-link">Skip to content</a>
    <SiteHeader />
    <div class="relative">
      <main id="main" tabindex="-1">
        <slot />
      </main>
      <SpineLine />
    </div>
    <SiteFooter />
    <SiteMobileNav />
  </div>
</template>

<style>
.site-shell {
  min-height: 100dvh;
}

#main {
  outline: none;
}

.skip-link {
  position: fixed;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 100;
  padding: 0.7rem 1.1rem;
  border-radius: 999px;
  background: var(--color-line-400);
  color: #03110f;
  font-weight: 600;
  font-size: 0.9rem;
  transform: translateY(-200%);
  transition: transform 0.25s var(--ease-out-quart);
}

.skip-link:focus {
  transform: none;
}
</style>
