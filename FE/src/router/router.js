import { createRouter, createWebHistory } from "vue-router";
import Auth from "../pages/Auth.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/auth/",
      name: "Auth",
      component: Auth,
      meta: { requiresGuest: true }, // Only for non-authenticated users
      beforeEnter: (to, from, next) => {
        if (!to.query.mode) {
          next({ name: "Auth", query: { mode: "login" } });
        } else {
          next();
        }
      },
    },
    {
      path: "/dashboard/",
      name: "Dashboard",
      component: () => import("../pages/Dashboard.vue"),
      meta: { requiresAuth: true }, // Requires authentication
    },
    {
      path: "/",
      redirect: { name: "Auth", query: { mode: "login" } },
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: { name: "Auth", query: { mode: "login" } },
    },
  ],
});

// Navigation guard
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  const isAuthenticated = !!token;

  if (to.meta.requiresAuth && !isAuthenticated) {
    // Redirect to login if route requires auth and user is not authenticated
    next({ name: "Auth", query: { mode: "login" } });
  } else if (to.meta.requiresGuest && isAuthenticated) {
    // Redirect to dashboard if route is for guests only and user is authenticated
    next({ name: "Dashboard" });
  } else {
    next();
  }
});

export default router;
