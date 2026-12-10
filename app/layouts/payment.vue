<script setup lang="ts">
useHead({
  bodyAttrs: { class: 'payment-page' },
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})

// These pages are drawn in the browser only, and the head above reaches the body a moment
// after they are. Without the class the pay button shows in its older blue and then fades
// to the site's color, so the class goes on before the first paint.
if (import.meta.client) document.body.classList.add('payment-page')
</script>

<template>
  <div class="payment-layout">
    <header class="payment-top">
      <div class="payment-bar wrap">
        <a href="/" class="payment-logo" aria-label="YBX Labs home"><LogoFull /></a>
        <span class="payment-secure"><Icon name="ph:lock-key" /> Client payments</span>
      </div>
    </header>
    <main class="payment-main">
      <slot />
    </main>
    <footer class="payment-bottom">
      <nav class="wrap" aria-label="Payment information">
        <a href="/refund-policy">Refund policy</a>
        <a href="/terms-conditions">Terms</a>
        <a href="/privacy-policy">Privacy</a>
        <a href="/contact-us">Payment help</a>
      </nav>
    </footer>
  </div>
</template>

<style>
/* Keep the existing payment pages and checkout providers independent of the site layout. */
body.payment-page {
  margin: 0;
  background: var(--ground);
  color: var(--ink);
}
body.payment-page .payment-layout {
  --pay-tint: var(--ground);
  --pay-input-line: var(--field-line);
  --pay-error: var(--danger);
  display: grid;
  grid-template-rows: auto 1fr auto;
  grid-template-columns: minmax(0, 1fr);
  min-height: 100dvh;
  font-family: var(--sans);
}
body.payment-page .payment-top,
body.payment-page .payment-bottom {
  background: var(--ground);
}
body.payment-page .payment-top { border-bottom: 1px solid var(--line); }
body.payment-page .payment-bottom { border-top: 1px solid var(--line); }
body.payment-page .payment-bar,
body.payment-page .payment-bottom nav {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  padding-block: 0.7rem;
}
body.payment-page .payment-bar { justify-content: space-between; }
body.payment-page .payment-logo,
body.payment-page .payment-secure,
body.payment-page .payment-bottom a {
  display: inline-flex;
  gap: 0.45rem;
  align-items: center;
  min-height: 2.75rem;
}
body.payment-page .payment-logo svg { width: auto; height: 1.55rem; }
body.payment-page .payment-secure { color: var(--muted); font-size: 0.9rem; }
body.payment-page .payment-bottom nav { justify-content: center; }
body.payment-page .payment-bottom a {
  color: var(--accent);
  font-size: 0.925rem;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

/* The asset set by each payment page stays visible between the header and footer. */
body.payment-page :is(.payment-main, .payment-setup-container, .gateway-selection-container, .payment-container, .payment-background) {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-height: 0;
  min-width: 0;
}
body.payment-page :is(.payment-setup-container, .gateway-selection-container, .payment-container) {
  overflow: visible;
  -webkit-user-select: text;
  user-select: text;
}
body.payment-page .payment-background {
  position: relative;
  background-color: var(--ground);
}
body.payment-page .payment-overlay {
  min-height: 0;
  min-width: 0;
  align-items: center;
  overflow: visible;
  padding: clamp(1.5rem, 5vw, 4.5rem) 1rem;
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
body.payment-page :is(.payment-form-container, .gateway-form-container, .thank-you-container) {
  width: 100%;
  min-width: 0;
  max-width: 36rem;
}
body.payment-page :is(.payment-form, .gateway-form, .thank-you-content) {
  padding: clamp(1.25rem, 4vw, 2.75rem);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 0.55rem 2rem rgb(28 43 57 / 6%);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  text-align: start;
}
body.payment-page .form-header { margin-bottom: 1.65rem; text-align: start; }
body.payment-page :is(.form-title, .payment-title, .thank-you-title) {
  background: none;
  color: var(--ink);
  -webkit-text-fill-color: currentColor;
  font: 460 clamp(1.9rem, 3.6vw, 2.8rem)/1.08 var(--sans);
  letter-spacing: -0.034em;
}
body.payment-page :is(.form-subtitle, .summary-description, .payment-description, .preview-description, .gateway-description, .currency-name, .no-results) {
  color: var(--muted);
  font-weight: 400;
  opacity: 1;
}
body.payment-page :is(.input-label, .preview-header h3) {
  color: var(--ink);
  font-size: 0.925rem;
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
}
body.payment-page :is(.amount-input, .currency-select-display, .currency-search-input) {
  min-width: 0;
  border: 1px solid var(--pay-input-line);
  border-radius: 0.25rem;
  background: var(--surface);
  color: var(--ink);
  font-size: 1rem;
  font-weight: 500;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  transform: none;
}
body.payment-page .amount-input { width: 100%; }
body.payment-page .currency-select-display { gap: 0.5rem; padding: 0.85rem 1rem; }
body.payment-page .currency-select-display:hover { border-color: var(--accent); transform: none; }
body.payment-page .amount-input-container:focus-within .amount-input,
body.payment-page .currency-search-input:focus {
  border-color: var(--accent);
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  transform: none;
}
body.payment-page .amount-input-container.error .amount-input { border-color: var(--pay-error); }
body.payment-page :is(.amount-input.error, .error-text) { color: var(--pay-error); }
body.payment-page :is(.amount-input, .currency-search-input)::placeholder { color: var(--muted); opacity: 1; }
body.payment-page .currency-symbol {
  border: 1px solid var(--line);
  border-radius: 0.25rem;
  background: var(--pay-tint);
  color: var(--ink);
}
body.payment-page :is(.currency-display-text, .currency-code) { color: var(--ink); }
body.payment-page :is(.select-icon, .search-icon) { color: var(--muted); }
body.payment-page .currency-dropdown {
  border: 1px solid var(--pay-input-line);
  border-radius: 0.3rem;
  background: var(--surface);
  box-shadow: 0 0.4rem 1.2rem rgb(28 43 57 / 12%);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
body.payment-page .currency-search { border-bottom-color: var(--line); }
body.payment-page .currency-option {
  background: transparent;
  border-radius: 0.2rem;
}
body.payment-page .currency-option:hover,
body.payment-page .currency-option.selected {
  background: var(--pay-tint);
  border-color: var(--accent);
  transform: none;
}
body.payment-page .currency-option.selected .currency-symbol { background: var(--accent); color: white; border-color: var(--accent); }
body.payment-page .currency-option.selected :is(.currency-code, .currency-name) { color: var(--accent); opacity: 1; }
/* The invoice determines the amount; the amount and currency controls remain available. */
body.payment-page .quick-amounts { display: none; }

body.payment-page :is(.payment-preview, .payment-summary, .amount-display, .payment-success-details) {
  padding: 1.15rem;
  border: 0;
  border-left: 2px solid var(--ink);
  border-radius: 0;
  background: var(--pay-tint);
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  text-align: start;
}
body.payment-page :is(.preview-amount, .summary-amount, .amount-text) {
  background: none;
  color: var(--ink);
  -webkit-text-fill-color: currentColor;
  font: 460 clamp(1.9rem, 3.6vw, 2.8rem)/1.12 var(--sans);
  letter-spacing: -0.034em;
  font-variant-numeric: lining-nums tabular-nums;
  overflow-wrap: anywhere;
}
body.payment-page :is(.proceed-button, .pay-button, .home-button, .cancel-button, .back-button) {
  min-height: 2.85rem;
  padding: 0.8rem 1.1rem;
  border: 1px solid var(--accent);
  border-radius: 0.25rem;
  box-shadow: none;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: normal;
  text-transform: none;
}
body.payment-page :is(.proceed-button, .pay-button, .home-button) { background: var(--accent); color: white; }
body.payment-page .proceed-button::before { display: none; }
body.payment-page :is(.proceed-button, .pay-button, .home-button):hover:not(:disabled) {
  background: var(--accent-deep);
  border-color: var(--accent-deep);
  box-shadow: none;
  transform: none;
}
body.payment-page :is(.proceed-button, .pay-button):disabled {
  background: var(--line);
  color: var(--muted);
  border-color: var(--line);
  opacity: 1;
}
body.payment-page :is(.cancel-button, .back-button) { background: var(--surface); color: var(--accent); }
body.payment-page :is(.cancel-button, .back-button):hover {
  border-color: var(--accent);
  background: var(--pay-tint);
  color: var(--accent);
  box-shadow: none;
  transform: none;
}

body.payment-page .gateway-option {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 0.8rem;
  padding: 1rem;
  border: 1px solid var(--pay-input-line);
  border-radius: 0.3rem;
  background: var(--surface);
}
body.payment-page .gateway-option:hover,
body.payment-page .gateway-option:focus-within,
body.payment-page .gateway-option.selected {
  border-color: var(--accent);
  box-shadow: none;
}
body.payment-page .gateway-option.selected { background: var(--pay-tint); }
body.payment-page .gateway-radio {
  display: block;
  width: 1.1rem;
  height: 1.1rem;
  margin-top: 0.3rem;
  accent-color: var(--accent);
}
body.payment-page .gateway-content { flex-direction: row; align-items: start; gap: 0.65rem; text-align: start; }
body.payment-page .gateway-info { min-width: 0; text-align: start; }
body.payment-page .gateway-icon { font-size: 1.5rem; }
body.payment-page .gateway-name { color: var(--ink); }
body.payment-page .feature-tag,
body.payment-page .gateway-option.selected .feature-tag {
  border: 1px solid var(--line);
  border-radius: 0.2rem;
  background: var(--surface);
  color: var(--muted);
}
body.payment-page .security-notice {
  border: 0;
  background: none;
  color: var(--muted);
  font-weight: 400;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
body.payment-page :is(.security-icon, .secure-text) { color: var(--ink); }
body.payment-page .error-message {
  border-left: 2px solid var(--pay-error);
  border-radius: 0;
  background: var(--danger-wash);
  color: var(--pay-error);
}
body.payment-page .success-icon { font-size: 2rem; }
body.payment-page :is(.payment-success-details h3, .detail-value) { color: var(--ink); }
body.payment-page .detail-label { color: var(--muted); }
body.payment-page .detail-row { border-bottom-color: var(--line); gap: 1rem; }
@media (max-width: 40rem) {
  body.payment-page .currency-display-text { min-width: 0; white-space: normal; overflow-wrap: anywhere; }
  body.payment-page .currency-dropdown { position: relative; top: auto; }
}
</style>
