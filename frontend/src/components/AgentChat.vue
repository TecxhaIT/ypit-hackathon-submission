<template>
  <div class="chat-card">
    <div class="settings-row">
      <label>
        User role:
        <select v-model="role">
          <option value="parent">parent</option>
          <option value="teacher">teacher</option>
          <option value="admin">admin</option>
        </select>
      </label>
      <label>
        User ID:
        <input type="number" v-model.number="userId" min="1" />
      </label>
    </div>

    <div class="messages">
      <div v-for="(message, index) in messages" :key="index" :class="['message', message.role]">
        <div class="message-role">{{ message.role }}</div>
        <div class="message-content">{{ message.content }}</div>
      </div>
    </div>

    <form class="composer" @submit.prevent="sendMessage">
      <textarea v-model="input" rows="3" placeholder="Type your message..."></textarea>
      <button type="submit" :disabled="isSending || !input.trim()">Send</button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const input = ref('');
const messages = ref([
  { role: 'assistant', content: 'Welcome! Ask the AI agent a question about school data or student records.' }
]);
const isSending = ref(false);
const role = ref('parent');
const userId = ref(1);
const apiUrl = import.meta.env.VITE_API_URL || '/api';

async function sendMessage() {
  if (!input.value.trim()) return;

  const text = input.value.trim();
  messages.value.push({ role: 'user', content: text });
  input.value = '';
  isSending.value = true;

  try {
    const response = await fetch(`${apiUrl}/report-agent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': String(userId.value),
        'x-user-type': role.value,
        'x-owner-id': String(userId.value)
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: text }],
        reportContext: {}
      })
    });

    const result = await response.json();
    const assistantText = result.text || result.message || 'No response received.';
    messages.value.push({ role: 'assistant', content: assistantText });
  } catch (error) {
    messages.value.push({ role: 'assistant', content: 'Error connecting to the agent backend.' });
  } finally {
    isSending.value = false;
  }
}
</script>

<style scoped>
.chat-card {
  background: white;
  border-radius: 16px;
  padding: 18px;
  box-shadow: 0 16px 35px rgba(15, 23, 42, 0.08);
}
.settings-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.settings-row label {
  font-size: 0.95rem;
  color: #333;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.messages {
  max-height: 420px;
  overflow-y: auto;
  display: grid;
  gap: 12px;
  margin-bottom: 14px;
}
.message {
  padding: 12px 14px;
  border-radius: 14px;
}
.message.user {
  background: #eff6ff;
  align-self: flex-end;
}
.message.assistant {
  background: #f3f4f6;
}
.message-role {
  font-size: 0.75rem;
  color: #666;
  margin-bottom: 6px;
}
.message-content {
  white-space: pre-wrap;
}
.composer {
  display: grid;
  gap: 10px;
}
textarea {
  width: 100%;
  border-radius: 12px;
  border: 1px solid #d1d5db;
  padding: 12px;
  resize: vertical;
  font-family: inherit;
}
button {
  padding: 12px 16px;
  border: none;
  border-radius: 9999px;
  background: #2563eb;
  color: white;
  cursor: pointer;
  font-weight: 600;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
