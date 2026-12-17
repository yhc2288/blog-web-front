<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <GuestHeader />
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
      <section class="min-w-0"><router-view /></section>
      <aside><GuestSidebar /></aside>
    </main>
    <GuestFooter />
  </div>
</template>

<script setup lang="ts">
import GuestHeader from '@/components/GuestHeader.vue'
import GuestSidebar from '@/components/GuestSidebar.vue'
import GuestFooter from '@/components/GuestFooter.vue'
</script>
