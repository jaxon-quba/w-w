<script setup lang="ts">
import { navigation, site } from '#content'

/** The full-screen menu on phones and tablets. */
const groups = navigation()
const route = useRoute()
const { isOpen, close } = useMobileNav()
const briefPreset = usePageBriefPreset()

const panel = ref<HTMLElement | null>(null)
const expanded = ref<string>('Products')

useOverlay(panel, isOpen, { onClose: close })

watch(() => route.fullPath, close)

watch(isOpen, (open) => {
  if (!open) return
  // Open the group the visitor is currently in.
  const current = groups.find(group => group.links.some(link => route.path === link.href || route.path.startsWith(`${link.href}/`)))
  expanded.value = current?.label ?? 'Products'
}, { immediate: true })

function toggle(label: string) {
  expanded.value = expanded.value === label ? '' : label
}
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div
        v-if="isOpen"
        ref="panel"
        class="mobile-nav grain"
        data-theme="ink"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabindex="-1"
        data-lenis-prevent
      >
        <div class="mobile-nav-top">
          <NuxtLink to="/" aria-label="YBX Labs home" class="inline-flex min-h-11 items-center" @click="close()">
            <LogoFull class="h-[1.55rem] w-auto" />
          </NuxtLink>
          <button type="button" class="mobile-nav-close" aria-label="Close menu" @click="close()">
            <Icon name="ph:x" class="text-[1.35rem]" />
          </button>
        </div>

        <nav class="mobile-nav-body" aria-label="Menu">
          <div v-for="(group, index) in groups" :key="group.label" class="mobile-group" :style="{ '--i': index }">
            <button
              type="button"
              class="mobile-group-trigger"
              :aria-expanded="expanded === group.label"
              :aria-controls="`mobile-group-${index}`"
              @click="toggle(group.label)"
            >
              <span class="t-label text-faint">0{{ index + 1 }}</span>
              <span class="mobile-group-title">{{ group.label }}</span>
              <Icon name="ph:plus" class="mobile-group-icon" :class="{ 'rotate-45': expanded === group.label }" />
            </button>
            <div :id="`mobile-group-${index}`" class="mobile-group-panel" :class="{ 'is-open': expanded === group.label }" :inert="expanded !== group.label">
              <ul>
                <li v-for="link in group.links" :key="link.href">
                  <NuxtLink :to="link.href" class="mobile-link" :aria-current="route.path === link.href ? 'page' : undefined">
                    <span>{{ link.label }}</span>
                    <span v-if="link.description" class="mobile-link-text">{{ link.description }}</span>
                  </NuxtLink>
                </li>
                <li>
                  <NuxtLink :to="group.href" class="mobile-link mobile-link-all">
                    <span>{{ group.label === 'Company' ? 'About YBX Labs' : `All ${group.label.toLowerCase()}` }}</span>
                    <Icon name="ph:arrow-right" />
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>
          <NuxtLink to="/pricing" class="mobile-group mobile-group-trigger" :style="{ '--i': groups.length }">
            <span class="t-label text-faint">0{{ groups.length + 1 }}</span>
            <span class="mobile-group-title">Pricing</span>
            <Icon name="ph:arrow-right" class="mobile-group-icon" />
          </NuxtLink>
        </nav>

        <div class="mobile-nav-foot">
          <Btn :brief="briefPreset" size="lg" class="w-full" @click="close()">
            Start a project
          </Btn>
          <div class="mt-4 flex items-center justify-between gap-3 text-sm text-muted">
            <a :href="`mailto:${site.contact.email}`" class="inline-flex min-h-11 items-center gap-2">
              <Icon name="ph:envelope-simple" /> Email
            </a>
            <a :href="site.contact.telegram.url" target="_blank" rel="noopener" class="inline-flex min-h-11 items-center gap-2">
              <Icon name="ph:telegram-logo" /> Telegram
            </a>
            <NuxtLink to="/contact-us" class="inline-flex min-h-11 items-center gap-2">
              <Icon name="ph:chat-circle-text" /> Contact
            </NuxtLink>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.mobile-nav {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  flex-direction: column;
  padding: max(0.75rem, env(safe-area-inset-top)) var(--edge) max(1rem, env(safe-area-inset-bottom));
  overflow-y: auto;
  overscroll-behavior: contain;
  outline: none;
}

.mobile-nav-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 3.5rem;
  padding-left: 1.15rem;
  flex: none;
}

.mobile-nav-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-right: 0.35rem;
  border-radius: 999px;
  border: 1px solid var(--rule);
}

.mobile-nav-body {
  flex: 1;
  padding: 1.25rem 0 1.5rem;
}

.mobile-group {
  border-bottom: 1px solid var(--rule);
  animation: rise 0.7s var(--ease-out-expo) both;
  animation-delay: calc(0.08s + var(--i) * 0.06s);
}

.mobile-group-trigger {
  display: grid;
  grid-template-columns: 2rem 1fr auto;
  align-items: baseline;
  width: 100%;
  padding: 1.1rem 0;
  text-align: left;
}

.mobile-group-title {
  font-size: clamp(2rem, 9vw, 2.75rem);
  line-height: 1;
  letter-spacing: -0.04em;
  font-weight: 500;
}

.mobile-group-icon {
  align-self: center;
  font-size: 1.15rem;
  color: var(--muted);
  transition: transform 0.4s var(--ease-out-expo);
}

.mobile-group-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.5s var(--ease-out-expo);
}

.mobile-group-panel.is-open {
  grid-template-rows: 1fr;
}

.mobile-group-panel > ul {
  overflow: hidden;
  padding-left: 2rem;
}

.mobile-group-panel.is-open > ul {
  padding-bottom: 0.75rem;
}

.mobile-link {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 3.1rem;
  padding: 0.45rem 0;
  font-size: 1.1rem;
  font-weight: 500;
  letter-spacing: -0.015em;
}

.mobile-link[aria-current="page"] {
  color: var(--accent);
}

.mobile-link-text {
  font-size: 0.82rem;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--faint);
}

.mobile-link-all {
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  gap: 0.5rem;
  color: var(--accent);
  font-size: 0.95rem;
}

.mobile-nav-foot {
  flex: none;
  padding-top: 1rem;
  animation: rise 0.7s var(--ease-out-expo) 0.3s both;
}

.sheet-enter-active {
  transition: clip-path 0.6s var(--ease-out-expo), opacity 0.2s;
}

.sheet-leave-active {
  transition: opacity 0.25s var(--ease-out-quart);
}

.sheet-enter-from {
  clip-path: inset(0 0 100% 0);
}

.sheet-enter-to {
  clip-path: inset(0);
}

.sheet-leave-to {
  opacity: 0;
}
</style>
