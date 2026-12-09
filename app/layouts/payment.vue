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
 * The pages themselves (app/pages/payment/*) are kept exactly as they were:
 * their markup and their logic are untouched. Their look is brought in line
 * with the rest of the site from here, by the style rules below, which
 * override the pages' own colours and shapes. Nothing in this file changes
 * how a payment is made.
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
  background: #07090b;
}

/* The bar above and the links below the payment card ------------------------ */

.payment-top,
.payment-bottom {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  padding: 0 clamp(1.25rem, 4vw, 3rem);
  color: #f4f1ea;
}

.payment-top {
  top: 0;
  height: 4.5rem;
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
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #a4abb3;
}

.payment-secure svg {
  color: #2dd4bf;
  font-size: 0.95rem;
}

.payment-bottom {
  bottom: 0;
  min-height: 3.75rem;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  font-size: 0.82rem;
}

.payment-bottom a {
  display: inline-flex;
  align-items: center;
  min-height: 2.25rem;
  color: #a4abb3;
  transition: color 0.2s;
}

.payment-bottom a:hover {
  color: #f4f1ea;
}

/* The payment pages, restyled ------------------------------------------------
   Every rule starts with `body.payment-page` so that it outranks the pages'
   own scoped styles without changing them. */

body.payment-page .payment-background {
  background-color: #07090b;
  /* In the flow, so the layout is as tall as the card and the links below it stay below it. */
  position: relative;
}

body.payment-page .payment-overlay {
  background: rgb(7 9 11 / 0.35);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  padding-top: 5.5rem;
  padding-bottom: 4.75rem;
}

body.payment-page :is(.payment-form, .gateway-form, .thank-you-content) {
  background: #fbf9f4;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 1px solid rgb(255 255 255 / 0.08);
  border-radius: 1.5rem;
  box-shadow: 0 50px 120px -30px rgb(0 0 0 / 0.75);
  color: #0d1114;
}

body.payment-page :is(.form-title, .payment-title, .thank-you-title) {
  background: none;
  -webkit-text-fill-color: currentColor;
  color: #0d1114;
  font-size: clamp(1.6rem, 1.3rem + 1.4vw, 2.1rem);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.05;
}

body.payment-page :is(.form-subtitle, .summary-description, .payment-description, .preview-description, .gateway-description, .currency-name, .no-results) {
  color: #4d545c;
  opacity: 1;
  font-weight: 400;
}

body.payment-page :is(.input-label, .quick-amounts-label, .preview-header h3) {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.6875rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #4d545c;
}

/* Fields */
body.payment-page :is(.amount-input, .currency-select-display, .currency-search-input) {
  background: #ffffff;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 1px solid rgb(13 17 20 / 0.34);
  border-radius: 0.8rem;
  color: #0d1114;
  font-weight: 500;
  transform: none;
}

body.payment-page .amount-input-container:focus-within .amount-input,
body.payment-page :is(.currency-select-display:hover, .currency-search-input:focus) {
  border-color: #0f766e;
  box-shadow: 0 0 0 3px rgb(15 118 110 / 0.18);
  transform: none;
}

body.payment-page .amount-input-container.error .amount-input {
  border-color: #b42318;
}

body.payment-page :is(.amount-input.error, .error-text) {
  color: #b42318;
}

body.payment-page .currency-symbol {
  background: #ece8de;
  border: 1px solid rgb(13 17 20 / 0.13);
  border-radius: 0.8rem;
  color: #0d1114;
  font-weight: 600;
}

body.payment-page .currency-display-text {
  color: #0d1114;
}

body.payment-page :is(.select-icon, .search-icon) {
  color: #4d545c;
}

body.payment-page .currency-dropdown {
  background: #fbf9f4;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 1px solid rgb(13 17 20 / 0.2);
  border-radius: 1rem;
  box-shadow: 0 30px 60px -20px rgb(13 17 20 / 0.35);
}

body.payment-page .currency-search {
  border-bottom-color: rgb(13 17 20 / 0.13);
}

body.payment-page .currency-option {
  background: transparent;
  border-radius: 0.7rem;
  transform: none;
}

body.payment-page .currency-option:hover {
  background: rgb(13 17 20 / 0.05);
  border-color: transparent;
  transform: none;
}

body.payment-page .currency-option.selected {
  background: rgb(15 118 110 / 0.1);
  border-color: #0f766e;
}

body.payment-page .currency-option.selected .currency-symbol {
  background: #0f766e;
  border-color: #0f766e;
  color: #ffffff;
}

body.payment-page .currency-code,
body.payment-page .gateway-name {
  color: #0d1114;
  font-weight: 600;
}

body.payment-page .currency-option.selected :is(.currency-code, .currency-name) {
  color: #0f766e;
  font-weight: 600;
}

/* The amount, wherever it is shown */
body.payment-page :is(.payment-preview, .payment-summary, .payment-success-details) {
  background: #f1ede4;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 1px solid rgb(13 17 20 / 0.12);
  border-radius: 1rem;
  box-shadow: none;
}

body.payment-page :is(.preview-amount, .summary-amount, .amount-text) {
  background: none;
  -webkit-text-fill-color: currentColor;
  color: #0d1114;
  font-weight: 500;
  letter-spacing: -0.04em;
}

/* Buttons */
body.payment-page :is(.proceed-button, .pay-button, .home-button) {
  background: #0d1114;
  color: #f5f2eb;
  border-radius: 999px;
  box-shadow: none;
  font-size: 1rem;
  font-weight: 550;
  letter-spacing: -0.01em;
  text-transform: none;
}

body.payment-page .proceed-button::before {
  display: none;
}

body.payment-page :is(.proceed-button, .pay-button):hover:not(:disabled),
body.payment-page .home-button:hover {
  background: #0f766e;
  box-shadow: none;
  transform: none;
}

body.payment-page :is(.cancel-button, .back-button) {
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 1px solid rgb(13 17 20 / 0.3);
  border-radius: 999px;
  color: #0d1114;
  font-weight: 500;
  letter-spacing: 0;
}

body.payment-page :is(.cancel-button, .back-button):hover {
  background: rgb(13 17 20 / 0.06);
  border-color: #0d1114;
  color: #0d1114;
  box-shadow: none;
  transform: none;
}

body.payment-page .quick-amounts {
  border-top: 1px solid rgb(13 17 20 / 0.13);
}

body.payment-page .quick-amount-btn {
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 1px solid rgb(13 17 20 / 0.22);
  border-radius: 999px;
  box-shadow: none;
  color: #0d1114;
  font-weight: 500;
}

body.payment-page .quick-amount-btn:hover {
  border-color: #0d1114;
  color: #0d1114;
  box-shadow: none;
  transform: none;
}

body.payment-page .quick-amount-btn.active {
  background: #0d1114;
  border-color: #0d1114;
  color: #f5f2eb;
  box-shadow: none;
  transform: none;
}

/* Gateways */
body.payment-page .gateway-option {
  background: #ffffff;
  border: 1px solid rgb(13 17 20 / 0.16);
  border-radius: 1rem;
}

body.payment-page .gateway-option:hover {
  border-color: #0d1114;
  box-shadow: none;
}

body.payment-page .gateway-option.selected {
  background: #f2f8f6;
  border-color: #0f766e;
  box-shadow: 0 0 0 3px rgb(15 118 110 / 0.16);
}

body.payment-page .feature-tag {
  background: #ece8de;
  border-radius: 999px;
  color: #4d545c;
  padding: 0.25rem 0.6rem;
}

body.payment-page .gateway-option.selected .feature-tag {
  background: rgb(15 118 110 / 0.12);
  color: #0f766e;
}

/* Notices */
body.payment-page .security-notice {
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  border: 0;
  color: #4d545c;
  font-weight: 500;
}

body.payment-page :is(.security-icon, .secure-text) {
  color: #0f766e;
}

body.payment-page .error-message {
  background: #fdecea;
  border: 1px solid rgb(180 35 24 / 0.3);
  border-radius: 0.8rem;
  color: #b42318;
}

body.payment-page .payment-success-details h3,
body.payment-page .detail-value {
  color: #0d1114;
}

body.payment-page .detail-label {
  color: #4d545c;
}

body.payment-page .detail-row {
  border-bottom-color: rgb(13 17 20 / 0.12);
}

@media (max-width: 640px) {
  body.payment-page .payment-overlay {
    padding-top: 5rem;
    padding-bottom: 4.75rem;
  }
}
</style>
