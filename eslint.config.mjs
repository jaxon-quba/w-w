// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  },
  {
    // The payment pages, the payment API and their helpers are kept exactly
    // as they were on the previous site (see AGENTS.md, "Payments"). They are
    // not held to the rules the rest of the code follows, so that a lint fix
    // can never become a change to how money is taken.
    files: [
      'app/pages/payment/**',
      'app/pages/pay.vue',
      'app/layouts/payment.vue',
      'app/components/TurnstileChallengeModal.vue',
      'app/composables/useTurnstileChallenge.ts',
      'app/composables/useTurnstileRequired.ts',
      'app/utils/payment-checkout-backdrop.ts',
      'server/api/payment/**',
      'server/utils/env.ts',
      'server/utils/razorpay.ts',
      'server/utils/turnstile.ts',
      'server/utils/zoho-payments.ts',
      'scripts/e2e-razorpay-local.mjs',
    ],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'no-self-assign': 'off',
      'no-empty': 'off',
      'no-useless-assignment': 'off',
      'import/first': 'off',
      'vue/attributes-order': 'off',
      'vue/html-self-closing': 'off',
    },
  },
  {
    ignores: ['.scratch/**', '.data/**', 'test-results/**', 'playwright-report/**'],
  },
)
