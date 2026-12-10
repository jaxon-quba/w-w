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
      <NuxtLink to="/start" class="header-project">Discuss a project <Icon name="ph:arrow-right" /></NuxtLink>
      <details ref="menu" class="phone-nav">
        <summary>Menu <Icon name="ph:list" /></summary>
        <nav aria-label="Mobile">
          <NuxtLink v-for="item in links" :key="item.href" v-slot="{ href, navigate }" :to="item.href" custom>
            <a :href="href ?? item.href" :aria-current="current(item.href)" @click="closeMenu(); navigate($event)">{{ item.label }}</a>
          </NuxtLink>
          <NuxtLink to="/start" class="phone-project" @click="closeMenu()">Discuss a project <Icon name="ph:arrow-right" /></NuxtLink>
        </nav>
      </details>
    </div>
  </header>
</template>

<style scoped>
.masthead {
  position: sticky;
  top: 0;
  z-index: 20;
  border-bottom: 1px solid var(--line);
  background: var(--ground);
}

.masthead-inner {
  display: flex;
  align-items: center;
  gap: clamp(1.25rem, 3vw, 3rem);
  min-height: var(--header-h);
}

.wordmark {
  display: grid;
  align-items: center;
  min-height: 44px;
  margin-right: auto;
}

.wordmark svg {
  width: clamp(6.4rem, 8vw, 7.6rem);
  height: auto;
}

.wide-nav {
  display: flex;
  align-items: center;
  gap: clamp(1rem, 2.2vw, 2.25rem);
}

.wide-nav a,
summary {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 44px;
  font-size: 0.95rem;
  font-weight: 480;
}

.wide-nav a {
  position: relative;
  color: var(--ink);
}

/* The current page or section is marked on the header's own bottom line. */
.wide-nav a::after {
  content: "";
  position: absolute;
  inset: auto 0 calc((var(--header-h) - 44px) / -2 - 1px);
  height: 2px;
  background: transparent;
}

.wide-nav a:hover {
  color: var(--accent);
}

.wide-nav a[aria-current]::after {
  background: var(--accent);
}

.header-project {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 2.6rem;
  padding: 0.45rem 1rem;
  border: 1px solid var(--ink);
  border-radius: var(--radius);
  font-size: 0.95rem;
  font-weight: 520;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.header-project:hover {
  border-color: var(--accent);
  background: var(--accent);
  color: #fff;
}

.phone-nav {
  display: none;
}

@media (max-width: 57.99rem) {
  .masthead-inner {
    position: relative;
    min-height: 3.75rem;
  }

  .wide-nav,
  .header-project {
    display: none;
  }

  .phone-nav {
    display: block;
  }

  summary {
    padding: 0 0.25rem;
    color: var(--ink);
    cursor: pointer;
    list-style: none;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .phone-nav nav {
    position: absolute;
    inset: 100% calc(var(--gutter) * -1) auto;
    display: grid;
    padding: 0.25rem var(--gutter) 1rem;
    border-bottom: 1px solid var(--line);
    background: var(--ground);
    box-shadow: 0 18px 30px -18px rgb(30 33 36 / 0.28);
  }

  .phone-nav nav a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 3.1rem;
    border-bottom: 1px solid var(--line-soft);
    font-size: 1.05rem;
  }

  .phone-nav nav a[aria-current] {
    color: var(--accent);
  }

  .phone-nav nav a.phone-project {
    justify-content: center;
    gap: 0.6rem;
    min-height: 3rem;
    margin-top: 1rem;
    border: 0;
    border-radius: var(--radius);
    background: var(--accent);
    color: #fff;
    font-weight: 520;
  }
}
</style>
