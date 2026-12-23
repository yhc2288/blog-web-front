<template>
  <div class="nova-bg">
    <span v-for="(s, i) in stars" :key="i" class="nova-star" :style="s"></span>
    <span class="nova-cloud" style="top:15%;left:10%;width:200px;height:80px"></span>
    <span class="nova-cloud" style="top:60%;left:70%;width:250px;height:100px"></span>
  </div>
</template>

<script setup lang="ts">
const stars = [
  { top: '10%', left: '25%' },
  { top: '20%', left: '60%', animationDelay: '.5s' },
  { top: '15%', left: '80%', animationDelay: '1s' },
  { top: '35%', left: '45%', animationDelay: '1.5s' },
  { top: '5%', left: '50%', animationDelay: '2s' },
  { top: '25%', left: '15%', animationDelay: '.8s' },
  { top: '40%', left: '75%', animationDelay: '1.2s' },
]
</script>
