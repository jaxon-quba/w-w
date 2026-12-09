<script setup lang="ts">
import { formatAddress, legalLinks, navigation, site } from '#content'

const groups = navigation()
const year = new Date().getFullYear()
const address = formatAddress()
</script>

<template>
  <footer class="site-footer" data-theme="ink">
    <div class="wrap-flush">
      <div class="footer-top">
        <div class="footer-brand">
          <NuxtLink to="/" aria-label="YBX Labs home" class="inline-flex min-h-11 items-center">
            <LogoFull class="h-8 w-auto" />
          </NuxtLink>
          <p class="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-muted">
            {{ site.tagline }}
          </p>
          <ul class="mt-6 flex gap-2">
            <li v-for="social in site.social" :key="social.name">
              <a :href="social.url" target="_blank" rel="noopener" class="footer-social" :aria-label="`${social.name} (opens in a new tab)`">
                <Icon :name="social.icon" />
              </a>
            </li>
          </ul>
        </div>

        <nav class="footer-nav" aria-label="Footer">
          <div v-for="group in groups" :key="group.label">
            <h2 class="t-label text-faint">
              {{ group.label }}
            </h2>
            <ul class="mt-4 grid gap-0.5">
              <li v-for="link in group.links" :key="link.href">
                <NuxtLink :to="link.href" class="footer-link">
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>
          <div>
            <h2 class="t-label text-faint">
              Talk to us
            </h2>
            <ul class="mt-4 grid gap-0.5">
              <li><a :href="`mailto:${site.contact.email}`" class="footer-link">{{ site.contact.email }}</a></li>
              <li><a :href="site.contact.phoneHref" class="footer-link">{{ site.contact.phone }}</a></li>
              <li><a :href="site.contact.telegram.url" target="_blank" rel="noopener" class="footer-link">Telegram {{ site.contact.telegram.handle }}</a></li>
              <li><NuxtLink to="/start" class="footer-link">Start a project</NuxtLink></li>
              <!-- A full page load on purpose: the payment pages run in their own layout. -->
              <li><a href="/payment" class="footer-link">Pay an invoice</a></li>
            </ul>
          </div>
        </nav>
      </div>

      <div class="footer-word" aria-hidden="true">
        <LogoMark class="footer-word-mark" />
        <span>YBX Labs</span>
      </div>

      <div class="footer-bottom">
        <p>
          © {{ year }} {{ site.name }}. All rights reserved.
          <span class="footer-dot" />
          <span class="whitespace-nowrap">{{ site.registration.number }}</span>
        </p>
        <address class="not-italic">
          {{ address }}
        </address>
        <ul class="flex flex-wrap gap-x-5 gap-y-1">
          <li v-for="link in legalLinks" :key="link.href">
            <NuxtLink :to="link.href" class="footer-legal">
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>
  </footer>
</template>

<style>
.site-footer {
  position: relative;
  border-top: 1px solid var(--rule);
  padding-top: clamp(3.5rem, 2rem + 5vw, 6rem);
  padding-bottom: calc(1.75rem + env(safe-area-inset-bottom));
  overflow: hidden;
}

.footer-top {
  display: grid;
  gap: 3rem;
}

@media (min-width: 64rem) {
  .footer-top {
    grid-template-columns: minmax(16rem, 1fr) 2.6fr;
    gap: 4rem;
  }
}

.footer-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2.5rem 1.5rem;
}

@media (min-width: 48rem) {
  .footer-nav {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.footer-link,
.footer-legal {
  display: inline-flex;
  align-items: center;
  min-height: 2.25rem;
  color: var(--muted);
  font-size: 0.95rem;
  transition: color 0.2s;
  overflow-wrap: anywhere;
}

.footer-link:hover,
.footer-legal:hover {
  color: var(--fg);
}

.footer-legal {
  font-size: 0.82rem;
  min-height: 2rem;
}

.footer-social {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  border: 1px solid var(--rule);
  color: var(--muted);
  font-size: 1.1rem;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.footer-social:hover {
  color: var(--fg);
  border-color: var(--rule-strong);
  background: var(--card);
}

/* The wordmark, set so large that it becomes texture. */
.footer-word {
  display: flex;
  align-items: center;
  gap: 0.18em;
  margin: clamp(3rem, 2rem + 6vw, 7rem) 0 clamp(1.5rem, 1rem + 2vw, 3rem);
  font-size: clamp(3.4rem, 16.6vw, 16.5rem);
  line-height: 0.8;
  /* Loose enough that the outlines of neighbouring letters do not cross. */
  letter-spacing: -0.025em;
  font-weight: 600;
  white-space: nowrap;
  user-select: none;
}

/* Outlined, with a faint fill that fades towards the baseline. */
.footer-word span {
  padding-right: 0.06em;
  background: linear-gradient(180deg, rgb(255 255 255 / 0.2), rgb(255 255 255 / 0.03) 88%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-stroke: 1px rgb(255 255 255 / 0.2);
}

.footer-word-mark {
  height: 0.72em;
  width: auto;
  flex: none;
  color: var(--accent);
  opacity: 0.9;
}

.footer-bottom {
  display: grid;
  gap: 0.6rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--rule);
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--faint);
}

@media (min-width: 64rem) {
  .footer-bottom {
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 2rem;
  }

  .footer-bottom address {
    text-align: center;
  }
}

.footer-dot {
  display: inline-block;
  width: 3px;
  height: 3px;
  margin: 0 0.5rem 0.2em;
  border-radius: 50%;
  background: currentColor;
  vertical-align: middle;
}
</style>
