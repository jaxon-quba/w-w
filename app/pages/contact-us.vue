<script setup lang="ts">
import { contactPage as copy, site } from '#content'

/** Contact: a person, an address, a form. */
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

const { said } = useStation('contact')
</script>

<template>
  <OneScreen still="contact" :label="copy.label" :ask="copy.ask" :because="copy.because" :said="said">
    <ul class="channels">
      <li>
        <span class="t-label text-ink-3">Email</span>
        <a :href="`mailto:${site.contact.email}`" class="channel">{{ site.contact.email }}</a>
      </li>
      <li>
        <span class="t-label text-ink-3">Telegram</span>
        <a :href="site.contact.telegram.url" class="channel" target="_blank" rel="noopener">{{ site.contact.telegram.handle }}<span class="sr-only"> (opens in a new tab)</span></a>
      </li>
    </ul>
    <p class="actions">
      <a href="#write" class="btn btn-orange">
        Write to us <Icon name="ph:arrow-down" class="btn-arrow" />
      </a>
    </p>

    <template #below>
      <section id="write" class="below">
        <div class="wrap contact-grid">
          <ContactForm />
          <aside class="contact-aside">
            <dl class="contact-list">
              <div v-for="(address, name) in site.departments" :key="name">
                <dt class="t-label text-ink-3">
                  {{ name }}
                </dt>
                <dd><a :href="`mailto:${address}`" class="link">{{ address }}</a></dd>
              </div>
            </dl>
            <!-- Published because payment providers require it. Not a way to reach the team. -->
            <div id="company" class="contact-office">
              <p class="t-label text-ink-3">
                Registered office
              </p>
              <p>{{ site.name }}, {{ site.registeredOffice.address }}</p>
              <p><a :href="site.registeredOffice.phoneHref">{{ site.registeredOffice.phone }}</a></p>
            </div>
          </aside>
        </div>
      </section>
    </template>
  </OneScreen>
</template>

<style>
.channels {
  display: grid;
  max-width: 26rem;
  border-top: 1.5px solid var(--color-ink);
}

.channels li {
  display: grid;
  grid-template-columns: 6rem 1fr;
  align-items: baseline;
  gap: 1rem;
  border-bottom: 1px solid var(--color-rule-strong);
}

.channel {
  display: inline-flex;
  align-items: center;
  min-height: 3rem;
  font-size: 1.2rem;
  font-weight: 620;
}

.channel:hover {
  text-decoration: underline;
  text-decoration-color: var(--color-orange);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 0.25em;
}

.contact-grid {
  display: grid;
  gap: 3rem;
}

@media (min-width: 62rem) {
  .contact-grid {
    grid-template-columns: minmax(0, 42rem) minmax(0, 1fr);
    gap: 5rem;
  }
}

.contact-aside {
  display: grid;
  gap: 2.5rem;
  align-content: start;
}

.contact-list {
  display: grid;
  border-top: 1.5px solid var(--color-ink);
}

.contact-list > div {
  display: grid;
  grid-template-columns: 6rem 1fr;
  gap: 1rem;
  align-items: baseline;
  padding: 0.8rem 0;
  border-bottom: 1px solid var(--color-rule-strong);
}

.contact-office {
  display: grid;
  gap: 0.3rem;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--color-ink-3);
}
</style>
