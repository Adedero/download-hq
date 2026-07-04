import { createRouter, createWebHistory } from "vue-router";
import Home from "../pages/Home.vue";

const router = createRouter({
  //@ts-ignore
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return {
        top: 0
      };
    }
  },
  routes: [
    {
      path: "/",
      name: "home",
      component: Home
    },
    {
      path: "/m3u8",
      name: "m3u8",
      component: () => import("@/app/pages/M3u8.vue")
    },
    {
      path: "/not-found",
      name: "error-404",
      component: () => import("@/app/pages/Error404.vue")
    },
    {
      path: "/server-error",
      name: "error-500",
      component: () => import("@/app/pages/Error500.vue")
    },
    {
      path: "/:pathMatch(.*)*",
      component: () => import("@/app/pages/Error404.vue")
    }
  ]
});

// router.onError((error, to) => {
//   if (error.message.includes("Failed to fetch dynamically imported module")) {
//     //window.location.href = to.fullPath
//   }
// });

export default router;
