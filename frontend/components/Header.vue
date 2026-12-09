<template>
  <header class="bg-white shadow-md sticky top-0 z-50">
    <div class="container-custom">
      <div class="flex items-center justify-between py-4">
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center space-x-2">
          <Icon name="mdi:hotel" class="text-3xl text-primary-600" />
          <span class="text-2xl font-bold text-gray-800">LuxuryStay</span>
        </NuxtLink>

        <!-- Desktop Navigation -->
        <nav class="hidden md:flex items-center space-x-6">
          <NuxtLink to="/" class="nav-link">Trang chủ</NuxtLink>
          <NuxtLink to="/rooms" class="nav-link">Phòng</NuxtLink>
          <NuxtLink to="/about" class="nav-link">Về chúng tôi</NuxtLink>
          <NuxtLink to="/contact" class="nav-link">Liên hệ</NuxtLink>
        </nav>

        <!-- Auth Buttons -->
        <div class="hidden md:flex items-center space-x-4">
          <template v-if="authStore.isAuthenticated">
            <NuxtLink 
              v-if="authStore.isAdmin" 
              to="/admin" 
              class="btn btn-secondary"
            >
              <Icon name="mdi:shield-crown" class="mr-1" />
              Admin
            </NuxtLink>
            <NuxtLink to="/dashboard" class="btn btn-secondary">
              <Icon name="mdi:account" class="mr-1" />
              {{ authStore.user?.first_name }}
            </NuxtLink>
            <button @click="handleLogout" class="btn btn-outline">
              Đăng xuất
            </button>
          </template>
          <template v-else>
            <NuxtLink to="/auth/login" class="btn btn-secondary">
              Đăng nhập
            </NuxtLink>
            <NuxtLink to="/auth/register" class="btn btn-primary">
              Đăng ký
            </NuxtLink>
          </template>
        </div>

        <!-- Mobile Menu Button -->
        <button 
          @click="mobileMenuOpen = !mobileMenuOpen" 
          class="md:hidden text-2xl"
        >
          <Icon :name="mobileMenuOpen ? 'mdi:close' : 'mdi:menu'" />
        </button>
      </div>

      <!-- Mobile Menu -->
      <div 
        v-if="mobileMenuOpen" 
        class="md:hidden py-4 border-t"
      >
        <nav class="flex flex-col space-y-3">
          <NuxtLink to="/" class="nav-link-mobile">Trang chủ</NuxtLink>
          <NuxtLink to="/rooms" class="nav-link-mobile">Phòng</NuxtLink>
          <NuxtLink to="/about" class="nav-link-mobile">Về chúng tôi</NuxtLink>
          <NuxtLink to="/contact" class="nav-link-mobile">Liên hệ</NuxtLink>
          
          <div class="pt-3 border-t space-y-2">
            <template v-if="authStore.isAuthenticated">
              <NuxtLink to="/dashboard" class="btn btn-secondary w-full">
                Tài khoản
              </NuxtLink>
              <button @click="handleLogout" class="btn btn-outline w-full">
                Đăng xuất
              </button>
            </template>
            <template v-else>
              <NuxtLink to="/auth/login" class="btn btn-secondary w-full">
                Đăng nhập
              </NuxtLink>
              <NuxtLink to="/auth/register" class="btn btn-primary w-full">
                Đăng ký
              </NuxtLink>
            </template>
          </div>
        </nav>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const authStore = useAuthStore();
const mobileMenuOpen = ref(false);

const handleLogout = () => {
  authStore.logout();
  navigateTo('/');
};
</script>

<style scoped>
.nav-link {
  @apply text-gray-700 hover:text-primary-600 font-medium transition-colors;
}

.nav-link-mobile {
  @apply text-gray-700 hover:text-primary-600 font-medium py-2;
}
</style>
