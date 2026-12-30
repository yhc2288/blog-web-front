<template>
  <div
    class="nova-app"
    :class="{ 'is-collapsed': collapsed, 'is-wide': isWide }"
    :style="{ '--nova-sidebar-w': collapsed ? '76px' : '236px' }"
  >
    <NovaBackground />
    <NovaSidebar @toggle="collapsed = !collapsed" />
    <NovaTopbar />
    <main class="nova-center">
      <router-view />
    </main>
    <router-view name="panel" />
    <MusicPlayer />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import '@/styles/nova.css'
import '@/styles/guest.css'
import NovaBackground from '@/components/nova/NovaBackground.vue'
import NovaSidebar from '@/components/nova/NovaSidebar.vue'
import NovaTopbar from '@/components/nova/NovaTopbar.vue'
import MusicPlayer from '@/components/nova/MusicPlayer.vue'

const route = useRoute()
const collapsed = ref(false)
const isWide = computed(() => Boolean(route.meta.wide))
</script>
