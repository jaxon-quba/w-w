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
  background: rgb(4 6 8 / 0.72);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.turnstile-modal {
  width: 100%;
  max-width: 420px;
  background: #fbf9f4;
  color: #0d1114;
  border-radius: 24px;
  padding: 32px 24px 24px;
  box-shadow: 0 50px 120px -30px rgb(0 0 0 / 0.7);
  text-align: center;
}

.turnstile-modal-title {
  font-size: 1.5rem;
  font-weight: 500;
  letter-spacing: -0.03em;
  color: #0d1114;
  margin-bottom: 8px;
}

.turnstile-modal-text {
  font-size: 0.95rem;
  color: #4d545c;
  margin-bottom: 20px;
}

.turnstile-modal-widget {
  display: flex;
  justify-content: center;
  min-height: 65px;
  margin-bottom: 20px;
}

.turnstile-modal-cancel {
  min-height: 44px;
  background: transparent;
  color: #0d1114;
  border: 1px solid rgb(13 17 20 / 0.3);
  border-radius: 999px;
  padding: 10px 22px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;
}

.turnstile-modal-cancel:hover {
  background: rgb(13 17 20 / 0.06);
  border-color: #0d1114;
}
</style>
