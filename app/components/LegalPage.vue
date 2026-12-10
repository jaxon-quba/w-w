<script setup lang="ts">
import { findLegalDocument, legalLinks } from '#content'
import { findLegalBody } from '#content/bodies'
import { plainText } from '#shared/inline'

/** A policy: the text exactly as published, on plain paper, with a list of its sections. */
const props = defineProps<{ slug: string }>()

const policy = findLegalDocument(props.slug)

if (!policy) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const body = findLegalBody(policy.slug) ?? []

usePageSeo(policy.seo)
useCoveredWorld()

// The same rule RichBlocks uses for heading ids, so the links here land on them.
const anchor = (text: string) => plainText(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const sections = body.flatMap(block =>
  block.kind === 'heading' && block.level === 2 ? [{ id: anchor(block.text), title: plainText(block.text) }] : [],
)

const others = legalLinks.filter(link => link.href !== `/${policy.slug}`)
</script>

<template>
  <article v-if="policy" class="reading">
    <div class="wrap reading-frame">
      <header class="reading-head">
        <p class="t-label text-ink-3">
          Policy
        </p>
        <h1 class="t-ask reading-title">
          {{ policy.title }}
        </h1>
        <dl class="reading-meta">
          <div>
            <dt>Effective</dt>
            <dd>{{ policy.effectiveDate }}</dd>
          </div>
          <div>
            <dt>Questions</dt>
            <dd><a :href="`mailto:${policy.contactEmail}`" class="link">{{ policy.contactEmail }}</a></dd>
          </div>
        </dl>
      </header>
      <div class="reading-columns">
        <div class="legal-body">
          <RichBlocks :blocks="body" class="prose" />
        </div>
        <nav class="reading-aside reading-nav" aria-label="Sections of this page">
          <p class="t-label text-ink-3">
            On this page
          </p>
          <ol>
            <li v-for="section in sections" :key="section.id">
              <a :href="`#${section.id}`">{{ section.title }}</a>
            </li>
          </ol>
          <p class="t-label text-ink-3 reading-nav-more">
            Other policies
          </p>
          <ul>
            <li v-for="link in others" :key="link.href">
              <NuxtLink :to="link.href">
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </article>
</template>
