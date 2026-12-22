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
              <a
                href="https://www.google.com/maps/search/?api=1&query=236B+L%C3%AA+V%C4%83n+S%E1%BB%B9+Ph%C6%B0%E1%BB%9Dng+T%C3%A2n+S%C6%A1n+H%C3%B2a+TP.+H%E1%BB%93+Ch%C3%AD+Minh"
                target="_blank"
                rel="noopener noreferrer"
                class="hover:text-white underline"
              >
                236B Lê Văn Sỹ, Phường Tân Sơn Hòa, TP.HCM
              </a>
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
