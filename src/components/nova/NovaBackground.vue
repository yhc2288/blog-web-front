<template>
  <div class="nova-bg">
    <span v-for="(s, i) in stars" :key="i" class="nova-star" :style="s"></span>
    <span class="nova-cloud" style="top:15%;left:10%;width:200px;height:80px"></span>
    <span class="nova-cloud" style="top:60%;left:70%;width:250px;height:100px"></span>
  </div>
</template>

<script setup lang="ts">
const stars = [
  { top: '8%',  left: '24%', width: '5px', height: '5px' },
  { top: '18%', left: '58%', animationDelay: '.5s' },
  { top: '12%', left: '82%', width: '5px', height: '5px', animationDelay: '1s' },
  { top: '33%', left: '44%', animationDelay: '1.5s' },
  { top: '5%',  left: '48%', width: '6px', height: '6px', animationDelay: '2s' },
  { top: '24%', left: '14%', animationDelay: '.8s' },
  { top: '40%', left: '76%', width: '5px', height: '5px', animationDelay: '1.2s' },
  { top: '28%', left: '36%', animationDelay: '2.4s' },
  { top: '46%', left: '60%', width: '5px', height: '5px', animationDelay: '.3s' },
  { top: '16%', left: '68%', animationDelay: '1.7s' },
  { top: '36%', left: '22%', animationDelay: '2.8s' },
  { top: '52%', left: '86%', width: '5px', height: '5px', animationDelay: '2.1s' },
]
</script>
