<template>
  <div class="py-16 bg-gray-50 min-h-screen">
    <div class="container-custom max-w-4xl">
      <h1 class="text-4xl font-bold mb-8">Về chúng tôi</h1>

      <div class="card p-8 mb-8">
        <img 
          src="https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200" 
          alt="Hotel" 
          class="w-full h-96 object-cover rounded-lg mb-8"
        />

        <div class="prose max-w-none">
          <h2 class="text-2xl font-bold mb-4">Giới thiệu về LuxuryStay</h2>
          <p class="text-gray-700 mb-4">
            LuxuryStay là hệ thống khách sạn cao cấp với hơn 10 năm kinh nghiệm trong ngành khách sạn và du lịch. 
            Chúng tôi tự hào mang đến cho quý khách những trải nghiệm nghỉ dưỡng đẳng cấp 5 sao với 
            dịch vụ chuyên nghiệp và tiện nghi hiện đại.
          </p>

          <h3 class="text-xl font-bold mb-3 mt-6">Tầm nhìn & Sứ mệnh</h3>
          <p class="text-gray-700 mb-4">
            Tầm nhìn của chúng tôi là trở thành chuỗi khách sạn hàng đầu Việt Nam, 
            được khách hàng tin tưởng và lựa chọn cho mọi kỳ nghỉ dưỡng. 
            Sứ mệnh của LuxuryStay là mang đến sự hài lòng tuyệt đối cho khách hàng 
            thông qua dịch vụ xuất sắc và trải nghiệm đáng nhớ.
          </p>

          <h3 class="text-xl font-bold mb-3 mt-6">Giá trị cốt lõi</h3>
          <ul class="list-disc list-inside space-y-2 text-gray-700">
            <li>Chất lượng dịch vụ là ưu tiên hàng đầu</li>
            <li>Sự hài lòng của khách hàng là thước đo thành công</li>
            <li>Đội ngũ nhân viên chuyên nghiệp và tận tâm</li>
            <li>Không ngừng đổi mới và phát triển</li>
            <li>Bảo vệ môi trường và phát triển bền vững</li>
          </ul>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="card p-6 text-center">
          <Icon name="mdi:medal" class="text-5xl text-primary-600 mb-4 mx-auto" />
          <h3 class="text-xl font-bold mb-2">10+ Năm kinh nghiệm</h3>
          <p class="text-gray-600">Phục vụ hàng triệu khách hàng</p>
        </div>

        <div class="card p-6 text-center">
          <Icon name="mdi:star" class="text-5xl text-primary-600 mb-4 mx-auto" />
          <h3 class="text-xl font-bold mb-2">Đánh giá 4.8/5</h3>
          <p class="text-gray-600">Từ hơn 50,000 review</p>
        </div>

        <div class="card p-6 text-center">
          <Icon name="mdi:trophy" class="text-5xl text-primary-600 mb-4 mx-auto" />
          <h3 class="text-xl font-bold mb-2">Nhiều giải thưởng</h3>
          <p class="text-gray-600">Khách sạn tốt nhất năm</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({
  title: 'Về chúng tôi',
});
</script>
