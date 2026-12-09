<script setup lang="ts">
import { listServices, pages } from '#content'

/** The seven services as an editorial list, with a picture for the one in focus, and how work runs. */
const copy = pages.home.services
const process = pages.home.process
const services = listServices()

const activeSlug = ref(services[0]!.slug)
const active = computed(() => services.find(service => service.slug === activeSlug.value) ?? services[0]!)
const activeIndex = computed(() => services.indexOf(active.value))
</script>

<template>
  <section data-theme="paper" class="section-y">
    <div class="wrap">
      <SectionHead index="04" :label="copy.label" :title="copy.title" :intro="copy.intro" />

      <div class="services-layout">
        <ul class="services-list">
          <li v-for="(service, index) in services" :key="service.slug" data-reveal :style="{ '--reveal-i': index % 4 }">
            <NuxtLink
              :to="`/services/${service.slug}`"
              class="services-row"
              :class="{ 'is-active': service.slug === activeSlug }"
              @pointerenter="activeSlug = service.slug"
              @focus="activeSlug = service.slug"
            >
              <span class="t-label services-row-index">0{{ index + 1 }}</span>
              <span class="services-row-thumb" aria-hidden="true">
                <Pic :name="service.image" alt="" sizes="4rem" img-class="size-full object-cover" />
              </span>
              <span class="services-row-text">
                <span class="services-row-name">{{ service.name }}</span>
                <span class="services-row-summary">{{ service.summary }}</span>
              </span>
              <Icon name="ph:arrow-up-right" class="services-row-arrow" />
            </NuxtLink>
          </li>
        </ul>

        <div class="services-preview" aria-hidden="true">
          <div class="services-preview-frame">
            <Pic
              v-for="service in services"
              :key="service.slug"
              :name="service.image"
              alt=""
              sizes="(min-width: 64rem) 28rem, 0px"
              class="services-preview-pic"
              :class="{ 'is-active': service.slug === activeSlug }"
              img-class="size-full object-cover"
            />
          </div>
          <p class="services-preview-caption t-label">
            <span class="text-accent">0{{ activeIndex + 1 }} / 0{{ services.length }}</span>
            <span>{{ active.short }}</span>
          </p>
        </div>
      </div>

      <div class="mt-[clamp(5rem,3rem+7vw,9rem)]">
        <SectionHead index="05" :label="process.label" :title="process.title" :intro="process.intro" />
        <ol class="process">
          <li v-for="(step, index) in process.steps" :key="step.title" data-reveal :style="{ '--reveal-i': index }">
            <span class="process-node" aria-hidden="true" />
            <p class="t-label text-accent">
              Step 0{{ index + 1 }}
            </p>
            <h3 class="t-h4 mt-3">
              {{ step.title }}
            </h3>
            <p class="mt-2 text-muted">
              {{ step.body }}
            </p>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style>
.services-layout {
  display: grid;
  margin-top: clamp(2.5rem, 2rem + 3vw, 4.5rem);
}

@media (min-width: 64rem) {
  .services-layout {
    grid-template-columns: minmax(0, 1fr) minmax(0, 26rem);
    gap: 4rem;
    align-items: start;
  }
}

.services-list {
  border-top: 1px solid var(--rule);
}

.services-list > li {
  border-bottom: 1px solid var(--rule);
}

.services-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 1rem;
  padding: 1.1rem 0;
  transition: padding 0.5s var(--ease-out-expo), color 0.3s;
}

@media (min-width: 64rem) {
  .services-row {
    grid-template-columns: 3rem minmax(0, 1fr) auto;
    padding: 1.5rem 0;
  }

  .services-row.is-active {
    padding-left: 0.75rem;
  }
}

.services-row-index {
  display: none;
  color: var(--faint);
}

.services-row-thumb {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 0.8rem;
  overflow: hidden;
  background: var(--color-paper-300);
}

.services-row-thumb picture {
  display: block;
  width: 100%;
  height: 100%;
}

@media (min-width: 64rem) {
  .services-row-index {
    display: block;
  }

  .services-row-thumb {
    display: none;
  }
}

.services-row-text {
  display: grid;
  gap: 0.2rem;
  min-width: 0;
}

.services-row-name {
  font-size: clamp(1.2rem, 1rem + 1.1vw, 1.85rem);
  line-height: 1.1;
  letter-spacing: -0.03em;
  font-weight: 500;
}

.services-row-summary {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  font-size: 0.92rem;
  line-height: 1.45;
  color: var(--muted);
}

@media (min-width: 64rem) {
  .services-row-summary {
    max-height: 0;
    opacity: 0;
    transition: max-height 0.5s var(--ease-out-expo), opacity 0.4s;
  }

  .services-row.is-active .services-row-summary {
    max-height: 3.2em;
    opacity: 1;
  }
}

.services-row-arrow {
  font-size: 1.3rem;
  color: var(--faint);
  transition: color 0.3s, transform 0.5s var(--ease-out-expo);
}

.services-row.is-active .services-row-arrow,
.services-row:hover .services-row-arrow {
  color: var(--accent);
  transform: translate(2px, -2px);
}

.services-preview {
  display: none;
}

@media (min-width: 64rem) {
  .services-preview {
    display: block;
    position: sticky;
    top: calc(var(--header-h) + 2rem);
  }
}

.services-preview-frame {
  position: relative;
  aspect-ratio: 4 / 5;
  border-radius: 1.5rem;
  overflow: hidden;
  background: var(--color-ink-800);
  box-shadow: 0 40px 80px -40px rgb(13 17 20 / 0.5);
}

.services-preview-pic {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: scale(1.06);
  transition: opacity 0.6s var(--ease-out-quart), transform 1.2s var(--ease-out-expo);
}

.services-preview-pic.is-active {
  opacity: 1;
  transform: none;
}

.services-preview-caption {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1rem;
  color: var(--muted);
}

/* How we work: four stations on one line. */
.process {
  position: relative;
  display: grid;
  gap: 2.25rem;
  margin-top: clamp(2.5rem, 2rem + 3vw, 4rem);
  padding-left: 1.75rem;
}

.process::before {
  content: "";
  position: absolute;
  left: 4px;
  top: 0.4rem;
  bottom: 0.4rem;
  width: 1px;
  background: var(--rule-strong);
}

.process > li {
  position: relative;
}

.process-node {
  position: absolute;
  left: -1.75rem;
  top: 0.15rem;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 5px color-mix(in oklab, var(--accent) 16%, transparent);
}

@media (min-width: 64rem) {
  .process {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 2.5rem;
    padding-left: 0;
    padding-top: 2.25rem;
  }

  .process::before {
    left: 0;
    right: 0;
    top: 4px;
    bottom: auto;
    width: auto;
    height: 1px;
  }

  .process-node {
    left: 0;
    top: -2.25rem;
  }
}
</style>
