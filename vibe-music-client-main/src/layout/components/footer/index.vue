<script setup lang="ts">
import Left from './components/left.vue'
import Center from './components/center.vue'
import Right from './components/right.vue'
</script>

<template>
  <footer class="footer-shell glass-panel border-t flex items-center justify-between">
    <Left />
    <Center />
    <Right />
  </footer>
</template>

<style scoped>
.footer-shell {
  box-shadow: 0 -18px 40px rgba(15, 23, 42, 0.08);
}
</style>
