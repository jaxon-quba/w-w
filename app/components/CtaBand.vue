<script setup lang="ts">
import { site } from '#content'
import type { BriefPreset } from '#content'

/**
 * The band that closes every page. The line ends here, beside the button:
 * "always at your side".
 */
withDefaults(defineProps<{
  label?: string
  /** The headline. `_word_` is set in the serif italic. */
  title?: string
  body?: string
  /** Label of the main button. */
  action?: string
  /** What the brief opens with. */
  preset?: BriefPreset | null
  /** Make the main button a link to this page instead of opening the brief. */
  to?: string
  /** Show the second button, "Talk to a person". */
  talk?: boolean
}>(), {
  label: 'Start',
  title: 'Always at _your side_.',
  body: 'Tell us what you are building. A person reads it and replies within 24 hours on business days.',
  action: 'Start a project',
  preset: null,
  to: undefined,
  talk: true,
})
</script>

<template>
  <section class="cta-band grain" data-theme="ink">
    <div class="cta-glow" aria-hidden="true" />
    <div class="wrap section-y relative">
      <SpineLabel :label="label" />
      <Headline :text="title" class="t-hero mt-8 max-w-[14ch]" />
      <p class="t-lead mt-8 max-w-xl text-muted" data-reveal>
        {{ body }}
      </p>

      <div class="mt-10 flex flex-wrap items-center gap-x-4 gap-y-4" data-reveal style="--reveal-i: 1">
        <span class="relative inline-flex">
          <span class="cta-end" data-spine-end aria-hidden="true" />
          <Btn v-if="to" :to="to" size="lg">
            {{ action }}
          </Btn>
          <Btn v-else :brief="preset ?? true" size="lg">
            {{ action }}
          </Btn>
        </span>
        <Btn v-if="talk && to !== '/contact-us'" to="/contact-us" variant="secondary" size="lg" :arrow="false">
          Talk to a person
        </Btn>
      </div>

      <ul class="cta-facts" data-reveal style="--reveal-i: 2">
        <li>
          <Icon name="ph:clock" />
          {{ site.contact.responseShort }}
        </li>
        <li>
          <Icon name="ph:signature" />
          <NuxtLink to="/engagement-models" class="underline decoration-rule-strong underline-offset-4 hover:text-fg">Scope and terms in writing before work starts</NuxtLink>
        </li>
        <li>
          <Icon name="ph:lock-key" />
          <NuxtLink to="/privacy-policy" class="underline decoration-rule-strong underline-offset-4 hover:text-fg">Your details stay private</NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style>
.cta-band {
  position: relative;
  overflow: hidden;
}

.cta-glow {
  position: absolute;
  inset: auto -10% -55% -10%;
  height: 90%;
  z-index: -1;
  background:
    radial-gradient(50% 60% at 22% 60%, rgb(45 212 191 / 0.16), transparent 70%),
    radial-gradient(40% 50% at 78% 70%, rgb(34 211 238 / 0.1), transparent 70%);
  pointer-events: none;
}

/* Where the line stops: just to the left of the button. */
.cta-end {
  position: absolute;
  top: 50%;
  left: -0.85rem;
  width: 0;
  height: 0;
}

/* On phones the rail is in the page gutter, so the line stops there, level with the button. */
@media (max-width: 63.99rem) {
  .cta-end {
    left: calc(var(--edge) / -2);
  }
}

.cta-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2rem;
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--rule);
  font-size: 0.9rem;
  color: var(--muted);
}

.cta-facts li {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.cta-facts svg {
  color: var(--accent);
  font-size: 1.05rem;
}
</style>
