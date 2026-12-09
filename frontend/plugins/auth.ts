// @ts-ignore - Nuxt auto-import
export default defineNuxtPlugin(() => {
  // @ts-ignore - Pinia auto-import
  const authStore = useAuthStore();
  
  // Load auth from storage on app start
  if (typeof window !== 'undefined') {
    authStore.loadFromStorage();
  }
});
