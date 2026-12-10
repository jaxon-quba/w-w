<script setup lang="ts">
import { site } from '#content'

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

onMounted(rememberSource)
</script>

<template>
  <div class="site">
    <a href="#main" class="skip-link">Skip to content</a>
    <SiteHeader />
    <main id="main" tabindex="-1">
      <slot />
    </main>
    <SiteFooter />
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
  background: var(--accent);
  color: white;
  font-weight: 600;
  font-size: 0.9375rem;
  transform: translateY(-220%);
}

.skip-link:focus {
  transform: none;
}
</style>
