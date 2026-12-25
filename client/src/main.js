import './assets/main.css'
import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from './DashboardView.vue'
import SavedRecaps from './components/SavedRecaps.vue'
import LoginView from './LoginView.vue'
import SignupView from './SignupView.vue'
import NotFoundView from './NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: DashboardView },
    { path: '/recaps', component: SavedRecaps },
    { path: '/login', component: LoginView },
    { path: '/:pathMatch(.*)*', component: NotFoundView },
  ],
})

createApp(App).use(router).mount('#app')


