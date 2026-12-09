<template>
  <header class="bg-white shadow-md">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-gray-800">Admin Panel</h1>
        <div class="flex items-center space-x-4">
          <span class="text-gray-600">{{ authStore.user?.email }}</span>
          <button @click="handleLogout" class="btn btn-secondary">
            <Icon name="mdi:logout" class="mr-1" />
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const authStore = useAuthStore();

const handleLogout = () => {
  authStore.logout();
  navigateTo('/');
};
</script>
