<template>
  <aside class="w-64 bg-white shadow-md">
    <nav class="p-4">
      <ul class="space-y-2">
        <li>
          <NuxtLink
            to="/admin"
            class="sidebar-link"
            :class="{ 'sidebar-link-active': $route.path === '/admin' }"
          >
            <Icon name="mdi:view-dashboard" class="mr-2" />
            Dashboard
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/admin/users"
            class="sidebar-link"
            :class="{
              'sidebar-link-active': $route.path.startsWith('/admin/users'),
            }"
          >
            <Icon name="mdi:account-group" class="mr-2" />
            Quản lý Users
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/admin/room-types"
            class="sidebar-link"
            :class="{
              'sidebar-link-active':
                $route.path.startsWith('/admin/room-types'),
            }"
          >
            <Icon name="mdi:bed" class="mr-2" />
            Loại phòng
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/admin/rooms"
            class="sidebar-link"
            :class="{
              'sidebar-link-active': $route.path.startsWith('/admin/rooms'),
            }"
          >
            <Icon name="mdi:door" class="mr-2" />
            Phòng
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/admin/bookings"
            class="sidebar-link"
            :class="{
              'sidebar-link-active': $route.path.startsWith('/admin/bookings'),
            }"
          >
            <Icon name="mdi:calendar-check" class="mr-2" />
            Đặt phòng
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/admin/services"
            class="sidebar-link"
            :class="{
              'sidebar-link-active': $route.path.startsWith('/admin/services'),
            }"
          >
            <Icon name="mdi:room-service" class="mr-2" />
            Dịch vụ
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/admin/promotions"
            class="sidebar-link"
            :class="{
              'sidebar-link-active':
                $route.path.startsWith('/admin/promotions'),
            }"
          >
            <Icon name="mdi:ticket-percent" class="mr-2" />
            Khuyến mại
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/admin/reports"
            class="sidebar-link"
            :class="{
              'sidebar-link-active': $route.path.startsWith('/admin/reports'),
            }"
          >
            <Icon name="mdi:chart-bar" class="mr-2" />
            Báo cáo
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/admin/contacts"
            class="sidebar-link"
            :class="{
              'sidebar-link-active': $route.path.startsWith('/admin/contacts'),
            }"
          >
            <Icon name="mdi:email-outline" class="mr-2" />
            Liên hệ
          </NuxtLink>
        </li>
        <li class="pt-4 border-t">
          <NuxtLink to="/" class="sidebar-link text-primary-600">
            <Icon name="mdi:home" class="mr-2" />
            Về trang chủ
          </NuxtLink>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<script setup lang="ts"></script>

<style scoped>
.sidebar-link {
  @apply flex items-center px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors;
}

.sidebar-link-active {
  @apply bg-primary-50 text-primary-600 font-medium;
}
</style>
