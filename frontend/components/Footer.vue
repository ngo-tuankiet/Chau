<template>
  <footer class="bg-gray-800 text-white mt-auto">
    <div class="container-custom py-12">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
        <!-- About -->
        <div>
          <h3 class="text-xl font-bold mb-4">LuxuryStay</h3>
          <p class="text-gray-400">
            Hệ thống khách sạn cao cấp mang đến trải nghiệm nghỉ dưỡng tuyệt vời nhất.
          </p>
        </div>

        <!-- Quick Links -->
        <div>
          <h3 class="text-xl font-bold mb-4">Liên kết</h3>
          <ul class="space-y-2">
            <li><NuxtLink to="/" class="text-gray-400 hover:text-white">Trang chủ</NuxtLink></li>
            <li><NuxtLink to="/rooms" class="text-gray-400 hover:text-white">Phòng</NuxtLink></li>
            <li><NuxtLink to="/about" class="text-gray-400 hover:text-white">Về chúng tôi</NuxtLink></li>
            <li><NuxtLink to="/contact" class="text-gray-400 hover:text-white">Liên hệ</NuxtLink></li>
          </ul>
        </div>

        <!-- Contact -->
        <div>
          <h3 class="text-xl font-bold mb-4">Liên hệ</h3>
          <ul class="space-y-2 text-gray-400">
            <li class="flex items-center">
              <Icon name="mdi:phone" class="mr-2" />
              <span>0123 456 789</span>
            </li>
            <li class="flex items-center">
              <Icon name="mdi:email" class="mr-2" />
              <span>info@luxurystay.com</span>
            </li>
            <li class="flex items-center">
              <Icon name="mdi:map-marker" class="mr-2" />
              <span>123 Đường ABC, TP.HCM</span>
            </li>
          </ul>
        </div>

        <!-- Social -->
        <div>
          <h3 class="text-xl font-bold mb-4">Theo dõi chúng tôi</h3>
          <div class="flex space-x-4">
            <a href="#" class="text-gray-400 hover:text-white text-2xl">
              <Icon name="mdi:facebook" />
            </a>
            <a href="#" class="text-gray-400 hover:text-white text-2xl">
              <Icon name="mdi:instagram" />
            </a>
            <a href="#" class="text-gray-400 hover:text-white text-2xl">
              <Icon name="mdi:twitter" />
            </a>
          </div>
        </div>
      </div>

      <div class="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
        <p>&copy; 2025 LuxuryStay Hotel. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
</script>
