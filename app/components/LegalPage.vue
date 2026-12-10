<script setup lang="ts">
import { findLegalDocument, legalLinks } from '#content'
import { findLegalBody } from '#content/bodies'
import { plainText } from '#shared/inline'

const props = defineProps<{ slug: string }>()
const policy = findLegalDocument(props.slug)

if (!policy) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const body = findLegalBody(policy.slug) ?? []
const { canonical } = usePageSeo(policy.seo)
const config = useRuntimeConfig().public
useStructuredData({
  '@type': 'WebPage',
  '@id': `${canonical}#webpage`,
  'url': canonical,
  'name': policy.title,
  'description': policy.seo.description,
  'dateModified': policy.updatedAt,
  'isPartOf': { '@id': `${config.siteUrl}/#website` },
})

// The same rule RichBlocks uses for heading ids, so the links here land on them.
const anchor = (text: string) => plainText(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const sections = body.flatMap(block =>
  block.kind === 'heading' && block.level === 2 ? [{ id: anchor(block.text), title: plainText(block.text) }] : [],
)

const others = legalLinks.filter(link => link.href !== `/${policy.slug}`)
</script>

<template>
  <article v-if="policy" class="policy-page wrap">
    <header class="policy-header">
      <p class="eyebrow">Company policies</p>
      <h1 class="display-title">{{ policy.title }}</h1>
      <dl class="policy-meta">
        <div>
          <dt>Effective date</dt>
          <dd>{{ policy.effectiveDate }}</dd>
        </div>
        <div>
          <dt>Questions about this policy</dt>
          <dd><a :href="`mailto:${policy.contactEmail}`" class="text-link">{{ policy.contactEmail }}</a></dd>
        </div>
      </dl>
    </header>
    <div class="policy-columns">
      <nav class="policy-nav" aria-label="Sections of this page">
        <details open>
          <summary>On this page</summary>
          <ol>
            <li v-for="section in sections" :key="section.id">
              <a :href="`#${section.id}`" class="text-link">{{ section.title }}</a>
            </li>
          </ol>
        </details>
      </nav>
      <div class="legal-body">
        <RichBlocks :blocks="body" class="reading-body prose" />
        <nav class="other-policies" aria-label="Other policies">
          <h2>Other policies</h2>
          <div class="actions">
            <NuxtLink v-for="link in others" :key="link.href" :to="link.href" class="text-link">{{ link.label }}</NuxtLink>
          </div>
        </nav>
      </div>
    </div>
  </article>
</template>

<style scoped>
.policy-page { padding-block: clamp(2.5rem, 5.5vw, 5rem) clamp(3rem, 6vw, 5.5rem); }
.policy-header h1 { margin-block: clamp(1rem, 1.6vw, 1.5rem) 1.75rem; }
.policy-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem clamp(2rem, 6vw, 6rem);
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--line);
}
.policy-meta dt { color: var(--muted); font-size: 0.875rem; }
.policy-meta dd { margin: 0.3rem 0 0; }
.policy-columns {
  display: grid;
  align-items: start;
  gap: clamp(2rem, 6vw, 6rem);
  margin-top: clamp(2rem, 5vw, 4rem);
}
.policy-nav {
  padding-top: 1rem;
  border-top: 1px solid var(--ink);
}
.policy-nav summary {
  cursor: pointer;
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}
.policy-nav .text-link {
  display: inline;
  min-height: 0;
  color: var(--ink);
  font-weight: 400;
  text-decoration: none;
}
.policy-nav .text-link:hover {
  color: var(--accent);
  text-decoration: underline;
}
.policy-nav li { padding-block: 0.15rem; }
.policy-nav ol {
  display: grid;
  gap: 0.65rem;
  list-style: none;
  margin: 1rem 0 0;
  padding: 0;
  font-size: 0.95rem;
  line-height: 1.45;
}
.legal-body { max-width: 70ch; min-width: 0; overflow-wrap: anywhere; }
.legal-body :deep(.prose > :first-child) { margin-top: 0; }
.other-policies {
  margin-top: 2.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--line);
}
.other-policies h2 {
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--muted);
}
.other-policies .actions { margin-top: 0.75rem; }
@media (min-width: 54rem) {
  .policy-columns { grid-template-columns: minmax(13rem, 0.5fr) minmax(0, 1.4fr); }
}
@media (min-width: 54rem) and (min-height: 42rem) {
  .policy-nav { position: sticky; top: calc(var(--header-h) + 1.75rem); max-height: calc(100dvh - var(--header-h) - 3rem); overflow: auto; }
}
@media print {
  .policy-nav,
  .other-policies { display: none; }
  .policy-columns { display: block; }
}
</style>
