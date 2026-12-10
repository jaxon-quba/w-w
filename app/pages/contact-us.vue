<script setup lang="ts">
import { contactPage as copy, site } from '#content'

const config = useRuntimeConfig().public
const { canonical } = usePageSeo(copy.seo)

useStructuredData({
  '@type': 'ContactPage',
  '@id': `${canonical}#webpage`,
  'url': canonical,
  'name': copy.seo.title,
  'description': copy.seo.description,
  'isPartOf': { '@id': `${config.siteUrl}/#website` },
  'about': { '@id': `${config.siteUrl}/#organization` },
})
</script>

<template>
  <article class="contact-page wrap">
    <header class="contact-columns contact-intro">
      <div>
        <p class="eyebrow">{{ copy.label }}</p>
        <h1 class="display-title">{{ copy.title }}</h1>
        <p class="lead">{{ copy.lead }}</p>
        <div class="actions">
          <a href="#write" class="btn">Write to us <Icon name="ph:arrow-down" /></a>
          <NuxtLink to="/start" class="text-link">Send a project brief</NuxtLink>
        </div>
      </div>
      <div class="direct-contact">
        <dl>
          <div>
            <dt>Email</dt>
            <dd><a :href="`mailto:${site.contact.email}`" class="text-link">{{ site.contact.email }}</a></dd>
          </div>
          <div>
            <dt>Telegram</dt>
            <dd><a :href="site.contact.telegram.url" class="text-link" target="_blank" rel="noopener">{{ site.contact.telegram.handle }}<span class="sr-only"> (opens in a new tab)</span></a></dd>
          </div>
        </dl>
        <p>{{ site.contact.reply }}</p>
      </div>
    </header>

    <div class="contact-columns contact-details">
      <div id="write">
        <ContactForm />
      </div>
      <section class="directory" aria-labelledby="directory-title">
        <h2 id="directory-title">{{ copy.directoryTitle }}</h2>
        <dl>
          <div v-for="department in copy.departments" :key="department.key">
            <dt>{{ department.title }}</dt>
            <dd>
              <p>{{ department.detail }}</p>
              <a :href="`mailto:${site.departments[department.key]}`" class="text-link">{{ site.departments[department.key] }}</a>
            </dd>
          </div>
        </dl>
      </section>
    </div>

    <section id="company" class="registered-office" aria-labelledby="office-title">
      <h2 id="office-title" class="eyebrow">Registered office</h2>
      <address>
        {{ site.name }}, {{ site.registeredOffice.address }}<br>
        <a :href="site.registeredOffice.phoneHref" class="text-link">{{ site.registeredOffice.phone }}</a>
      </address>
    </section>
  </article>
</template>

<style scoped>
.contact-page {
  padding-block: clamp(2.5rem, 5.5vw, 5rem) clamp(3rem, 6vw, 5.5rem);
}
.contact-columns {
  display: grid;
  align-items: start;
  gap: clamp(2.25rem, 6vw, 6rem);
}
.contact-intro h1 { margin-block: clamp(1rem, 1.6vw, 1.5rem) 1.25rem; }
.contact-intro .lead { max-width: 40rem; }
.contact-intro .actions { margin-top: 1.5rem; }
.direct-contact {
  align-self: end;
  padding-top: 1.15rem;
  border-top: 1px solid var(--ink);
}
.direct-contact dl > div {
  display: grid;
  grid-template-columns: 5rem minmax(0, 1fr);
  gap: 1rem;
  align-items: baseline;
  margin-bottom: 0.75rem;
}
.contact-page dd { margin: 0; }
.direct-contact dd {
  font: 460 clamp(1.2rem, 0.9vw + 1rem, 1.6rem)/1.25 var(--sans);
  letter-spacing: -0.02em;
}
.contact-page a { overflow-wrap: anywhere; }
.direct-contact dt,
.direct-contact p,
.directory p,
.registered-office {
  color: var(--muted);
}
.direct-contact p { margin-top: 1.1rem; }
.contact-details { margin-top: clamp(3rem, 6vw, 5rem); }
.directory h2 {
  margin-bottom: 1.1rem;
  font: 480 clamp(1.5rem, 1.3vw + 1.05rem, 2.1rem)/1.15 var(--sans);
  letter-spacing: -0.026em;
}
.directory dl > div {
  padding-block: 1rem;
  border-top: 1px solid var(--line);
}
.directory dt { font-weight: 600; }
.directory p { margin-block: 0.25rem 0.5rem; }
.registered-office {
  display: grid;
  align-items: baseline;
  gap: 0.6rem;
  margin-top: clamp(2.5rem, 5vw, 4rem);
  padding-top: 1.25rem;
  border-top: 1px solid var(--line);
  font-size: 0.875rem;
}
.registered-office address { max-width: 62ch; font-style: normal; line-height: 1.65; }
@media (min-width: 55rem) {
  .contact-columns { grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.8fr); }
  .registered-office { grid-template-columns: 11rem 1fr; }
}
</style>
