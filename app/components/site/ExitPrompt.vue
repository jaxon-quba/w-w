<script setup lang="ts">
/**
 * One polite prompt, once per visitor. When someone on a computer moves to
 * leave after spending a little time on the site, a small card asks whether
 * they would like a reply by email. It is never shown on phones, on the
 * payment, legal and brief pages, to anyone who already opened the brief, or
 * a second time.
 */
const SEEN_KEY = 'ybx:exit-prompt:v1'
const MIN_TIME_ON_SITE_MS = 20_000
const QUIET_PATHS = ['/start', '/contact-us', '/payment', '/pay', '/privacy-policy', '/terms-conditions', '/refund-policy']

const route = useRoute()
const { isOpen: briefOpen, open: openBrief } = useBrief()
const { isOpen: menuOpen } = useMobileNav()
const { isOpen: paletteOpen } = usePalette()
const { status, send, reference, message } = useInquiry()

const isOpen = ref(false)
const card = ref<HTMLElement | null>(null)
const email = ref('')
const website = ref('')
const emailError = ref('')

let arrivedAt = 0
let engaged = false

const hasSeen = () => {
  try {
    return localStorage.getItem(SEEN_KEY) !== null
  }
  catch {
    return true
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, String(Date.now()))
  }
  catch {
    // Without storage the prompt cannot be limited to once, so it is not shown at all (see hasSeen).
  }
}

function close() {
  isOpen.value = false
}

useOverlay(card, isOpen, { onClose: close })

watch(briefOpen, (open) => {
  // Someone who opened the brief does not need to be asked again.
  if (open) {
    engaged = true
    markSeen()
  }
})

watch(() => route.path, close)

function onMouseOut(event: MouseEvent) {
  if (event.relatedTarget || event.clientY > 0) return
  if (isOpen.value || engaged || briefOpen.value || menuOpen.value || paletteOpen.value) return
  if (Date.now() - arrivedAt < MIN_TIME_ON_SITE_MS) return
  if (QUIET_PATHS.some(path => route.path === path || route.path.startsWith(`${path}/`))) return
  if (hasSeen()) return
  markSeen()
  isOpen.value = true
}

async function submit() {
  emailError.value = ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
    emailError.value = 'Enter a valid email address.'
    return
  }
  await send({
    type: 'callback',
    contact: { email: email.value },
    details: { message: 'Asked for a reply by email from the exit prompt.' },
    website: website.value || undefined,
  })
}

function startBrief() {
  close()
  openBrief()
}

onMounted(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  arrivedAt = Date.now()
  document.documentElement.addEventListener('mouseout', onMouseOut)
})

onBeforeUnmount(() => {
  if (import.meta.client) document.documentElement.removeEventListener('mouseout', onMouseOut)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="exit-prompt">
      <div v-if="isOpen" class="exit-prompt" @mousedown.self="close()">
        <div ref="card" class="exit-prompt-card" data-theme="paper" role="dialog" aria-modal="true" aria-labelledby="exit-prompt-title" tabindex="-1">
          <button type="button" class="exit-prompt-close" aria-label="Close" @click="close()">
            <Icon name="ph:x" />
          </button>

          <template v-if="status !== 'sent'">
            <p class="t-label text-accent">
              Before you go
            </p>
            <h2 id="exit-prompt-title" class="t-h3 mt-3">
              Want a reply by <em>email</em> instead?
            </h2>
            <p class="mt-3 text-muted">
              Leave your address and a person will write to you within 24 hours on business days. Nothing else, no newsletter.
            </p>
            <form class="mt-6" novalidate @submit.prevent="submit">
              <label for="exit-email" class="sr-only">Email address</label>
              <div class="flex flex-wrap gap-2">
                <input
                  id="exit-email"
                  v-model="email"
                  class="field min-w-0 flex-1"
                  type="email"
                  autocomplete="email"
                  inputmode="email"
                  placeholder="you@company.com"
                  maxlength="200"
                  :aria-invalid="!!emailError"
                  aria-describedby="exit-email-error"
                >
                <button type="submit" class="btn btn-primary" :disabled="status === 'sending'">
                  {{ status === 'sending' ? 'Sending…' : 'Send' }}
                </button>
              </div>
              <div class="form-trap" aria-hidden="true">
                <label for="exit-website">Website</label>
                <input id="exit-website" v-model="website" type="text" tabindex="-1" autocomplete="off">
              </div>
              <p id="exit-email-error" class="mt-2 min-h-5 text-sm" role="alert" :class="{ 'form-error': emailError || status === 'failed' }">
                {{ emailError || (status === 'failed' ? message : '') }}
              </p>
            </form>
            <p class="mt-2 text-sm text-muted">
              Or tell us more now:
              <button type="button" class="underline underline-offset-4 hover:text-fg" @click="startBrief">
                start a four-step brief
              </button>.
            </p>
          </template>

          <div v-else role="status">
            <span class="sent-icon" aria-hidden="true"><Icon name="ph:check" /></span>
            <h2 id="exit-prompt-title" class="t-h3 mt-5">
              Thank you. We will write to you.
            </h2>
            <p class="mt-3 text-muted">
              Your reference is <strong class="text-fg">{{ reference }}</strong>.
            </p>
            <button type="button" class="btn btn-secondary mt-6" @click="close()">
              Close
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.exit-prompt {
  position: fixed;
  inset: 0;
  z-index: 65;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 5.5rem 1rem 1rem;
  background: rgb(4 6 8 / 0.35);
}

.exit-prompt-card {
  position: relative;
  width: min(100%, 30rem);
  padding: 2rem;
  border-radius: 1.5rem;
  border: 1px solid var(--rule);
  box-shadow: 0 40px 100px -20px rgb(0 0 0 / 0.55);
  outline: none;
}

.exit-prompt-close {
  position: absolute;
  top: 0.9rem;
  right: 0.9rem;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  border: 1px solid var(--rule-strong);
  transition: background-color 0.2s, color 0.2s;
}

.exit-prompt-close:hover {
  background: var(--fg);
  color: var(--bg);
}

.exit-prompt-enter-active,
.exit-prompt-leave-active {
  transition: opacity 0.25s var(--ease-out-quart);
}

.exit-prompt-enter-active .exit-prompt-card {
  transition: transform 0.5s var(--ease-out-expo);
}

.exit-prompt-enter-from,
.exit-prompt-leave-to {
  opacity: 0;
}

.exit-prompt-enter-from .exit-prompt-card {
  transform: translate3d(0, -1rem, 0);
}
</style>
