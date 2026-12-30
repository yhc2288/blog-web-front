<template>
  <header class="ph">
    <div class="ph-text">
      <h1 class="ph-title">
        {{ title }}
        <Sparkles :size="15" class="ph-spark" />
      </h1>
      <p v-if="subtitle" class="ph-sub">{{ subtitle }}</p>
      <div v-if="$slots.default" class="ph-actions">
        <slot />
      </div>
    </div>
    <div class="ph-art" aria-hidden="true">
      <span class="ph-orb a" />
      <span class="ph-orb b" />
      <span class="ph-orb c" />
      <Orbit :size="38" class="ph-planet" />
    </div>
  </header>
</template>

<script setup lang="ts">
import { Orbit, Sparkles } from 'lucide-vue-next'

defineProps<{ title: string; subtitle?: string }>()
</script>

<style scoped>
.ph {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 2px 6px;
}
.ph-text { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.ph-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 21px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: 0.3px;
  text-shadow: 0 2px 10px rgba(120, 92, 170, 0.45), 0 1px 3px rgba(90, 66, 140, 0.35);
}
.ph-spark { color: rgba(255, 255, 255, 0.92); }
.ph-sub { font-size: 12px; color: rgba(255, 255, 255, 0.88); text-shadow: 0 1px 6px rgba(120, 92, 170, 0.4); }
.ph-sub b { color: #a45fdc; font-weight: 700; }
.ph-actions { align-self: flex-start; margin-top: 4px; }

.ph-art { position: relative; width: 132px; height: 62px; flex-shrink: 0; }
.ph-orb { position: absolute; border-radius: 50%; filter: blur(14px); opacity: 0.85; }
.ph-orb.a { width: 62px; height: 62px; right: 46px; top: 2px; background: rgba(192, 132, 252, 0.45); }
.ph-orb.b { width: 44px; height: 44px; right: 10px; top: -4px; background: rgba(249, 168, 212, 0.5); }
.ph-orb.c { width: 52px; height: 52px; right: 24px; bottom: -12px; background: rgba(147, 197, 253, 0.45); }
.ph-planet { position: absolute; right: 30px; top: 12px; color: rgba(255, 255, 255, 0.9); }

@media (max-width: 720px) {
  .ph-art { display: none; }
  .ph-title { font-size: 18px; }
}
</style>
