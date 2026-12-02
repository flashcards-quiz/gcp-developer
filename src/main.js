import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

const SERVICE_WORKER_FILE = 'sw.js';

function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}${SERVICE_WORKER_FILE}`);
}

createApp(App).mount('#app');
registerServiceWorker();
