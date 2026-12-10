<script setup lang="ts">
import { workspaceNote as note } from '#content'

/**
 * Two real FlavorGPT screens behind one question: the chat composer a person
 * sees, and the model catalog an administrator sees. The question is a native
 * disclosure, so it opens and closes without scripts and swaps the picture.
 */
defineProps<{ eager?: boolean }>()
const sizes = '(min-width: 90rem) 580px, (min-width: 60rem) 42vw, (min-width: 42rem) 620px, 87vw'
</script>

<template>
  <figure class="workspace-figure">
    <div class="plate-heading"><span>FlavorGPT</span><span class="plate-side" aria-hidden="true" /></div>
    <div class="plate-mount">
      <div class="plate-screen" data-screen="workspace">
        <Pic name="flavorgpt/chat-detail" narrow-name="flavorgpt/chat-mobile" :alt="note.workspaceAlt" :sizes="sizes" :eager="eager" />
        <span class="selector-mark" aria-hidden="true" />
      </div>
      <div class="plate-screen admin-screen" data-screen="admin">
        <Pic name="flavorgpt/admin-models-detail" narrow-name="flavorgpt/admin-models-mobile" :alt="note.adminAlt" :sizes="sizes" />
      </div>
    </div>
    <figcaption>
      <details data-workspace-note>
        <summary>
          <span>{{ note.question }}</span>
          <span class="note-toggle" aria-hidden="true" />
        </summary>
        <p>{{ note.answer }}</p>
      </details>
    </figcaption>
  </figure>
</template>

<style scoped>
.workspace-figure {
  width: 100%;
  margin: 0;
}

.plate-heading {
  display: flex;
  justify-content: space-between;
  gap: 0.6rem;
  padding-bottom: 0.7rem;
  color: var(--muted);
  font: 560 0.78rem/1.4 var(--sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

/* Which side of the product the picture shows. */
.plate-side::before {
  content: "The person asking";
}

.workspace-figure:has(details[open]) .plate-side::before {
  content: "The administrator";
}

.plate-mount {
  padding: clamp(0.9rem, 2.4vw, 1.75rem);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--ground-deep);
}

.plate-screen {
  position: relative;
  overflow: hidden;
  aspect-ratio: 1.82;
  border-radius: 4px;
  background: #0c0c0c;
  box-shadow: 0 18px 30px -22px rgb(30 33 36 / 0.6);
}

.plate-screen :deep(img) {
  display: block;
  width: 100%;
  height: auto;
}

.admin-screen {
  display: none;
}

.workspace-figure:has(details[open]) [data-screen="workspace"] {
  display: none;
}

.workspace-figure:has(details[open]) [data-screen="admin"] {
  display: block;
}

/* The model selector the question is about. */
.selector-mark {
  position: absolute;
  top: 60.5%;
  left: 65%;
  width: 19.5%;
  height: 10.5%;
  border: 1.5px solid #f3e9e6;
  border-radius: 3px;
  box-shadow: 0 0 0 1px rgb(107 26 42 / 0.9);
  pointer-events: none;
}

figcaption {
  border-bottom: 1px solid var(--line);
}

summary {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  min-height: 3.6rem;
  padding: 0.8rem 0.1rem;
  color: var(--ink);
  font-size: clamp(0.98rem, 1.1vw, 1.1rem);
  font-weight: 520;
  line-height: 1.4;
  list-style: none;
  cursor: pointer;
}

summary::-webkit-details-marker {
  display: none;
}

summary:hover {
  color: var(--accent);
}

.note-toggle {
  position: relative;
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  margin-left: auto;
  border: 1px solid currentColor;
  border-radius: 50%;
}

.note-toggle::before,
.note-toggle::after {
  content: "";
  position: absolute;
  top: calc(50% - 0.75px);
  left: calc(50% - 0.35rem);
  width: 0.7rem;
  height: 1.5px;
  background: currentColor;
}

.note-toggle::after {
  transform: rotate(90deg);
}

details[open] .note-toggle::after {
  display: none;
}

details p {
  max-width: 54ch;
  margin: 0 0 1.15rem 0.1rem;
  color: var(--muted);
  font-size: 0.99rem;
  line-height: 1.6;
}

@media (max-width: 41.99rem) {
  .plate-screen {
    aspect-ratio: 832 / 570;
  }

  .selector-mark {
    top: 41.7%;
    left: 44.8%;
    width: 35.2%;
    height: 15.2%;
  }
}
</style>
