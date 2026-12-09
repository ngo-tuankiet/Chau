<template>
  <div class="py-12 bg-gray-50 min-h-screen">
    <div class="container-custom max-w-2xl">
      <div class="card p-12 text-center">
        <Icon name="mdi:cancel" class="text-8xl text-red-500 mx-auto mb-6" />
        <h1 class="text-4xl font-bold text-gray-900 mb-4">Đã hủy thanh toán</h1>
        <p class="text-gray-600 mb-2">Bạn đã hủy giao dịch thanh toán.</p>
        <p class="text-gray-600 mb-8">Đặt phòng của bạn sẽ bị hủy tự động sau 10 phút nếu không hoàn tất thanh toán.</p>
        
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <NuxtLink to="/rooms" class="btn btn-secondary">
            <Icon name="mdi:arrow-left" class="mr-2" />
            Tìm phòng khác
          </NuxtLink>
          <button @click="retryPayment" class="btn btn-primary">
            <Icon name="mdi:refresh" class="mr-2" />
            Thử lại thanh toán
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter();

const retryPayment = () => {
  router.push('/booking/confirm');
};

useHead({
  title: 'Đã hủy thanh toán',
});

definePageMeta({
  keepalive: false,
});
</script>
