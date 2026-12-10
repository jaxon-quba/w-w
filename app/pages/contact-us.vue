<script setup lang="ts">
import { site } from '#content'

const copied = ref('')

const { canonical } = usePageSeo({
  title: 'Contact YBX Labs',
  description: 'Get in touch with the YBX Labs team by email, on Telegram or through a short form. We reply within 24 hours on business days.',
})

const config = useRuntimeConfig().public

useStructuredData({
  '@type': 'ContactPage',
  'url': canonical,
  'name': 'Contact YBX Labs',
  'mainEntity': { '@id': `${config.siteUrl}/#organization` },
})

async function copy(text: string, field: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = field
    setTimeout(() => { copied.value = '' }, 2000)
  }
  catch {
    copied.value = ''
  }
}

const channels = [
  { id: 'email', label: 'Email', value: site.contact.email, href: `mailto:${site.contact.email}`, icon: 'ph:envelope-simple' },
  { id: 'telegram', label: 'Telegram', value: site.contact.telegram.handle, href: site.contact.telegram.url, icon: 'ph:telegram-logo' },
]
</script>

<template>
  <div>
    <PageHero
      label="Contact"
      title="Talk to a _person_."
      lead="Fill out the form and we'll get back to you within 24 hours on business days. For urgent matters, reach out on Telegram."
    >
      <ul class="contact-channels">
        <li v-for="channel in channels" :key="channel.id">
          <a :href="channel.href" :target="channel.href.startsWith('http') ? '_blank' : undefined" :rel="channel.href.startsWith('http') ? 'noopener' : undefined" class="contact-channel">
            <span class="contact-channel-icon" aria-hidden="true"><Icon :name="channel.icon" /></span>
            <span>
              <span class="t-label block text-faint">{{ channel.label }}</span>
              <span class="contact-channel-value">{{ channel.value }}</span>
            </span>
          </a>
          <button type="button" class="contact-copy" :aria-label="`Copy ${channel.label.toLowerCase()}`" @click="copy(channel.value, channel.id)">
            <Icon :name="copied === channel.id ? 'ph:check' : 'ph:copy'" />
          </button>
        </li>
      </ul>
    </PageHero>

    <section data-theme="paper" class="section-y-sm">
      <div class="wrap">
        <div class="contact-layout">
          <div class="contact-form card">
            <SpineLabel index="01" label="Write to us" class="mb-8" />
            <ContactForm />
          </div>

          <aside class="contact-aside">
            <div>
              <h2 class="t-label text-faint">
                Follow
              </h2>
              <ul class="mt-3 flex flex-wrap gap-2">
                <li v-for="social in site.social" :key="social.name">
                  <a :href="social.url" target="_blank" rel="noopener" class="contact-social">
                    <Icon :name="social.icon" /> {{ social.name }}
                    <span class="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 class="t-label text-faint">
                Specific questions
              </h2>
              <dl class="contact-departments">
                <div>
                  <dt>Billing</dt>
                  <dd><a :href="`mailto:${site.departments.billing}`">{{ site.departments.billing }}</a></dd>
                </div>
                <div>
                  <dt>Legal</dt>
                  <dd><a :href="`mailto:${site.departments.legal}`">{{ site.departments.legal }}</a></dd>
                </div>
                <div>
                  <dt>Privacy</dt>
                  <dd><a :href="`mailto:${site.departments.privacy}`">{{ site.departments.privacy }}</a></dd>
                </div>
              </dl>
            </div>

            <div class="border-t border-rule pt-8">
              <TrustNotes />
            </div>

            <!-- Small print on purpose: payment providers require a published address and phone number. -->
            <div id="company" class="contact-office scroll-mt-28 border-t border-rule pt-6">
              <h2 class="t-label text-faint">
                Registered office
              </h2>
              <address class="mt-2 not-italic">
                {{ site.name }}, {{ site.registeredOffice.address }}<br>
                <a :href="site.registeredOffice.phoneHref" class="hover:text-fg">{{ site.registeredOffice.phone }}</a>
              </address>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <CtaBand
      label="Have a project?"
      title="Start with a _brief_."
      body="Four short steps tell us what you need, and you get a tailored plan with scope, timeline and cost."
      :talk="false"
    />
  </div>
</template>

<style>
.contact-channels {
  display: grid;
  gap: 0.75rem;
}

@media (min-width: 48rem) {
  .contact-channels {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-width: 44rem;
  }
}

.contact-channels li {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 0.6rem 0.5rem 0.5rem;
  border-radius: 1.1rem;
  border: 1px solid var(--rule);
  background: var(--card);
  transition: border-color 0.3s, background-color 0.3s;
}

.contact-channels li:hover {
  border-color: rgb(45 212 191 / 0.45);
}

.contact-channel {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.5rem;
  border-radius: 0.8rem;
}

.contact-channel-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.8rem;
  border: 1px solid rgb(45 212 191 / 0.35);
  background: rgb(45 212 191 / 0.08);
  color: var(--accent);
  font-size: 1.25rem;
}

.contact-channel-value {
  display: block;
  margin-top: 0.2rem;
  font-size: 1.02rem;
  font-weight: 550;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.contact-copy {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  color: var(--muted);
  transition: color 0.2s, background-color 0.2s;
}

.contact-copy:hover {
  color: var(--fg);
  background: var(--card);
}

.contact-layout {
  display: grid;
  gap: 2.5rem;
}

@media (min-width: 64rem) {
  .contact-layout {
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: 4rem;
    align-items: start;
  }
}

.contact-form {
  padding: clamp(1.5rem, 1rem + 2.4vw, 3rem);
  background: var(--bg-raised);
}

.contact-aside {
  display: grid;
  gap: 2.25rem;
}

.contact-social {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.75rem;
  padding: 0 0.95rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  font-size: 0.9rem;
  transition: background-color 0.2s, color 0.2s, border-color 0.2s;
}

.contact-social:hover {
  background: var(--fg);
  border-color: var(--fg);
  color: var(--bg);
}

.contact-departments {
  display: grid;
  gap: 0.5rem;
  margin-top: 0.75rem;
  font-size: 0.95rem;
}

.contact-departments > div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--rule);
}

.contact-departments dt {
  color: var(--muted);
}

.contact-departments a:hover {
  color: var(--accent);
}

.contact-office {
  font-size: 0.8rem;
  line-height: 1.5;
  color: var(--muted);
}
</style>
