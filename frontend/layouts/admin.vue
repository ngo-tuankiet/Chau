<template>
  <div class="min-h-screen flex flex-col bg-gray-100">
    <AdminHeader />
    <div class="flex-grow flex">
      <AdminSidebar />
      <main class="flex-grow p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
// const authStore = useAuthStore();

// Load auth from storage immediately when script runs
// if (typeof window !== 'undefined') {
//   authStore.loadFromStorage();
// }

// Check admin access after component is mounted
// onMounted(() => {
//   console.log('Layout admin - User:', authStore.user);
//   console.log('Layout admin - isAdmin:', authStore.isAdmin);
//   
//   if (!authStore.isAdmin) {
//     console.log('Not admin, redirecting to home');
//     navigateTo('/');
//   }
// });
</script>
