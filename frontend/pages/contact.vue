<template>
  <div class="py-16 bg-gray-50 min-h-screen">
    <div class="container-custom max-w-4xl">
      <h1 class="text-4xl font-bold mb-8">Liên hệ với chúng tôi</h1>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <!-- Contact Info -->
        <div class="card p-8">
          <h2 class="text-2xl font-bold mb-6">Thông tin liên hệ</h2>
          
          <div class="space-y-4">
            <div class="flex items-start">
              <Icon name="mdi:map-marker" class="text-2xl text-primary-600 mr-4 mt-1" />
              <div>
                <h3 class="font-semibold mb-1">Địa chỉ</h3>
                <a
                  :href="googleMapsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-primary-600 hover:underline inline-flex items-center gap-1"
                >
                  <span>236B Lê Văn Sỹ, Phường Tân Sơn Hòa, TP. Hồ Chí Minh</span>
                  <Icon name="mdi:open-in-new" class="text-sm" />
                </a>
              </div>
            </div>

            <div class="flex items-start">
              <Icon name="mdi:phone" class="text-2xl text-primary-600 mr-4 mt-1" />
              <div>
                <h3 class="font-semibold mb-1">Điện thoại</h3>
                <p class="text-gray-600">Hotline: 1900 xxxx</p>
                <p class="text-gray-600">Di động: 0123 456 789</p>
              </div>
            </div>

            <div class="flex items-start">
              <Icon name="mdi:email" class="text-2xl text-primary-600 mr-4 mt-1" />
              <div>
                <h3 class="font-semibold mb-1">Email</h3>
                <p class="text-gray-600">info@luxurystay.com</p>
                <p class="text-gray-600">booking@luxurystay.com</p>
              </div>
            </div>

            <div class="flex items-start">
              <Icon name="mdi:clock" class="text-2xl text-primary-600 mr-4 mt-1" />
              <div>
                <h3 class="font-semibold mb-1">Giờ làm việc</h3>
                <p class="text-gray-600">Thứ 2 - Chủ nhật: 24/7</p>
                <p class="text-gray-600">Luôn sẵn sàng phục vụ quý khách</p>
              </div>
            </div>
          </div>

          <div class="mt-8">
            <h3 class="font-semibold mb-3">Theo dõi chúng tôi</h3>
            <div class="flex space-x-4">
              <a href="#" class="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center hover:bg-primary-700">
                <Icon name="mdi:facebook" class="text-xl" />
              </a>
              <a href="#" class="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center hover:bg-primary-700">
                <Icon name="mdi:instagram" class="text-xl" />
              </a>
              <a href="#" class="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center hover:bg-primary-700">
                <Icon name="mdi:twitter" class="text-xl" />
              </a>
              <a href="#" class="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center hover:bg-primary-700">
                <Icon name="mdi:youtube" class="text-xl" />
              </a>
            </div>
          </div>
        </div>

        <!-- Contact Form -->
        <div class="card p-8">
          <h2 class="text-2xl font-bold mb-6">Gửi tin nhắn</h2>
          
          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1">Họ tên *</label>
              <input 
                v-model="form.name" 
                type="text" 
                class="input"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Email *</label>
              <input 
                v-model="form.email" 
                type="email" 
                class="input"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Số điện thoại</label>
              <input 
                v-model="form.phone" 
                type="tel" 
                class="input"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Chủ đề</label>
              <select v-model="form.subject" class="input">
                <option value="booking">Đặt phòng</option>
                <option value="support">Hỗ trợ</option>
                <option value="feedback">Góp ý</option>
                <option value="other">Khác</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Nội dung *</label>
              <textarea 
                v-model="form.message" 
                class="input"
                rows="5"
                required
              ></textarea>
            </div>

            <button type="submit" class="btn btn-primary w-full" :disabled="submitting">
              <Icon name="mdi:send" class="mr-1" />
              {{ submitting ? 'Đang gửi...' : 'Gửi tin nhắn' }}
            </button>
          </form>
        </div>
      </div>

      <div class="card p-4">
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-semibold text-lg">Bản đồ chỉ đường</h3>
          <a
            :href="googleMapsUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-sm text-primary-600 hover:underline inline-flex items-center gap-1"
          >
            <span>Mở trên Google Maps</span>
            <Icon name="mdi:open-in-new" class="text-sm" />
          </a>
        </div>
        <iframe
          :src="googleMapsEmbedUrl"
          class="w-full h-96 rounded-lg border-0"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          allowfullscreen
        ></iframe>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const api = useApi();
const submitting = ref(false);

const addressQuery = encodeURIComponent('236B Lê Văn Sỹ, Phường Tân Sơn Hòa, TP. Hồ Chí Minh');
const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${addressQuery}`;
const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${addressQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

const form = reactive({
  name: '',
  email: '',
  phone: '',
  subject: 'booking',
  message: '',
});

const handleSubmit = async () => {
  submitting.value = true;
  try {
    const response: any = await api.submitContact(form);
    if (response.statusCode === 201 || response.statusCode === 200) {
      alert('Cảm ơn bạn đã liên hệ! Tin nhắn đã được gửi đến quản trị viên.');
      Object.assign(form, {
        name: '',
        email: '',
        phone: '',
        subject: 'booking',
        message: '',
      });
    } else {
      alert(response.message || 'Không thể gửi tin nhắn, vui lòng thử lại.');
    }
  } catch (error: any) {
    alert(error?.data?.message || 'Đã có lỗi xảy ra khi gửi tin nhắn.');
  } finally {
    submitting.value = false;
  }
};

useHead({
  title: 'Liên hệ',
});
</script>
