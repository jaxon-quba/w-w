<template>
  <div class="payment-layout">
    <header class="payment-top">
      <a href="/" class="payment-logo" aria-label="YBX Labs home">
        <LogoFull class="h-6 w-auto" />
      </a>
      <span class="payment-secure">
        <Icon name="ph:lock-key" /> Secure payment
      </span>
    </header>

    <slot />

    <footer class="payment-bottom">
      <a href="/refund-policy">Refund policy</a>
      <a href="/terms-conditions">Terms</a>
      <a href="/privacy-policy">Privacy</a>
      <a href="/contact-us">Help</a>
    </footer>
  </div>
</template>

<script setup lang="ts">
/**
 * The layout of the payment pages.
 *
 * The pages themselves (app/pages/payment/*) keep the markup and the logic
 * they had before the redesign, with one exception: the amount form opens in
 * US dollars. Their look is brought in line with the rest of the site from
 * here, by the style rules below, which override the pages' own colors and
 * shapes. Nothing in this file changes how a payment is made. The world is
 * not drawn behind these pages: nothing should stand between a visitor and a
 * payment.
 */
useHead({
  bodyAttrs: {
    class: 'payment-page',
  },
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})
</script>

<style>
.payment-layout {
  min-height: 100vh;
  min-height: 100dvh; /* Dynamic viewport height for mobile */
  position: relative;
  overflow-x: hidden;
}

.payment-page {
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  /* Ensure smooth scrolling on mobile */
  -webkit-overflow-scrolling: touch;
  /* Prevent bounce effect on iOS */
  overscroll-behavior: none;
  background: var(--color-paper);
}

/* The bar above and the links below the payment sheet ------------------------ */

.payment-top,
.payment-bottom {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  padding: 0 var(--gutter);
  color: var(--color-ink);
}

.payment-top {
  top: 0;
  height: var(--header-h);
  justify-content: space-between;
}

.payment-logo {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
}

.payment-secure {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--color-ink-3);
}

.payment-secure svg {
  color: var(--color-ink);
  font-size: 0.95rem;
}

.payment-bottom {
  bottom: 0;
  min-height: 3.75rem;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  font-size: 0.875rem;
}

.payment-bottom a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  color: var(--color-ink-2);
  transition: color 0.2s;
}

.payment-bottom a:hover {
  color: var(--color-ink);
  text-decoration: underline;
  text-decoration-color: var(--color-orange);
  text-underline-offset: 0.25em;
}

/* The payment pages, restyled ------------------------------------------------
   Every rule starts with `body.payment-page` so that it outranks the pages'
   own scoped styles without changing them. The look is the rest of the
   site's: a white sheet on the studio floor, ink, and one orange button. */

body.payment-page .payment-background {
  background-color: var(--color-paper);
  /* In the flow, so the layout is as tall as the sheet and the links below it stay below it. */
  position: relative;
}

body.payment-page .payment-overlay {
  background: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  padding-top: 5.5rem;
  padding-bottom: 4.75rem;
}

body.payment-page :is(.payment-form, .gateway-form, .thank-you-content) {
  background: var(--color-sheet);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 0;
  border-radius: 0;
  box-shadow:
    0 0 0 1px rgb(10 10 11 / 0.06),
    3px 10px 28px rgb(38 42 58 / 0.13),
    1px 2px 3px rgb(38 42 58 / 0.1);
  color: var(--color-ink);
}

body.payment-page :is(.form-title, .payment-title, .thank-you-title) {
  background: none;
  -webkit-text-fill-color: currentColor;
  color: var(--color-ink);
  font-family: var(--font-sans);
  font-size: clamp(1.9rem, 1.5rem + 1.6vw, 2.6rem);
  font-weight: 640;
  font-stretch: 72%;
  letter-spacing: -0.01em;
  line-height: 1;
}

body.payment-page :is(.form-subtitle, .summary-description, .payment-description, .preview-description, .gateway-description, .currency-name, .no-results) {
  color: var(--color-ink-2);
  opacity: 1;
  font-weight: 430;
}

body.payment-page :is(.input-label, .preview-header h3) {
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  font-weight: 400;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--color-ink-3);
}

/* Fields */
body.payment-page :is(.amount-input, .currency-select-display, .currency-search-input) {
  background: var(--color-sheet);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 1.5px solid var(--color-ink);
  border-radius: 0;
  color: var(--color-ink);
  font-weight: 560;
  transform: none;
}

body.payment-page .amount-input-container:focus-within .amount-input,
body.payment-page :is(.currency-select-display:hover, .currency-search-input:focus) {
  border-color: var(--color-ink);
  box-shadow: 0 0 0 3px var(--color-orange);
  transform: none;
}

body.payment-page .amount-input-container.error .amount-input {
  border-color: var(--color-bad);
}

body.payment-page :is(.amount-input.error, .error-text) {
  color: var(--color-bad);
}

body.payment-page .currency-symbol {
  background: var(--color-ink);
  border: 1.5px solid var(--color-ink);
  border-radius: 0;
  color: var(--color-paper);
  font-weight: 650;
}

body.payment-page .currency-display-text {
  color: var(--color-ink);
}

body.payment-page :is(.select-icon, .search-icon) {
  color: var(--color-ink-2);
}

body.payment-page .currency-dropdown {
  background: var(--color-sheet);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 1.5px solid var(--color-ink);
  border-radius: 0;
  box-shadow: 4px 14px 34px rgb(38 42 58 / 0.2);
}

body.payment-page .currency-search {
  border-bottom-color: var(--color-rule);
}

body.payment-page .currency-option {
  background: transparent;
  border-radius: 0;
  transform: none;
}

body.payment-page .currency-option:hover {
  background: var(--color-paper);
  border-color: transparent;
  transform: none;
}

body.payment-page .currency-option.selected {
  background: var(--color-paper);
  border-color: var(--color-ink);
}

body.payment-page .currency-option.selected .currency-symbol {
  background: var(--color-orange);
  border-color: var(--color-orange);
  color: var(--color-ink);
}

body.payment-page .currency-code,
body.payment-page .gateway-name {
  color: var(--color-ink);
  font-weight: 650;
}

body.payment-page .currency-option.selected :is(.currency-code, .currency-name) {
  color: var(--color-ink);
  font-weight: 650;
}

/* The amount, wherever it is shown */
body.payment-page :is(.payment-preview, .payment-summary, .payment-success-details) {
  background: var(--color-paper);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 0;
  border-top: 1.5px solid var(--color-ink);
  border-radius: 0;
  box-shadow: none;
}

body.payment-page :is(.preview-amount, .summary-amount, .amount-text) {
  background: none;
  -webkit-text-fill-color: currentColor;
  color: var(--color-ink);
  font-weight: 700;
  font-stretch: 80%;
  letter-spacing: -0.01em;
}

/* Buttons */
body.payment-page :is(.proceed-button, .pay-button, .home-button) {
  background: var(--color-orange);
  color: var(--color-ink);
  border-radius: 0;
  box-shadow: none;
  font-size: 1rem;
  font-weight: 650;
  letter-spacing: -0.005em;
  text-transform: none;
}

body.payment-page .proceed-button::before {
  display: none;
}

body.payment-page :is(.proceed-button, .pay-button):hover:not(:disabled),
body.payment-page .home-button:hover {
  background: var(--color-ink);
  color: var(--color-paper);
  box-shadow: none;
  transform: none;
}

body.payment-page :is(.proceed-button, .pay-button):disabled {
  background: var(--color-rule-strong);
  color: var(--color-ink-2);
}

body.payment-page :is(.cancel-button, .back-button) {
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 1.5px solid var(--color-ink);
  border-radius: 0;
  color: var(--color-ink);
  font-weight: 600;
  letter-spacing: 0;
}

body.payment-page :is(.cancel-button, .back-button):hover {
  background: var(--color-ink);
  border-color: var(--color-ink);
  color: var(--color-paper);
  box-shadow: none;
  transform: none;
}

/* Invoices are paid for the amount on the invoice, so the shortcut amounts are not offered. */
body.payment-page .quick-amounts {
  display: none;
}

/* Gateways */
body.payment-page .gateway-option {
  background: var(--color-sheet);
  border: 1.5px solid var(--color-rule-strong);
  border-radius: 0;
}

body.payment-page .gateway-option:hover {
  border-color: var(--color-ink);
  box-shadow: none;
}

body.payment-page .gateway-option.selected {
  background: var(--color-paper);
  border-color: var(--color-ink);
  box-shadow: inset 4px 0 0 var(--color-orange);
}

body.payment-page .feature-tag {
  background: var(--color-paper);
  border-radius: 0;
  color: var(--color-ink-2);
  padding: 0.25rem 0.6rem;
}

body.payment-page .gateway-option.selected .feature-tag {
  background: var(--color-ink);
  color: var(--color-paper);
}

/* Notices */
body.payment-page .security-notice {
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 0;
  color: var(--color-ink-2);
  font-weight: 500;
}

body.payment-page :is(.security-icon, .secure-text) {
  color: var(--color-ink);
}

body.payment-page .error-message {
  background: rgb(179 38 30 / 0.06);
  border: 0;
  box-shadow: inset 3px 0 0 var(--color-bad);
  border-radius: 0;
  color: var(--color-bad);
}

body.payment-page .payment-success-details h3,
body.payment-page .detail-value {
  color: var(--color-ink);
}

body.payment-page .detail-label {
  color: var(--color-ink-2);
}

body.payment-page .detail-row {
  border-bottom-color: var(--color-rule);
}

@media (max-width: 640px) {
  body.payment-page .payment-overlay {
    padding-top: 5rem;
    padding-bottom: 4.75rem;
  }
}
</style>
