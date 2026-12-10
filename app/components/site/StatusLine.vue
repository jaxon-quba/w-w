<script setup lang="ts">
/**
 * A line of real readings at the foot of the window: whether the world is
 * live, how many darts are flying and how smoothly, which Cloudflare location
 * answered, the visitor's local time and the height of the studio's light,
 * which follows it. And the switch for sound.
 *
 * `inline` puts the same readings inside another block (the menu) instead of
 * fixing them to the window.
 */
defineProps<{ inline?: boolean }>()

const world = useWorld()
const { edge, clock } = useStatus()
const sound = useSound()
const dart = useOwnDart()

const live = computed(() => world.status.value === 'live')
</script>

<template>
  <component :is="inline ? 'div' : 'aside'" class="status no-print" :class="{ 'is-inline': inline }" :aria-label="inline ? undefined : 'Readings'">
    <p class="status-readings t-label">
      <span class="status-item">
        <i class="status-dot" :data-live="live ? '' : undefined" aria-hidden="true" />
        {{ live ? 'Live' : 'Still' }}
      </span>
      <template v-if="live && world.stats.value.darts">
        <span class="status-item">{{ world.stats.value.darts }} darts</span>
        <span class="status-item">{{ world.stats.value.fps }} fps</span>
      </template>
      <span v-if="edge" class="status-item">{{ edge.colo }} {{ edge.ms }} ms</span>
      <span v-if="clock" class="status-item">{{ clock }}</span>
      <span v-if="world.light.value" class="status-item">Light {{ world.light.value.elevation }}&deg;</span>
      <span v-if="dart.reference.value" class="status-item status-dart">
        <i class="status-dot" data-live aria-hidden="true" />
        Your dart {{ dart.reference.value }}
      </span>
    </p>
    <button type="button" class="status-sound t-label" :aria-pressed="sound.on.value" @click="sound.toggle()">
      <Icon :name="sound.on.value ? 'ph:speaker-high' : 'ph:speaker-slash'" />
      Sound {{ sound.on.value ? 'on' : 'off' }}
    </button>
  </component>
</template>

<style>
.status {
  position: fixed;
  left: var(--gutter);
  right: var(--gutter);
  bottom: 0.75rem;
  z-index: 30;
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  color: var(--color-ink-3);
  pointer-events: none;
}

.status > * {
  pointer-events: auto;
}

.status.is-inline {
  position: static;
  display: flex;
  flex-wrap: wrap;
  color: inherit;
}

@media (min-width: 64rem) {
  .status {
    display: flex;
  }
}

.status-readings {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.2rem 1.2rem;
}

/* Fixed to the window, the readings sit on frosted paper, so a page scrolling under them never runs into them. */
.status:not(.is-inline) .status-readings,
.status:not(.is-inline) .status-sound {
  min-height: 2rem;
  padding: 0 0.6rem;
  background: rgb(244 243 239 / 0.8);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.status:not(.is-inline) .status-readings {
  margin-left: -0.6rem;
}

.status:not(.is-inline) .status-sound {
  margin-right: -0.6rem;
}

.status-item {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  white-space: nowrap;
}

.status-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: currentColor;
}

.status-dot[data-live] {
  background: var(--color-orange);
  animation: status-pulse 2.4s ease-in-out infinite;
}

@keyframes status-pulse {
  50% {
    opacity: 0.35;
  }
}

.status-sound {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.75rem;
  padding: 0 0.2rem;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
  white-space: nowrap;
}

.status-sound svg {
  font-size: 0.95rem;
}

.status-sound:hover,
.status-sound[aria-pressed="true"] {
  color: var(--color-ink);
}

.status.is-inline .status-sound:hover,
.status.is-inline .status-sound[aria-pressed="true"] {
  color: inherit;
}
</style>
