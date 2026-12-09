<script setup lang="ts">
import { site } from '#content'

/**
 * The layout of every page except the payment pages.
 *
 * `SpineLine` draws the line over `<main>`; pages only place its markers
 * (see components/spine/SpineLine.vue).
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
    'slogan': site.tagline,
    'description': site.description,
    'email': site.contact.email,
    'telephone': site.contact.phone,
    'identifier': site.registration.number,
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': `C/O ${site.address.careOf}, ${site.address.street}, ${site.address.locality}`,
      'addressLocality': site.address.district,
      'addressRegion': site.address.region,
      'postalCode': site.address.postalCode,
      'addressCountry': site.address.countryCode,
    },
    'contactPoint': {
      '@type': 'ContactPoint',
      'contactType': 'sales',
      'email': site.contact.email,
      'telephone': site.contact.phone,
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
    <MobileNav />
    <MobileActionBar />
    <BriefModal />
    <CommandPalette />
    <ExitPrompt />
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
