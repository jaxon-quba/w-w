<script setup lang="ts">
const {
  modalOpen,
  modalToken,
  isEnabled,
  completeChallenge,
  cancelChallenge
} = useTurnstileChallenge()

watch(modalToken, (token) => {
  if (token) {
    completeChallenge(token)
  }
})

watch(modalOpen, (open) => {
  if (!open) {
    modalToken.value = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modalOpen && isEnabled"
      class="turnstile-modal-overlay"
      @click.self="cancelChallenge"
    >
      <div
        class="turnstile-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="turnstile-modal-title"
      >
        <h3 id="turnstile-modal-title" class="turnstile-modal-title">
          Security check
        </h3>
        <p class="turnstile-modal-text">
          Please verify you're human to continue.
        </p>
        <div class="turnstile-modal-widget">
          <NuxtTurnstile v-model="modalToken" />
        </div>
        <button type="button" class="turnstile-modal-cancel" @click="cancelChallenge">
          Cancel
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.turnstile-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgb(30 33 36 / 0.6);
}

.turnstile-modal {
  width: 100%;
  max-width: 420px;
  padding: 32px 24px 24px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 40px 80px -30px rgb(30 33 36 / 0.55);
  text-align: center;
}

.turnstile-modal-title {
  margin-bottom: 8px;
  color: var(--ink);
  font-size: 1.5rem;
  font-weight: 480;
  letter-spacing: -0.026em;
}

.turnstile-modal-text {
  margin-bottom: 20px;
  color: var(--muted);
  font-size: 0.95rem;
}

.turnstile-modal-widget {
  display: flex;
  justify-content: center;
  min-height: 65px;
  margin-bottom: 20px;
}

.turnstile-modal-cancel {
  min-height: 44px;
  padding: 10px 22px;
  border: 1px solid var(--ink);
  border-radius: var(--radius);
  background: transparent;
  color: var(--ink);
  font-size: 0.95rem;
  font-weight: 520;
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease;
}

.turnstile-modal-cancel:hover {
  border-color: var(--accent);
  color: var(--accent);
}
</style>
