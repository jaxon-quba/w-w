<script setup lang="ts">
import { findProduct, listServices, servicePassages, site } from '#content'

definePageMeta({ key: route => route.path })

const route = useRoute()
const services = listServices()
const position = services.findIndex(item => item.slug === route.params.slug)
const service = services[position]

if (!service) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const config = useRuntimeConfig().public
const { canonical } = usePageSeo(service.seo)
const indexLabel = [position + 1, services.length].map(n => String(n).padStart(2, '0')).join(' / ')
const brief = briefHref(service.slug)
const actions = [{ href: brief, label: 'Start a project' }]
const related = service.shownBy ? findProduct(service.shownBy) : undefined
if (related) actions.push({ href: `/products/${related.slug}`, label: `About ${related.name}` })

const following = services[(position + 1) % services.length]!
const next = { label: following.short, href: `/services/${following.slug}` }

// The page's reading order. The signs to watch for sit between the limits and the handover.
const passages = servicePassages.map((part, i) => ({ ...part, ...service[part.key], no: i < 4 ? i + 1 : i + 2 }))
const beforeWatch = passages.slice(0, 4)
const handover = passages[4]!

useStructuredData([
  {
    '@type': 'Service',
    '@id': `${canonical}#service`,
    'name': service.name,
    'description': service.summary,
    'serviceType': service.name,
    'provider': { '@id': `${config.siteUrl}/#organization` },
    'url': canonical,
  },
  {
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': site.name, 'item': `${config.siteUrl}/` },
      { '@type': 'ListItem', 'position': 2, 'name': service.name, 'item': canonical },
    ],
  },
])
</script>

<template>
  <ArticleSheet
    v-if="service"
    section="Services"
    :index="indexLabel"
    :title="service.name"
    :statement="service.situation"
    :lead="service.lead"
    :actions="actions"
    :next="next"
  >
    <ArticleRow v-for="part in beforeWatch" :key="part.key" :no="part.no" :label="part.label" :heading="part.heading">
      <p v-for="paragraph in part.paragraphs" :key="paragraph" class="rich"><RichInline :text="paragraph" /></p>
      <template v-if="part.key === 'decision'" #after>
        <ServiceFigure :example="service.example" class="service-example" />
      </template>
    </ArticleRow>

    <ArticleRow :no="5" label="When to step in" :heading="service.watch.heading">
      <template #after>
        <table class="watch">
          <thead>
            <tr>
              <th scope="col">The sign</th>
              <th scope="col">What it means</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in service.watch.rows" :key="row.sign">
              <th scope="row">{{ row.sign }}</th>
              <td>{{ row.meaning }}</td>
            </tr>
          </tbody>
        </table>
      </template>
    </ArticleRow>

    <ArticleRow :no="handover.no" :label="handover.label" :heading="handover.heading">
      <p v-for="paragraph in handover.paragraphs" :key="paragraph" class="rich"><RichInline :text="paragraph" /></p>
    </ArticleRow>

    <template #closing>
      <aside class="brief-note" aria-labelledby="brief-note-title">
        <div>
          <h2 id="brief-note-title" class="eyebrow">For your project brief</h2>
          <p class="brief-note-text">{{ service.briefNote }}</p>
        </div>
        <NuxtLink :to="brief" class="btn">Open the project brief <Icon name="ph:arrow-right" /></NuxtLink>
      </aside>
    </template>
  </ArticleSheet>
</template>

<style scoped>
.service-example {
  max-width: 50rem;
  margin-top: clamp(1.75rem, 3vw, 2.5rem);
}

/* What the people running the system see, and what each sign means. */
.watch {
  width: 100%;
  max-width: 50rem;
  margin-top: clamp(1.25rem, 2vw, 1.75rem);
  border-collapse: collapse;
  text-align: left;
}

.watch thead th {
  padding-bottom: 0.7rem;
  border-bottom: 1px solid var(--ink);
  color: var(--muted);
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.watch tbody :is(th, td) {
  padding-block: 1.05rem;
  border-bottom: 1px solid var(--line);
  vertical-align: top;
  line-height: 1.5;
}

.watch tbody th {
  width: 44%;
  padding-right: clamp(1.25rem, 3vw, 2.5rem);
  font-weight: 520;
}

.watch tbody td {
  color: var(--muted);
}

.brief-note {
  display: grid;
  gap: 1.5rem clamp(2rem, 5vw, 5rem);
  align-items: end;
}

.brief-note-text {
  max-width: 34em;
  margin-top: 0.9rem;
  font: 460 clamp(1.3rem, 1vw + 1rem, 1.75rem)/1.28 var(--sans);
  letter-spacing: -0.02em;
  text-wrap: pretty;
}

.brief-note .btn {
  justify-self: start;
}

@media (min-width: 60rem) {
  .brief-note {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}

@media (max-width: 39.99rem) {
  .watch thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .watch tbody :is(th, td) {
    display: block;
    width: auto;
    padding-right: 0;
  }

  .watch tbody th {
    padding-bottom: 0.25rem;
    border-bottom: 0;
  }

  .watch tbody td {
    padding-top: 0;
  }
}
</style>
