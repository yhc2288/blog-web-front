<template>
  <div class="nova-player">
    <div class="nova-player-cover"><Music2 :size="13" /></div>
    <div class="nova-player-info">
      <div class="nova-player-title">星空下的你</div>
      <div class="nova-player-artist">Ludovico Einaudi</div>
    </div>
    <div class="nova-player-ctrl">
      <span class="nova-player-btn"><Shuffle :size="13" /></span>
      <span class="nova-player-btn"><SkipBack :size="13" /></span>
      <span class="nova-player-play" @click="playing = !playing">
        <Pause v-if="playing" :size="12" fill="currentColor" />
        <Play v-else :size="12" fill="currentColor" />
      </span>
      <span class="nova-player-btn"><SkipForward :size="13" /></span>
      <span class="nova-player-btn"><Repeat :size="13" /></span>
    </div>
    <div class="nova-progress"></div>
    <div class="nova-player-time">01:23 / 04:32</div>
    <div class="nova-player-extra">
      <span class="nova-player-btn"><Volume2 :size="13" /></span>
      <div class="nova-volume"></div>
      <span class="nova-player-btn"><ListMusic :size="13" /></span>
      <span class="nova-player-btn"><AudioLines :size="13" /></span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Music2, Shuffle, SkipBack, Play, Pause, SkipForward, Repeat, Volume2, ListMusic, AudioLines } from 'lucide-vue-next'

const playing = ref(true)
</script>
