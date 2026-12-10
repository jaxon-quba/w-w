<script setup lang="ts">
import { images } from '#build/ybx-images.mjs'
import geometry from '#content/images/sayso/geometry.json'
import { findProduct, home } from '#content'

/**
 * The featured work on the home page: Sayso, seen from both sides at once.
 * The renter's phone at the signing step stands beside an enlarged detail of
 * the record staff open at the counter, placed so that the signature sits on
 * the same line in both. The story is told by the pictures and their captions;
 * the one control, "Trace the signature", only lights the connection.
 *
 * Where each signature sits is measured when the stills are taken
 * (content/images/sayso/geometry.json), so the alignment follows the pictures.
 * The control is a checkbox styled as a switch: it works without scripts.
 */
const work = home.work
const product = findProduct(work.product)!
const { marks } = geometry

const phone = marks['sayso/signing']
const close = marks['sayso/signing-close']
const record = marks['sayso/record-detail']

const ratio = (name: keyof typeof images) => images[name].w / images[name].h
const percent = (value: number) => `${(value * 100).toFixed(2)}%`
const box = (mark: { x: number, y: number, w: number, h: number }) => ({
  left: percent(mark.x),
  top: percent(mark.y),
  width: percent(mark.w),
  height: percent(mark.h),
})

const vars = {
  '--phone-ar': ratio('sayso/signing'),
  '--phone-base': phone.baseline,
  '--phone-mark-end': phone.signature.x + phone.signature.w,
  '--phone-corner': `${percent(phone.corner.x)} / ${percent(phone.corner.y)}`,
  '--close-base': close.baseline,
  '--record-ar': ratio('sayso/record-detail'),
  '--record-base': record.baseline,
  '--record-mark-start': record.signature.x,
  '--record-corner': `${percent(record.corner.x)} ${percent(record.corner.x)} 0 0 / ${percent(record.corner.y)} ${percent(record.corner.y)} 0 0`,
}

// Must equal the breakpoint in the styles below: under it, the two close crops are stacked.
const narrow = '(max-width: 59.99rem)'
</script>

<template>
  <section id="work" class="work" data-section="work" aria-labelledby="work-title">
    <div class="wrap">
      <p class="eyebrow work-label">{{ work.label }} · <b>{{ product.name }}</b></p>
      <div class="portrait" :style="vars">
        <h2 id="work-title" class="work-title">{{ work.title }}</h2>

        <div class="view view-phone">
          <div class="note">
            <p class="note-label"><span class="note-no" aria-hidden="true">1</span><span>{{ work.phone.label }}</span></p>
            <p class="note-text">{{ work.phone.text }}</p>
          </div>
          <div class="shot shot-phone">
            <Pic
              name="sayso/signing"
              narrow-name="sayso/signing-close"
              :narrow-media="narrow"
              :alt="work.phone.alt"
              sizes="(max-width: 59.99rem) min(calc(100vw - 2.5rem), 30rem), (max-width: 90rem) 19vw, 17rem"
            />
            <span class="mark mark-wide" :style="box(phone.signature)" aria-hidden="true" />
            <span class="mark mark-narrow" :style="box(close.signature)" aria-hidden="true" />
          </div>
        </div>

        <div class="trace">
          <label class="trace-switch">
            <input type="checkbox" role="switch" class="trace-input" aria-describedby="trace-note">
            <span class="trace-face">
              <span class="trace-dot" aria-hidden="true" />
              {{ work.trace.label }}
            </span>
          </label>
          <p id="trace-note" class="trace-note">{{ work.trace.note }}</p>
        </div>

        <div class="view view-record">
          <div class="shot shot-record">
            <Pic
              name="sayso/record-detail"
              :alt="work.record.alt"
              sizes="(max-width: 59.99rem) min(calc(100vw - 2.5rem), 30rem), (max-width: 90rem) 38vw, 34rem"
            />
            <span class="lead-in" aria-hidden="true" />
            <span class="mark" :style="box(record.signature)" aria-hidden="true" />
          </div>
          <div class="note">
            <p class="note-label"><span class="note-no" aria-hidden="true">2</span><span>{{ work.record.label }}</span></p>
            <p class="note-text">{{ work.record.text }}</p>
          </div>
        </div>

        <span class="datum" aria-hidden="true" />
        <span class="wire" aria-hidden="true" />

        <footer class="work-foot">
          <p class="credit">{{ work.credit }}</p>
          <p class="work-links">
            <NuxtLink :to="`/products/${product.slug}`" class="text-link">{{ work.more }} <Icon name="ph:arrow-right" /></NuxtLink>
            <a v-if="product.url" :href="product.url" class="text-link">{{ work.site }} <Icon name="ph:arrow-up-right" /></a>
          </p>
        </footer>
      </div>
    </div>
  </section>
</template>

<style scoped>
.work {
  padding-block: clamp(2.5rem, 4.5vw, 4rem) clamp(2.25rem, 4vw, 3.5rem);
  border-block: 1px solid var(--line);
  background: var(--ground-deep);
  overflow-x: clip;
}

.work .wrap {
  container-type: inline-size;
}

.portrait {
  --veil: rgb(228 225 217 / 0.62);
  position: relative;
  display: grid;
}

.work-label {
  margin-bottom: clamp(1.25rem, 2vw, 1.75rem);
}

.work-title {
  font: 460 clamp(1.7rem, 5.6vw, 2.2rem)/1.12 var(--sans);
  letter-spacing: -0.03em;
  text-wrap: pretty;
}

/* Pictures ---------------------------------------------------------------- */

.shot {
  position: relative;
  z-index: 1;
  overflow: hidden;
}

.shot :deep(picture),
.shot :deep(img) {
  display: block;
  width: 100%;
  height: auto;
}

.shot-phone {
  border-radius: var(--phone-corner);
  box-shadow: 0 2.2cqw 4cqw -2.2cqw rgb(30 33 36 / 0.42);
}

/* The record is a detail cut from a taller sheet: the sheet's own color carries on a little under the cut. */
.shot-record {
  padding-bottom: var(--record-pad, 1.25rem);
  border-radius: var(--record-corner);
  background: #f6f4ee;
  box-shadow: 0 0 0 1px rgb(30 33 36 / 0.1), 0 2.4cqw 4.5cqw -2.6cqw rgb(30 33 36 / 0.4);
}

/* The signature in each picture. At rest the box draws nothing. */
.mark {
  position: absolute;
  border-radius: 0.6cqw;
  outline: 2px solid transparent;
  outline-offset: -1px;
  box-shadow: 0 0 0 100vmax transparent;
  transition: outline-color 0.35s ease, box-shadow 0.35s ease;
  pointer-events: none;
}

.mark-narrow {
  display: none;
}

/* Captions ---------------------------------------------------------------- */

.note-label {
  display: flex;
  align-items: baseline;
  gap: 0.7rem;
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.note-no {
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}

.note-text {
  max-width: 34rem;
  margin-top: 0.5rem;
  color: var(--muted);
  font-size: 0.98rem;
  line-height: 1.55;
}

/* The control ------------------------------------------------------------- */

.trace-switch {
  position: relative;
  display: inline-flex;
}

.trace-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.trace-face {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  min-height: 2.75rem;
  padding: 0.5rem 1rem 0.5rem 0.85rem;
  border: 1px solid var(--ink);
  border-radius: 99px;
  background: var(--ground-deep);
  color: var(--ink);
  font: 520 0.95rem/1.2 var(--sans);
  white-space: nowrap;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.trace-dot {
  width: 0.6rem;
  height: 0.6rem;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  transition: background-color 0.2s ease;
}

.trace-input:hover + .trace-face {
  border-color: var(--accent);
  color: var(--accent);
}

.trace-input:focus-visible + .trace-face {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.trace-input:checked + .trace-face {
  border-color: var(--accent);
  background: var(--accent);
  color: #fff;
}

.trace-input:checked + .trace-face .trace-dot {
  background: currentColor;
}

.trace-note {
  max-width: 19rem;
  margin-top: 0.85rem;
  color: var(--accent);
  font-size: 0.95rem;
  line-height: 1.5;
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.35s ease 0.3s, visibility 0s linear 0.65s;
}

/* The line both signatures sit on, and its lit part. ----------------------- */

.datum,
.wire {
  pointer-events: none;
}

.wire {
  z-index: 3;
  background: var(--accent);
  transition: transform 0.7s cubic-bezier(0.6, 0, 0.3, 1);
}

.portrait:has(.trace-input:checked) .mark {
  outline-color: var(--accent);
  box-shadow: 0 0 0 100vmax var(--veil);
}

.portrait:has(.trace-input:checked) .shot-record .mark {
  transition-delay: 0.6s;
}

.portrait:has(.trace-input:checked) .trace-note {
  visibility: visible;
  opacity: 1;
  transition: opacity 0.35s ease 0.3s, visibility 0s;
}

/* Foot --------------------------------------------------------------------- */

.work-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 2.5rem;
  padding-top: 1.1rem;
  border-top: 1px solid var(--line);
}

.credit {
  max-width: 44rem;
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.5;
}

.work-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.75rem;
}

/*
 * Wide: one spread. The record starts above the phone by exactly the
 * difference between where each signature sits, so one line passes through
 * both. The heading takes the space that leaves above the phone, and the
 * record's caption the space under the record.
 */
@media (min-width: 60rem) {
  .portrait {
    /* One unit for the whole spread. It follows the width, and gives way on a short screen so both pictures stay in view together. */
    --u: min(1cqw, 1.44svh);
    --phone-w: calc(var(--u) * 21);
    --record-w: calc(var(--u) * 42);
    --record-pad: calc(var(--u) * 1.5);
    --phone-h: calc(var(--phone-w) / var(--phone-ar));
    --record-h: calc(var(--record-w) / var(--record-ar));
    --phone-line: calc(var(--phone-h) * var(--phone-base));
    --record-line: calc(var(--record-h) * var(--record-base));
    --rise: calc(var(--record-line) - var(--phone-line));
    --below: calc(var(--record-h) + var(--record-pad) - var(--rise));
    --aside-pad: clamp(1.75rem, 4.2cqw, 3.5rem);
    grid-template-columns: var(--phone-w) minmax(0, 1fr) var(--record-w);
    grid-template-rows:
      minmax(var(--rise), auto)
      var(--below)
      minmax(calc(var(--phone-h) - var(--below)), auto)
      auto;
  }

  .work-title {
    grid-column: 1 / 3;
    grid-row: 1;
    max-width: 21em;
    padding: 0 2.5rem calc(var(--u) * 2.4) 0;
    font-size: clamp(1.6rem, calc(var(--u) * 2.9), 2.45rem);
  }

  .view {
    display: contents;
  }

  .shot-phone {
    grid-column: 1;
    grid-row: 2 / 4;
    align-self: start;
  }

  .view-phone .note {
    grid-column: 2;
    grid-row: 2;
    align-self: start;
    max-width: 24.5rem;
    padding: 0 clamp(1rem, 2.2cqw, 1.5rem) 0 var(--aside-pad);
  }

  .shot-record {
    grid-column: 3;
    grid-row: 1 / 3;
    align-self: end;
  }

  .view-record .note {
    grid-column: 3;
    grid-row: 3;
    padding-top: 1.4rem;
  }

  .trace {
    position: relative;
    z-index: 4;
    grid-column: 2;
    grid-row: 2;
    align-self: start;
    margin-top: calc(var(--phone-line) - 1.375rem);
    padding-left: var(--aside-pad);
  }

  .datum,
  .wire {
    grid-column: 1 / -1;
    grid-row: 2;
    align-self: start;
  }

  .datum {
    position: relative;
    height: 1px;
    margin-top: var(--phone-line);
  }

  /* The line runs the full width of the band, behind both pictures. */
  .datum::before {
    content: "";
    position: absolute;
    top: 0;
    left: 50%;
    width: 100vw;
    height: 1px;
    background: var(--line);
    transform: translateX(-50%);
  }

  .wire {
    height: 2px;
    margin-top: calc(var(--phone-line) - 0.5px);
    margin-left: calc(var(--phone-w) * var(--phone-mark-end));
    margin-right: var(--record-w);
    transform: scaleX(0);
    transform-origin: 0 50%;
  }

  .portrait:has(.trace-input:checked) .wire {
    transform: scaleX(1);
  }

  /* Inside the record the line carries on under the veil, as far as the signature. */
  .lead-in {
    position: absolute;
    top: calc(var(--record-base) * var(--record-h) - 1px);
    left: 0;
    width: calc(var(--record-mark-start) * 100%);
    height: 2px;
    background: var(--accent);
    transform: scaleX(0);
    transform-origin: 0 50%;
    transition: transform 0.3s ease-out;
  }

  .portrait:has(.trace-input:checked) .lead-in {
    transform: scaleX(1);
    transition-delay: 0.55s;
  }

  .work-foot {
    grid-column: 1 / -1;
    grid-row: 4;
    margin-top: clamp(2.5rem, 4.5cqw, 4rem);
  }
}

/*
 * Narrow: two close crops, stacked, each with its caption. The line between
 * them is vertical and carries the same control.
 */
@media (max-width: 59.99rem) {
  .portrait,
  .work-label {
    max-width: 30rem;
  }

  /* On a tablet the column of crops sits in the middle of the band. */
  @media (min-width: 44rem) {
    .portrait,
    .work-label {
      margin-inline: auto;
    }
  }

  .work-title {
    margin-bottom: 2rem;
  }

  .view {
    display: grid;
    gap: 1rem;
  }

  .shot-phone {
    border-radius: 14px;
    box-shadow: 0 0 0 1px rgb(30 33 36 / 0.1), 0 24px 40px -28px rgb(30 33 36 / 0.45);
  }

  .shot-record {
    box-shadow: 0 0 0 1px rgb(30 33 36 / 0.1), 0 24px 40px -28px rgb(30 33 36 / 0.45);
  }

  .mark {
    border-radius: 8px;
  }

  .mark-wide {
    display: none;
  }

  .mark-narrow {
    display: block;
  }

  .trace {
    position: relative;
    display: grid;
    justify-items: center;
    padding-block: 1.75rem;
  }

  /* The vertical line, drawn behind the control from one crop to the next. */
  .trace::before,
  .trace::after {
    content: "";
    position: absolute;
    inset: 0 auto 0 50%;
    width: 1px;
    background: var(--line);
  }

  .trace::after {
    width: 2px;
    margin-left: -0.5px;
    background: var(--accent);
    transform: scaleY(0);
    transform-origin: 50% 0;
    transition: transform 0.6s cubic-bezier(0.6, 0, 0.3, 1);
  }

  .portrait:has(.trace-input:checked) .trace::after {
    transform: scaleY(1);
  }

  .trace-switch {
    z-index: 1;
  }

  .trace-note {
    position: relative;
    z-index: 1;
    display: none;
    max-width: none;
    padding: 0.35rem 0.75rem;
    background: var(--ground-deep);
    text-align: center;
  }

  .portrait:has(.trace-input:checked) .trace-note {
    display: block;
  }

  .datum,
  .wire,
  .lead-in {
    display: none;
  }

  .work-foot {
    margin-top: 2.25rem;
  }
}
</style>
