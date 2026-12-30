<template>
  <div id="app">
    <a-layout style="min-height: 100vh">
      <a-layout-header class="app-header">
        <div class="app-brand">
          🌍 HelloAgents智能旅行助手
        </div>
      </a-layout-header>
      <a-layout-content class="app-content">
        <router-view />
      </a-layout-content>
      <a-layout-footer class="app-footer">
        HelloAgents 智能旅行助手 · 基于 HelloAgents 框架
      </a-layout-footer>
    </a-layout>
  </div>
</template>

<script setup lang="ts">
</script>

<style>
#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial,
    'Noto Sans', sans-serif;
}
#app .app-header {
  background: #001529;
  padding: 0 32px;
  height: auto;
  min-height: 64px;
  line-height: 1.3;
  display: flex;
  align-items: center;
}
.app-brand {
  color: white;
  font-size: 24px;
  font-weight: 700;
  padding: 12px 0;
}
#app .app-content { padding: 16px; min-width: 0; }
#app .app-footer { text-align: center; }
@media (max-width: 768px) {
  #app .app-header { padding: 0 16px; min-height: 54px; }
  .app-brand { font-size: 17px; }
  #app .app-content { padding: 0; }
}
</style>

