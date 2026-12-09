<script setup lang="ts">
import { findLegalDocument, legalLinks } from '#content'
import { findLegalBody } from '#content/bodies'
import { plainText } from '#shared/inline'

/** A policy page: the text exactly as published, with a list of its sections alongside. */
const props = defineProps<{ slug: string }>()

const policy = findLegalDocument(props.slug)

if (!policy) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const body = findLegalBody(policy.slug) ?? []

usePageSeo(policy.seo)

// The same rule RichBlocks uses for heading ids, so the links here land on them.
const anchor = (text: string) => plainText(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const sections = body.flatMap(block =>
  block.kind === 'heading' && block.level === 2 ? [{ id: anchor(block.text), title: plainText(block.text) }] : [],
)

const others = legalLinks.filter(link => link.href !== `/${policy.slug}`)
</script>

<template>
  <div v-if="policy">
    <PageHero label="Legal" :title="policy.title" theme="paper">
      <dl class="legal-meta">
        <div>
          <dt>Effective date</dt>
          <dd>{{ policy.effectiveDate }}</dd>
        </div>
        <div>
          <dt>Questions</dt>
          <dd><a :href="`mailto:${policy.contactEmail}`" class="underline underline-offset-4 hover:text-accent">{{ policy.contactEmail }}</a></dd>
        </div>
      </dl>
    </PageHero>

    <section data-theme="paper" class="pb-[clamp(4.5rem,3rem+7vw,9.5rem)]">
      <div class="wrap">
        <div class="legal-layout">
          <nav class="legal-nav" aria-label="Sections of this page">
            <p class="t-label text-faint">
              On this page
            </p>
            <ol class="mt-4 grid gap-0.5">
              <li v-for="section in sections" :key="section.id">
                <a :href="`#${section.id}`">{{ section.title }}</a>
              </li>
            </ol>
            <p class="t-label mt-8 text-faint">
              Other policies
            </p>
            <ul class="mt-4 grid gap-0.5">
              <li v-for="link in others" :key="link.href">
                <NuxtLink :to="link.href">
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </nav>

          <article class="legal-body">
            <SpineLabel :label="policy.heading" class="mb-10" />
            <RichBlocks :blocks="body" />
          </article>
        </div>
      </div>
    </section>

    <CtaBand
      label="Questions"
      title="Ask us _anything_."
      body="If something in our policies is unclear, write to us. A person replies within 24 hours on business days."
      action="Contact us"
      to="/contact-us"
    />
  </div>
</template>

<style>
.legal-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem 3.5rem;
  padding-top: 1.75rem;
  border-top: 1px solid var(--rule);
}

.legal-meta dt {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}

.legal-meta dd {
  margin-top: 0.4rem;
  font-size: 1.1rem;
  font-weight: 500;
}

.legal-layout {
  display: grid;
  gap: 3rem;
}

@media (min-width: 64rem) {
  .legal-layout {
    grid-template-columns: minmax(0, 1fr) 17rem;
    gap: 5rem;
    align-items: start;
  }

  .legal-nav {
    order: 2;
    position: sticky;
    top: calc(var(--header-h) + 2rem);
  }
}

.legal-nav {
  padding: 1.5rem;
  border-radius: 1.25rem;
  border: 1px solid var(--rule);
  background: var(--bg-raised);
}

.legal-nav a {
  display: flex;
  align-items: center;
  min-height: 2.25rem;
  font-size: 0.92rem;
  color: var(--muted);
  transition: color 0.2s;
}

.legal-nav a:hover {
  color: var(--accent);
}

.legal-body {
  max-width: 46rem;
}

.legal-body h2 {
  scroll-margin-top: calc(var(--header-h) + 2rem);
}
</style>
