<script setup lang="ts">
const links = [
  { label: 'Services', href: '/#build' },
  { label: 'Products', href: '/#products' },
  { label: 'Company', href: '/about-us' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact-us' },
]
const menu = ref<HTMLDetailsElement>()
const route = useRoute()
// A direct fragment is not sent to the server. Set its current link after
// hydration; rendering it on the client’s first pass would disagree with SSR.
const hash = ref('')
onMounted(() => { hash.value = window.location.hash })
watch(() => route.hash, (value) => { hash.value = value })
function current(href: string) {
  if (href === `${route.path}${hash.value}`) return href.includes('#') ? 'location' : 'page'
  if (href === '/#build' && route.path.startsWith('/services/')) return 'location'
  if (href === '/#products' && route.path.startsWith('/products/')) return 'location'
  if (href === '/careers' && route.path.startsWith('/careers/')) return 'location'
  return undefined
}
function closeMenu(restoreFocus = false) {
  if (!menu.value?.open) return
  menu.value.open = false
  if (restoreFocus) menu.value.querySelector('summary')?.focus()
}
watch(() => route.fullPath, () => closeMenu())
</script>

<template>
  <header class="masthead no-print" @keydown.esc="closeMenu(true)">
    <div class="wrap masthead-inner">
      <NuxtLink to="/" class="wordmark" aria-label="YBX Labs home" @click="closeMenu()"><LogoFull /></NuxtLink>
      <nav class="wide-nav" aria-label="Primary">
        <NuxtLink v-for="item in links" :key="item.href" v-slot="{ href, navigate }" :to="item.href" custom>
          <a :href="href ?? item.href" :aria-current="current(item.href)" @click="navigate">{{ item.label }}</a>
        </NuxtLink>
      </nav>
      <NuxtLink to="/start" class="header-project">Discuss a project <Icon name="ph:arrow-up-right" /></NuxtLink>
      <details ref="menu" class="phone-nav">
        <summary>Menu <Icon name="ph:list" /></summary>
        <nav aria-label="Mobile">
          <NuxtLink v-for="item in links" :key="item.href" v-slot="{ href, navigate }" :to="item.href" custom>
            <a :href="href ?? item.href" :aria-current="current(item.href)" @click="closeMenu(); navigate($event)">{{ item.label }}</a>
          </NuxtLink>
          <NuxtLink to="/start" class="phone-project" @click="closeMenu()">Discuss a project <Icon name="ph:arrow-up-right" /></NuxtLink>
        </nav>
      </details>
    </div>
  </header>
</template>

<style scoped>
.masthead { position: relative; z-index: 4; background: var(--paper); }
.masthead-inner { min-height: 5.2rem; display: flex; align-items: center; gap: clamp(1.3rem, 3.8vw, 4rem); border-bottom: 1px solid var(--ink); }
.wordmark { display: grid; align-items: center; min-height: 44px; margin-right: auto; }
.wordmark svg { width: clamp(6.6rem, 9.5vw, 8.6rem); height: auto; }
.wide-nav { display: flex; align-items: center; gap: clamp(.9rem, 2.2vw, 2.2rem); }
.wide-nav a, .header-project, summary { display: inline-flex; gap: .55rem; align-items: center; min-height: 44px; font-size: .94rem; font-weight: 500; }
.wide-nav a:hover, nav a[aria-current], .header-project:hover { color: var(--blue); text-decoration: underline; text-underline-offset: .3em; }
.header-project { color: var(--blue); padding-left: clamp(1rem, 2.4vw, 2.5rem); border-left: 1px solid var(--line); }
.phone-nav { display: none; }
@media (max-width: 53.99rem) {
  .masthead-inner { min-height: 4rem; position: relative; }
  .wide-nav, .header-project { display: none; }
  .phone-nav { display: block; }
  summary { cursor: pointer; list-style: none; color: var(--blue); padding: 0 .4rem; }
  summary::-webkit-details-marker { display: none; }
  summary svg { width: 1.25rem; height: 1.25rem; }
  .phone-nav nav { position: absolute; inset: 100% 0 auto; display: grid; padding: .5rem 1rem; border: 1px solid var(--line); border-top: 2px solid var(--blue); background: var(--surface); box-shadow: 0 14px 28px #262d3815; }
  .phone-nav nav a { display: flex; justify-content: space-between; align-items: center; min-height: 3rem; border-bottom: 1px solid var(--line); }
  .phone-nav nav a:last-child { border-bottom: 0; color: var(--blue); }
}
</style>
