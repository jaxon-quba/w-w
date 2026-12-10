<script setup lang="ts">
import { listProducts, listServices, site } from '#content'

/**
 * The brief: one sheet of paper. A visitor says what they need, in a
 * sentence or two, and where to reply.
 *
 * When it is sent, the sheet folds into a dart and flies off to join the
 * flock, as the visitor's own dart, and the reference number is left where
 * the sheet was. With reduced motion there is no folding: the reference
 * simply takes the sheet's place.
 */
const emit = defineEmits<{ sent: [reference: string] }>()

const route = useRoute()
const world = useWorld()
const sound = useSound()
const { remember } = useOwnDart()
const { status, reference, message: serverMessage, fields, unavailable, send, reset } = useInquiry()

const NOT_SURE = { slug: 'not-sure', label: 'Not sure yet' }
const choices = [
  ...listProducts().map(product => ({ slug: product.slug, label: product.name })),
  ...listServices().map(service => ({ slug: service.slug, label: service.short })),
  NOT_SURE,
]
const known = new Set(choices.map(choice => choice.slug))

const form = reactive({
  needs: [] as string[],
  message: '',
  name: '',
  email: '',
  company: '',
})
const website = ref('')
const errors = ref<Record<string, string>>({})

// A link to the brief can arrive with something already chosen: /start?interest=sayso
// Watched rather than read once: on a page rendered ahead of time, the query arrives a moment after the page.
watch(() => route.query.interest, (interest) => {
  const asked = String(interest ?? '').split(',').map(item => item.trim()).filter(slug => known.has(slug))
  if (asked.length && !form.needs.length) form.needs = asked
}, { immediate: true })

function toggle(slug: string) {
  form.needs = form.needs.includes(slug) ? form.needs.filter(item => item !== slug) : [...form.needs, slug]
  sound.play('tap')
}

function validate(): boolean {
  const found: Record<string, string> = {}
  if (!form.needs.length) found.needs = 'Choose at least one.'
  if (form.name.trim().length < 2) found.name = 'Tell us your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) found.email = 'Enter a valid email address.'
  errors.value = found
  return Object.keys(found).length === 0
}

/* Folding ------------------------------------------------------------------- */

const sheet = ref<HTMLElement | null>(null)
const stage = ref<'form' | 'folding' | 'receipt'>('form')

async function foldAndFly() {
  const element = sheet.value
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!element || reduced) {
    stage.value = 'receipt'
    return
  }
  const { gsap } = await import('gsap')
  const box = element.getBoundingClientRect()
  // Where the dart is heading: up into the part of the sky where the flock flies.
  const tall = window.matchMedia(TALL_QUERY).matches
  const targetX = window.innerWidth * (tall ? 0.5 : 0.74)
  const targetY = window.innerHeight * (tall ? 0.2 : 0.3)
  stage.value = 'folding'
  await nextTick()
  const paper = element.querySelector<HTMLElement>('.fold')!
  const left = paper.querySelector<HTMLElement>('.fold-left')!
  const right = paper.querySelector<HTMLElement>('.fold-right')!
  const flaps = paper.querySelectorAll<HTMLElement>('.fold-flap')
  // The corner flaps are squares half the sheet wide; their size is set here because it depends on the sheet.
  paper.style.setProperty('--half', `${box.width / 2}px`)
  const dx = targetX - (box.left + box.width / 2)
  const dy = targetY - (box.top + box.height / 2)

  await new Promise<void>((resolve) => {
    const timeline = gsap.timeline({ onComplete: resolve })
    timeline
      // 1. Two corners come down to the centre line.
      .add(() => sound.play('fold'))
      .to(flaps, { '--turn': 1, duration: 0.42, ease: 'power2.inOut', stagger: 0.09 })
      // 2. The sheet closes in half, like a book.
      .add(() => sound.play('fold'), '+=0.02')
      .to(right, { rotateY: -180, duration: 0.42, ease: 'power2.inOut' }, '<')
      .to(left, { '--shade': 1, duration: 0.3 }, '<0.15')
      // 3. It tips over into a dart, and leaves.
      .to(paper, { rotateZ: 62, scaleX: 0.5, scaleY: 0.42, duration: 0.34, ease: 'power2.in' })
      .add(() => {
        sound.play('launch')
        // The corridor of darts takes off with it.
        world.set({ lock: 0 })
      })
      .to(paper, { x: dx, duration: 0.7, ease: 'power1.in' }, '<')
      .to(paper, { y: dy, duration: 0.7, ease: 'power2.out' }, '<')
      .to(paper, { scaleX: 0.045, scaleY: 0.04, rotateZ: 78, duration: 0.7, ease: 'power2.in' }, '<')
      .to(paper, { opacity: 0, duration: 0.12 }, '>-0.12')
      .add(() => world.launch(targetX, targetY), '>-0.1')
  })
  stage.value = 'receipt'
  // After a while the corridor forms again, ready for the next one.
  setTimeout(() => world.set({ lock: 1 }), 4200)
}

async function submit() {
  if (!validate()) {
    await nextTick()
    sheet.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  const ok = await send({
    type: 'project',
    contact: { name: form.name, email: form.email, company: form.company || undefined },
    details: { services: form.needs, message: form.message || undefined },
    website: website.value || undefined,
  })
  if (!ok) {
    errors.value = Object.fromEntries(Object.entries(fields.value).map(([path, text]) => [path.split('.').pop() === 'services' ? 'needs' : path.split('.').pop()!, text]))
    return
  }
  remember(reference.value)
  emit('sent', reference.value)
  await foldAndFly()
  await nextTick()
  sheet.value?.querySelector<HTMLElement>('.receipt')?.focus()
}

function another() {
  reset()
  form.message = ''
  stage.value = 'form'
}

/* When the server cannot take it: the same words, by email or Telegram. */
const summary = computed(() => {
  const needs = form.needs.map(slug => choices.find(choice => choice.slug === slug)?.label ?? slug).join(', ')
  return [`Need: ${needs || '-'}`, form.message, `${form.name}${form.company ? `, ${form.company}` : ''}`, form.email].filter(Boolean).join('\n')
})
const mailHref = computed(() => `mailto:${site.contact.email}?subject=${encodeURIComponent('Project brief')}&body=${encodeURIComponent(summary.value)}`)
const telegramHref = computed(() => `${site.contact.telegram.url}?text=${encodeURIComponent(summary.value)}`)
const followUpMail = computed(() => `mailto:${site.contact.email}?subject=${encodeURIComponent(`Project brief ${reference.value}`)}`)
const followUpTelegram = computed(() => `${site.contact.telegram.url}?text=${encodeURIComponent(`Hi, about my brief ${reference.value}: `)}`)

// The folding code is fetched when the visitor starts filling in the sheet, not when they send it.
let warmed = false
function warm() {
  if (warmed) return
  warmed = true
  import('gsap')
}
</script>

<template>
  <div ref="sheet" class="brief" :data-stage="stage">
    <form v-if="stage !== 'receipt'" class="brief-sheet sheet" novalidate @submit.prevent="submit" @focusin="warm">
      <div class="brief-ink">
        <header class="brief-head">
          <p class="t-label">
            Brief
          </p>
          <p class="t-label text-ink-3">
            One sheet
          </p>
        </header>

        <fieldset class="brief-block">
          <legend class="field-label">
            What do you need?
          </legend>
          <div class="brief-chips" :aria-invalid="errors.needs ? 'true' : undefined" :tabindex="errors.needs ? -1 : undefined">
            <button
              v-for="choice in choices"
              :key="choice.slug"
              type="button"
              class="chip"
              :aria-pressed="form.needs.includes(choice.slug)"
              @click="toggle(choice.slug)"
            >
              {{ choice.label }}
            </button>
          </div>
          <p v-if="errors.needs" class="field-error" role="alert">
            {{ errors.needs }}
          </p>
        </fieldset>

        <div class="brief-block">
          <label class="field-label" for="brief-message">In a sentence or two <span class="brief-optional">(optional)</span></label>
          <textarea id="brief-message" v-model="form.message" class="field" rows="3" maxlength="4000" placeholder="What are you building, and where does it stand?" />
        </div>

        <div class="brief-row">
          <div>
            <label class="field-label" for="brief-name">Name</label>
            <input id="brief-name" v-model="form.name" class="field" type="text" autocomplete="name" maxlength="120" :aria-invalid="errors.name ? 'true' : undefined" :aria-describedby="errors.name ? 'brief-name-error' : undefined">
            <p v-if="errors.name" id="brief-name-error" class="field-error">
              {{ errors.name }}
            </p>
          </div>
          <div>
            <label class="field-label" for="brief-email">Work email</label>
            <input id="brief-email" v-model="form.email" class="field" type="email" autocomplete="email" inputmode="email" maxlength="200" :aria-invalid="errors.email ? 'true' : undefined" :aria-describedby="errors.email ? 'brief-email-error' : undefined">
            <p v-if="errors.email" id="brief-email-error" class="field-error">
              {{ errors.email }}
            </p>
          </div>
          <div>
            <label class="field-label" for="brief-company">Company <span class="brief-optional">(optional)</span></label>
            <input id="brief-company" v-model="form.company" class="field" type="text" autocomplete="organization" maxlength="160">
          </div>
        </div>

        <!-- A field people never see. Bots fill it in. -->
        <div class="brief-trap" aria-hidden="true">
          <label for="brief-website">Website</label>
          <input id="brief-website" v-model="website" type="text" tabindex="-1" autocomplete="off">
        </div>

        <div v-if="status === 'failed'" class="brief-failed" role="alert">
          <p>
            <strong>{{ unavailable ? 'We could not take your brief just now.' : serverMessage }}</strong>
            <template v-if="unavailable">
              Nothing is lost. Send the same words directly:
            </template>
          </p>
          <p v-if="unavailable" class="brief-direct">
            <a :href="mailHref" class="go">Email it <Icon name="ph:arrow-right" /></a>
            <a :href="telegramHref" class="go" target="_blank" rel="noopener">Telegram <Icon name="ph:arrow-up-right" /><span class="sr-only">(opens in a new tab)</span></a>
          </p>
        </div>

        <footer class="brief-foot">
          <button type="submit" class="btn btn-orange" data-testid="brief-send" :disabled="status === 'sending'">
            {{ status === 'sending' ? 'Sending' : 'Fold and send' }}
            <Icon name="ph:paper-plane-tilt" class="btn-arrow" />
          </button>
          <p class="t-small text-ink-2">
            {{ site.contact.reply }}
            <NuxtLink to="/privacy-policy" class="link">
              Privacy
            </NuxtLink>
          </p>
        </footer>
      </div>

      <!-- The same sheet as blank paper, in the pieces it folds along. Shown only while it folds. -->
      <div v-if="stage === 'folding'" class="fold" aria-hidden="true">
        <div class="fold-left">
          <i class="fold-body" />
          <i class="fold-flap" />
        </div>
        <div class="fold-right">
          <i class="fold-body" />
          <i class="fold-flap" />
        </div>
      </div>
    </form>

    <div v-else class="receipt sheet" role="status" tabindex="-1">
      <p class="t-label text-ink-3">
        Your brief is in the air
      </p>
      <p class="receipt-number" data-testid="brief-reference">
        {{ reference }}
      </p>
      <p class="t-body receipt-line">
        {{ site.contact.reply }} We write to <strong>{{ form.email }}</strong>.
      </p>
      <p class="receipt-next">
        <a :href="followUpTelegram" class="go" target="_blank" rel="noopener">Message us on Telegram <Icon name="ph:arrow-up-right" /><span class="sr-only">(opens in a new tab)</span></a>
        <a :href="followUpMail" class="go">Email us <Icon name="ph:arrow-right" /></a>
      </p>
      <button type="button" class="receipt-another" @click="another">
        Send another
      </button>
    </div>
  </div>
</template>

<style>
.brief {
  position: relative;
  width: min(100%, 42rem);
}

.brief-sheet {
  position: relative;
  padding: clamp(1.25rem, 0.8rem + 2vw, 2.25rem);
}

.brief-head {
  display: flex;
  justify-content: space-between;
  padding-bottom: 0.8rem;
  border-bottom: 1.5px solid var(--color-ink);
}

.brief-block {
  min-width: 0;
  margin: 1.4rem 0 0;
  padding: 0;
  border: 0;
}

.brief-block legend {
  padding: 0;
}

.brief-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.7rem;
  outline: none;
}

.brief-optional {
  text-transform: none;
  letter-spacing: 0;
}

.brief-row {
  display: grid;
  gap: 1.2rem 1.25rem;
  margin-top: 1.4rem;
}

@media (min-width: 40rem) {
  .brief-row {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.brief-trap {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.brief-failed {
  margin-top: 1.25rem;
  padding: 0.9rem 1rem;
  box-shadow: inset 3px 0 0 var(--color-bad);
  background: rgb(179 38 30 / 0.06);
  font-size: 0.9375rem;
}

.brief-direct {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  margin-top: 0.4rem;
}

.brief-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem 1.5rem;
  margin-top: 1.6rem;
}

.brief-foot p {
  flex: 1 1 14rem;
}

/* Folding. The ink leaves the paper first; what folds is the blank sheet. */
.brief-ink {
  transition: opacity 0.2s linear;
}

.brief[data-stage="folding"] .brief-ink {
  opacity: 0;
}

.brief[data-stage="folding"] .brief-sheet {
  background: none;
  box-shadow: none;
  perspective: 1400px;
}

.fold {
  --half: 50%;
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  will-change: transform;
}

.fold-left,
.fold-right {
  --shade: 0;
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50%;
  transform-style: preserve-3d;
}

.fold-left {
  left: 0;
}

.fold-right {
  right: 0;
  transform-origin: 0 50%;
}

.fold i {
  position: absolute;
  display: block;
  background: color-mix(in srgb, var(--color-sheet), #cfcdc4 calc(var(--shade) * 22%));
  box-shadow: inset 0 0 0 1px rgb(10 10 11 / 0.07);
}

/* Each half below its corner. */
.fold-body {
  inset: 0;
}

.fold-left .fold-body {
  clip-path: polygon(0 var(--half), 100% 0, 100% 100%, 0 100%);
}

.fold-right .fold-body {
  clip-path: polygon(0 0, 100% var(--half), 100% 100%, 0 100%);
}

/* The corner itself: a triangle that turns over along its long edge. */
.fold-flap {
  --turn: 0;
  top: 0;
  width: 100%;
  height: var(--half);
  background: color-mix(in srgb, var(--color-sheet), #c9c7be calc(var(--turn) * 20%)) !important;
}

.fold-left .fold-flap {
  left: 0;
  clip-path: polygon(0 0, 100% 0, 0 100%);
  transform: rotate3d(-1, 1, 0, calc(var(--turn) * 180deg));
}

.fold-right .fold-flap {
  right: 0;
  clip-path: polygon(0 0, 100% 0, 100% 100%);
  transform: rotate3d(1, 1, 0, calc(var(--turn) * -180deg));
}

/* What is left where the sheet was. */
.receipt {
  padding: clamp(1.25rem, 0.8rem + 2vw, 2.25rem);
  outline: none;
  animation: receipt-in 0.7s var(--ease-out) both;
}

@keyframes receipt-in {
  from {
    opacity: 0;
    transform: translate3d(0, 1rem, 0);
  }
}

.receipt-number {
  margin-top: 0.6rem;
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: clamp(2.2rem, 1.4rem + 4vw, 4rem);
  line-height: 1;
  letter-spacing: 0.02em;
}

.receipt-line {
  max-width: 34ch;
  margin-top: 1rem;
}

.receipt-next {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.6rem;
  margin-top: 1rem;
}

.receipt-another {
  min-height: 2.75rem;
  margin-top: 0.75rem;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-ink-3);
  font-size: 0.9375rem;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
</style>
