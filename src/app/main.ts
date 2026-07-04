import "./assets/main.css";

import router from "./router";
import { createApp } from "vue";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import { createHead } from "@unhead/vue/client";
import ui from "@nuxt/ui/vue-plugin";
import App from "./App.vue";

const app = createApp(App);

app.use(router);
app.use(createPinia().use(piniaPluginPersistedstate));
app.use(ui);
app.use(createHead());

app.mount("#app");
