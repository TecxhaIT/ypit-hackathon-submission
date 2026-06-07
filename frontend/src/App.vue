<template>
  <div class="app-shell">
    <header>
      <h1>School Agent Monolith</h1>
      <p>Simple chat UI for the extracted agent backend.</p>
    </header>

    <section>
      <AgentChat />
    </section>
  </div>
</template>

<script setup>
import AgentChat from './components/AgentChat.vue';
</script>

<style>
body {
  margin: 0;
  font-family: Arial, sans-serif;
  background: #f5f7fa;
}
.app-shell {
  max-width: 860px;
  margin: 0 auto;
  padding: 24px;
}
header {
  margin-bottom: 24px;
}
header h1 {
  margin: 0 0 8px;
}
</style>
