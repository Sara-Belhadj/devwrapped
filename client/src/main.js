import './assets/main.css'
import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from './DashboardView.vue'
import SavedRecaps from './components/SavedRecaps.vue'
import LoginView from './LoginView.vue'
import SignupView from './SignupView.vue'
import NotFoundView from './NotFoundView.vue'
import './assets/workspace.css'
import ExploreView from './ExploreView.vue'
import InternshipsView from './InternshipsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: DashboardView },
    { path: '/recaps', component: SavedRecaps },
    { path: '/login', component: LoginView },
    { path: '/signup', component: SignupView },
    { path: '/explore', component: ExploreView },
    { path: '/internships', component: InternshipsView },
    { path: '/:pathMatch(.*)*', component: NotFoundView },
  ],
})


router.beforeEach(async (to) => {
  if (to.path === '/login' || to.path === '/signup') {
    return true
  }

  try {
    const response = await fetch('/api/auth/me', { cache: 'no-store' })
    if (response.ok) {
      const session = await response.json()
      if (session?.id) return true
    }
  } catch {
    // A session that cannot be verified must sign in again
  }
  return { path: '/login', replace: true }
})

createApp(App).use(router).mount('#app')


