<script setup lang="ts">
import { workspaceNote as note } from '#content'

defineProps<{ eager?: boolean }>()
const sizes = '(min-width: 90rem) 660px, (min-width: 60rem) 42vw, (min-width: 42rem) 620px, 87vw'
</script>

<template>
  <figure class="workspace-figure">
    <div class="plate-heading"><span>Interface study</span><span>FlavorGPT · Fig. 01</span></div>
    <div class="plate-mount">
      <div class="plate-screen" data-screen="workspace">
        <Pic name="flavorgpt/chat-detail" narrow-name="flavorgpt/chat-mobile" :alt="note.workspaceAlt" :sizes="sizes" :eager="eager" />
        <span class="selector-mark" aria-hidden="true" />
      </div>
      <div class="plate-screen admin-screen" data-screen="admin">
        <Pic name="flavorgpt/admin-models-detail" narrow-name="flavorgpt/admin-models-mobile" :alt="note.adminAlt" :sizes="sizes" />
      </div>
      <span class="plate-register reg-tl" aria-hidden="true">+</span>
      <span class="plate-register reg-br" aria-hidden="true">+</span>
    </div>
    <figcaption>
      <details data-workspace-note>
        <summary>
          <span class="note-index" aria-hidden="true" />
          <span>{{ note.question }}</span>
          <span class="note-toggle" aria-hidden="true" />
        </summary>
        <p>{{ note.answer }}</p>
      </details>
    </figcaption>
  </figure>
</template>

<style scoped>
.workspace-figure { margin: 0; width: 100%; }
.plate-heading { display: flex; justify-content: space-between; gap: .6rem; padding: 0 0 .65rem; border-bottom: 1px solid var(--ink); color: var(--ink); font-size: .73rem; font-weight: 560; }
.plate-heading span:first-child { text-transform: uppercase; letter-spacing: .12em; }
.plate-heading span:last-child { color: var(--muted); }
.plate-mount { position: relative; padding: clamp(1.05rem, 3.2vw, 2.9rem) clamp(.9rem, 2.7vw, 2.5rem); background-color: #e4e9e9; background-image: linear-gradient(90deg, #193e800c 1px, transparent 1px), linear-gradient(#193e800c 1px, transparent 1px); background-size: 15px 15px; }
.plate-screen { position: relative; overflow: hidden; aspect-ratio: 1.82; background: #0c0c0c; border-radius: 4px; box-shadow: 0 9px 16px -12px #18283a99; }
.plate-screen :deep(img) { display: block; width: 100%; height: auto; }
.admin-screen { display: none; }
.workspace-figure:has(details[open]) [data-screen=workspace] { display: none; }
.workspace-figure:has(details[open]) [data-screen=admin] { display: block; }
.selector-mark { position: absolute; left: 65%; top: 60.5%; width: 19.5%; height: 10.5%; border: 1.5px solid #a6c5ff; border-radius: 3px; pointer-events: none; }
.selector-mark::after { content: ''; position: absolute; left: 85%; top: 100%; height: 8vw; border-left: 1px solid #a6c5ff; transform-origin: top; transform: rotate(-20deg); }
.plate-register { position: absolute; color: #647d87; font: 400 .8rem/1 var(--sans); }
.reg-tl { top: .35rem; left: .45rem; }
.reg-br { bottom: .35rem; right: .45rem; }
figcaption { border-bottom: 1px solid var(--line); }
summary { display: flex; align-items: center; gap: .8rem; min-height: 3.7rem; padding: .8rem .1rem; color: var(--blue); cursor: pointer; font-size: clamp(.92rem, 1.2vw, 1.1rem); line-height: 1.4; font-weight: 550; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary:hover .note-toggle { background-color: var(--tint); }
.note-index { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 50%; border: 1px solid #9aaac1; font: italic 500 .9rem var(--serif); flex-shrink: 0; }
.note-index::before { content: '01'; }
.note-toggle { position: relative; width: 1.95rem; height: 1.95rem; flex-shrink: 0; border-radius: 50%; margin-left: auto; border: 1px solid #a8b4c3; }
.note-toggle::before, .note-toggle::after { content: ''; position: absolute; height: 1.5px; width: .65rem; top: calc(50% - .75px); left: calc(50% - .325rem); background: currentColor; }
.note-toggle::after { transform: rotate(90deg); }
details[open] .note-toggle::after { display: none; }
details p { margin: 0 1rem 1.15rem 2.4rem; max-width: 52ch; color: var(--muted); font-size: .99rem; line-height: 1.6; }
@media (max-width: 41.99rem) {
  .plate-screen { aspect-ratio: 832 / 570; }
  .selector-mark { left: 44.8%; top: 41.7%; width: 35.2%; height: 15.2%; }
}
</style>
