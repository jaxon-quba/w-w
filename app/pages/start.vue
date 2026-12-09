<script setup lang="ts">
import { homePage, site } from '#content'

/**
 * The project brief as a page. Buttons across the site open the same form as
 * an overlay; this page is where they link to, and what works without scripts.
 */
const route = useRoute()
const preset = computed(() => briefPresetFromQuery(route.query))
const process = homePage.process

// Shown only when scripts are switched off. A browser that runs scripts reads
// the inside of <noscript> as plain text, so it is given as one fixed string
// rather than as elements, which keeps the server's and the browser's versions
// of this page identical.
const noScriptNote = [
  '<div class="prose-ybx mb-8"><p>',
  'The brief needs scripts to run. With scripts switched off, write to us directly and tell us what you need, ',
  'where your project stands, and your budget and timing: ',
  `<a href="mailto:${site.contact.email}?subject=Project%20brief">${site.contact.email}</a>.`,
  '</p></div>',
].join('')

usePageSeo({
  title: 'Start a project',
  description: 'Tell YBX Labs what you are building in four short steps. You get a tailored plan with scope, timeline and cost, and a reply within 24 hours on business days.',
})
</script>

<template>
  <div>
    <PageHero
      label="Start a project"
      title="Four steps to a _tailored_ plan."
      lead="Tell us what you need, where you are and where to reply. A person reads it and comes back with scope, timeline and cost."
    />

    <section data-theme="paper" class="section-y-sm">
      <div class="wrap">
        <div class="start-layout">
          <div class="start-form card">
            <SpineLabel label="Your brief" class="mb-8" />
            <!-- eslint-disable-next-line vue/no-v-html -- our own fixed text; see noScriptNote above -->
            <noscript v-html="noScriptNote" />
            <BriefForm :preset="preset" page />
          </div>

          <aside class="start-aside">
            <h2 class="t-h4">
              What happens next
            </h2>
            <ol class="start-next">
              <li v-for="(step, index) in process.steps" :key="step.title">
                <span class="t-label text-accent">0{{ index + 1 }}</span>
                <span><strong>{{ step.title }}.</strong> {{ step.body }}</span>
              </li>
            </ol>
            <div class="mt-8 border-t border-rule pt-8">
              <TrustNotes />
            </div>
          </aside>
        </div>
      </div>
    </section>

    <CtaBand
      label="Prefer to talk?"
      title="A person, not a _ticket_."
      body="Email, phone and Telegram all reach the same people who will work on your project."
      action="Talk to a person"
      to="/contact-us"
    />
  </div>
</template>

<style>
.start-layout {
  display: grid;
  gap: 2.5rem;
}

@media (min-width: 64rem) {
  .start-layout {
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: 4rem;
    align-items: start;
  }
}

.start-form {
  padding: clamp(1.5rem, 1rem + 2.4vw, 3rem);
  background: var(--bg-raised);
}

.start-next {
  display: grid;
  gap: 1.1rem;
  margin-top: 1.25rem;
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--muted);
}

.start-next li {
  display: grid;
  grid-template-columns: 1.75rem minmax(0, 1fr);
  gap: 0.5rem;
  align-items: baseline;
}

.start-next strong {
  font-weight: 600;
  color: var(--fg);
}
</style>
