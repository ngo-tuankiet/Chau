<template>
  <div class="min-h-screen flex flex-col items-center justify-center text-center py-12">
    <div class="mb-8">
      <div class="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Icon name="mdi:check-circle" class="text-6xl text-green-600" />
      </div>
      <h1 class="text-4xl font-bold text-gray-900 mb-4">Đặt phòng thành công!</h1>
      <p class="text-xl text-gray-600 mb-2">
        Cảm ơn bạn đã đặt phòng tại LuxuryStay
      </p>
      <p class="text-gray-500" v-if="bookingResult">
        Mã đặt phòng của bạn: <strong class="text-primary-600">#{{ bookingResult.order_code }}</strong>
      </p>
    </div>

    <div class="card p-8 max-w-2xl w-full mb-8" v-if="bookingResult">
      <h2 class="text-2xl font-bold mb-4">Thông tin đặt phòng</h2>
      <div class="text-left space-y-3">
        <div class="flex justify-between border-b pb-2">
          <span class="text-gray-600">Trạng thái:</span>
          <span class="font-semibold text-green-600">Đã thanh toán</span>
        </div>
        <div class="flex justify-between border-b pb-2">
          <span class="text-gray-600">Mã đơn hàng:</span>
          <span class="font-semibold">#{{ bookingResult.order_code }}</span>
        </div>
        <div class="flex justify-between border-b pb-2">
          <span class="text-gray-600">Tổng giá trị đơn:</span>
          <span class="font-semibold">{{ formatPrice(bookingResult.total_amount) }}</span>
        </div>
        <div v-if="bookingResult.payment_option === 'partial'" class="bg-yellow-50 p-3 rounded-lg">
          <div class="flex justify-between mb-2">
            <span class="text-gray-700">Đã thanh toán (30%):</span>
            <span class="font-semibold text-green-600">{{ formatPrice(bookingResult.payment_amount) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-700">Còn lại (thanh toán tại khách sạn):</span>
            <span class="font-semibold text-orange-600">{{ formatPrice(bookingResult.total_amount - bookingResult.payment_amount) }}</span>
          </div>
        </div>
        <div v-else class="flex justify-between border-b pb-2">
          <span class="text-gray-600">Đã thanh toán:</span>
          <span class="font-semibold text-green-600">{{ formatPrice(bookingResult.payment_amount || bookingResult.total_amount) }}</span>
        </div>
        <div class="flex justify-between border-b pb-2">
          <span class="text-gray-600">Email xác nhận:</span>
          <span class="font-semibold">{{ authStore.user?.email || 'N/A' }}</span>
        </div>
        <div class="flex justify-between border-b pb-2">
          <span class="text-gray-600">Số điện thoại:</span>
          <span class="font-semibold">{{ authStore.user?.phone || 'N/A' }}</span>
        </div>
        <div class="bg-blue-50 p-4 rounded-lg mt-4">
          <p class="text-sm text-blue-800">
            <Icon name="mdi:information" class="mr-1" />
            Chúng tôi đã gửi email xác nhận đến địa chỉ của bạn. Vui lòng kiểm tra hộp thư!
          </p>
        </div>
        <div v-if="bookingResult.payment_option === 'partial'" class="bg-orange-50 p-4 rounded-lg mt-2">
          <p class="text-sm text-orange-800 font-medium">
            <Icon name="mdi:alert" class="mr-1" />
            Vui lòng thanh toán số tiền còn lại khi nhận phòng.
          </p>
        </div>
      </div>
    </div>

    <div v-else class="card p-8 max-w-2xl w-full mb-8">
      <p class="text-gray-600">Không có thông tin đặt phòng</p>
    </div>

    <div class="flex gap-4">
      <NuxtLink to="/dashboard" class="btn btn-primary">
        <Icon name="mdi:account" class="mr-1" />
        Xem lịch sử đặt phòng
      </NuxtLink>
      <NuxtLink to="/" class="btn btn-secondary">
        <Icon name="mdi:home" class="mr-1" />
        Về trang chủ
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore();
const bookingStore = useBookingStore();

const bookingResult = computed(() => bookingStore.bookingResult);

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

onMounted(() => {
  console.log('Booking result on success page:', bookingResult.value);
});

useHead({
  title: 'Đặt phòng thành công',
});
</script>
