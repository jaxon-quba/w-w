<script setup lang="ts">
import { site } from '#content'

/**
 * The layout of every page except the payment pages: the world behind, the
 * header above, the page, the footer, and the status line.
 */
const config = useRuntimeConfig().public

// Who the site belongs to, for search engines. Pages refer to these by @id.
useStructuredData([
  {
    '@type': 'Organization',
    '@id': `${config.siteUrl}/#organization`,
    'name': site.name,
    'alternateName': site.formerName,
    'url': `${config.siteUrl}/`,
    'logo': `${config.siteUrl}/apple-touch-icon.png`,
    'description': site.description,
    'email': site.contact.email,
    'contactPoint': {
      '@type': 'ContactPoint',
      'contactType': 'sales',
      'email': site.contact.email,
      'url': `${config.siteUrl}/contact-us`,
      'availableLanguage': ['English'],
    },
    'sameAs': site.social.map(social => social.url),
  },
  {
    '@type': 'WebSite',
    '@id': `${config.siteUrl}/#website`,
    'url': `${config.siteUrl}/`,
    'name': site.name,
    'publisher': { '@id': `${config.siteUrl}/#organization` },
    'inLanguage': 'en',
  },
])

// The board is loaded the first time it is opened, and stays so its closing can play.
const { isOpen: boardOpen } = useBoard()
const boardUsed = ref(false)
watch(boardOpen, (open) => { if (open) boardUsed.value = true }, { immediate: true })

// A visitor who has sent a brief before still has their dart in the flock.
useOwnDart()

onMounted(rememberSource)
</script>

<template>
  <div class="site">
    <a href="#main" class="skip-link">Skip to content</a>
    <WorldCanvas />
    <SiteHeader />
    <main id="main" tabindex="-1">
      <slot />
    </main>
    <SiteFooter />
    <StatusLine />
    <LazyDeparturesBoard v-if="boardUsed" />
  </div>
</template>

<style>
.site {
  position: relative;
  min-height: 100dvh;
}

#main {
  position: relative;
  z-index: 1;
  outline: none;
}

.skip-link {
  position: fixed;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 100;
  padding: 0.8rem 1.1rem;
  background: var(--color-ink);
  color: var(--color-paper);
  font-weight: 600;
  font-size: 0.9375rem;
  transform: translateY(-220%);
  transition: transform 0.25s var(--ease-out);
}

.skip-link:focus {
  transform: none;
}
</style>
