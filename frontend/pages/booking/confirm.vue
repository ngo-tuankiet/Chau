<template>
  <div class="py-12 bg-gray-50 min-h-screen">
    <div class="container-custom max-w-4xl">
      <h1 class="text-4xl font-bold mb-8">Xác nhận đặt phòng</h1>

      <div class="space-y-6">
        <!-- Guest Information -->
        <div class="card p-6">
          <h2 class="text-2xl font-bold mb-4">Thông tin khách hàng</h2>
          <form @submit.prevent="handleConfirm" class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium mb-1">Họ *</label>
                <input 
                  v-model="guestInfo.last_name" 
                  type="text" 
                  class="input"
                  required
                />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Tên *</label>
                <input 
                  v-model="guestInfo.first_name" 
                  type="text" 
                  class="input"
                  required
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Email *</label>
              <input 
                v-model="guestInfo.email" 
                type="email" 
                class="input"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Số điện thoại *</label>
              <input 
                v-model="guestInfo.phone" 
                type="tel" 
                class="input"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Yêu cầu đặc biệt</label>
              <textarea 
                v-model="guestInfo.special_requests" 
                class="input"
                rows="3"
                placeholder="Ví dụ: Phòng tầng cao, gần thang máy..."
              ></textarea>
            </div>
          </form>
        </div>

        <!-- Payment Method -->
        <div class="card p-6">
          <h2 class="text-2xl font-bold mb-4">Phương thức thanh toán</h2>
          <p class="text-sm text-gray-600 mb-4">Chọn phương thức thanh toán trực tuyến để đảm bảo đặt phòng của bạn</p>
          
          <div class="space-y-4">
            <!-- Thanh toán 30% -->
            <label 
              class="block p-4 border-2 rounded-lg cursor-pointer transition"
              :class="paymentOption === 'partial' ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-300'"
            >
              <div class="flex items-start">
                <input 
                  type="radio" 
                  v-model="paymentOption" 
                  value="partial"
                  class="mt-1 mr-3"
                />
                <div class="flex-grow">
                  <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center">
                      <Icon name="mdi:cash-multiple" class="text-2xl text-primary-600 mr-2" />
                      <p class="font-semibold text-lg">Thanh toán trước 30%</p>
                    </div>
                    <span class="text-primary-600 font-bold text-lg">{{ formatPrice(partialAmount) }}</span>
                  </div>
                  <p class="text-sm text-gray-600">
                    Thanh toán trước 30% để đảm bảo đặt phòng. Số tiền còn lại sẽ thanh toán khi nhận phòng.
                  </p>
                  <div class="mt-2 text-sm">
                    <span class="text-gray-600">Còn lại: </span>
                    <span class="font-semibold">{{ formatPrice(totalAmount - partialAmount) }}</span>
                  </div>
                </div>
              </div>
            </label>

            <!-- Thanh toán 100% -->
            <label 
              class="block p-4 border-2 rounded-lg cursor-pointer transition"
              :class="paymentOption === 'full' ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-300'"
            >
              <div class="flex items-start">
                <input 
                  type="radio" 
                  v-model="paymentOption" 
                  value="full"
                  class="mt-1 mr-3"
                />
                <div class="flex-grow">
                  <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center">
                      <Icon name="mdi:credit-card-check" class="text-2xl text-green-600 mr-2" />
                      <p class="font-semibold text-lg">Thanh toán toàn bộ</p>
                      <span class="ml-2 px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded-full">Tiện lợi</span>
                    </div>
                    <span class="text-green-600 font-bold text-lg">{{ formatPrice(totalAmount) }}</span>
                  </div>
                  <p class="text-sm text-gray-600">
                    Thanh toán toàn bộ ngay để hoàn tất. Bạn sẽ không cần thanh toán thêm khi nhận phòng.
                  </p>
                </div>
              </div>
            </label>
          </div>

          <!-- Payment Gateway Info -->
          <div class="mt-4 p-3 bg-blue-50 rounded-lg flex items-start">
            <Icon name="mdi:information" class="text-blue-600 text-xl mr-2 mt-0.5" />
            <div class="text-sm text-blue-800">
              <p class="font-semibold mb-1">Thanh toán an toàn qua PayOS</p>
              <p>Hỗ trợ thanh toán qua Ngân hàng, Ví điện tử, Thẻ ATM/Visa/Mastercard</p>
            </div>
          </div>
        </div>

        <!-- Booking Summary -->
        <div class="card p-6 bg-primary-50">
          <h2 class="text-2xl font-bold mb-4">Tóm tắt đặt phòng</h2>
          <div class="space-y-3">
            <div class="flex justify-between">
              <span>Nhận phòng:</span>
              <span class="font-semibold">{{ bookingStore.checkIn }}</span>
            </div>
            <div class="flex justify-between">
              <span>Trả phòng:</span>
              <span class="font-semibold">{{ bookingStore.checkOut }}</span>
            </div>
            <div class="flex justify-between">
              <span>Số đêm:</span>
              <span class="font-semibold">{{ bookingStore.totalNights }} đêm</span>
            </div>
            
            <!-- Room details -->
            <div v-if="roomDetails.length > 0" class="border-t pt-3">
              <p class="font-semibold mb-2">Chi tiết phòng:</p>
              <div v-for="room in roomDetails" :key="room.room_type_id" class="ml-4 mb-2">
                <div class="flex justify-between">
                  <span class="text-sm">{{ room.type_name }} x{{ room.quantity }}</span>
                  <span class="text-sm font-medium">{{ formatPrice(room.total_price) }}</span>
                </div>
              </div>
            </div>

            <!-- Hotel services -->
            <div v-if="selectedHotelServicesDetails.length > 0" class="border-t pt-3">
              <p class="font-semibold mb-2">Dịch vụ khách sạn:</p>
              <div v-for="service in selectedHotelServicesDetails" :key="service.service_id" class="ml-4 mb-2">
                <div class="flex justify-between">
                  <span class="text-sm">{{ service.service_name }}</span>
                  <span class="text-sm font-medium">{{ formatPrice(service.price) }}</span>
                </div>
              </div>
            </div>

            <!-- Promotion discount -->
            <div v-if="bookingStore.appliedPromotion" class="border-t pt-3">
              <div class="flex justify-between text-green-600">
                <div>
                  <p class="font-semibold flex items-center">
                    <Icon name="mdi:ticket-percent" class="mr-2" />
                    Mã khuyến mại
                  </p>
                  <p class="text-xs ml-6">{{ bookingStore.appliedPromotion.promotion_code }}</p>
                </div>
                <span class="font-medium">-{{ formatPrice(bookingStore.appliedPromotion.discount_amount) }}</span>
              </div>
            </div>

            <div class="flex justify-between text-2xl font-bold border-t pt-3 mt-3">
              <span>Tổng thanh toán:</span>
              <span class="text-primary-600">{{ formatPrice(totalAmount) }}</span>
            </div>
          </div>
        </div>

        <!-- Terms -->
        <div class="card p-6">
          <label class="flex items-start">
            <input 
              type="checkbox" 
              v-model="agreedToTerms"
              class="mt-1 mr-3"
            />
            <span class="text-sm text-gray-600">
              Tôi đồng ý với 
              <a href="#" class="text-primary-600 hover:underline">điều khoản và điều kiện</a> 
              của khách sạn
            </span>
          </label>
        </div>

        <div v-if="error" class="bg-red-50 text-red-600 p-4 rounded-lg">
          {{ error }}
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-4">
          <button @click="router.back()" class="btn btn-secondary">
            <Icon name="mdi:arrow-left" class="mr-1" />
            Quay lại
          </button>
          <button 
            @click="handleConfirm" 
            class="btn btn-primary flex-grow"
            :disabled="!agreedToTerms || loading"
          >
            <span v-if="loading">Đang xử lý...</span>
            <span v-else>
              Xác nhận đặt phòng
              <Icon name="mdi:check" class="ml-1" />
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter();
const bookingStore = useBookingStore();
const authStore = useAuthStore();
const api = useApi();

const guestInfo = reactive({
  first_name: authStore.user?.first_name || '',
  last_name: authStore.user?.last_name || '',
  email: authStore.user?.email || '',
  phone: authStore.user?.phone || '',
  special_requests: '',
});

const paymentOption = ref('partial'); // 'partial' = 30%, 'full' = 100%
const agreedToTerms = ref(false);
const loading = ref(false);
const error = ref('');

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

// Lấy chi tiết phòng từ preview data
const roomDetails = computed(() => {
  if (!bookingStore.previewData || !bookingStore.previewData.rooms) return [];
  return bookingStore.previewData.rooms.map((room: any) => ({
    room_type_id: room.room_type_id,
    type_name: room.type_name,
    quantity: room.quantity,
    total_price: room.total_price_after_discount,
  }));
});

// Lấy chi tiết dịch vụ khách sạn đã chọn
const selectedHotelServicesDetails = computed(() => {
  if (!bookingStore.previewData || !bookingStore.previewData.hotel_services) return [];
  return bookingStore.previewData.hotel_services.filter((s: any) => 
    bookingStore.hotelServices.includes(s.service_id)
  );
});

// Tính tổng tiền bao gồm dịch vụ khách sạn
const totalAmount = computed(() => {
  let total = 0;
  
  // Tổng tiền phòng (đã bao gồm khuyến mãi)
  if (bookingStore.previewData && bookingStore.previewData.total_amount) {
    total += bookingStore.previewData.total_amount;
  }
  
  // Cộng thêm dịch vụ khách sạn
  total += selectedHotelServicesDetails.value.reduce((sum, s) => sum + Number(s.price), 0);
  
  // Trừ promotion code nếu có
  if (bookingStore.appliedPromotion && bookingStore.appliedPromotion.discount_amount) {
    total -= bookingStore.appliedPromotion.discount_amount;
  }
  
  return total;
});

// Tính số tiền thanh toán trước 30%
const partialAmount = computed(() => {
  return Math.round(totalAmount.value * 0.3);
});

// Tính số tiền thanh toán dựa vào option đã chọn
const paymentAmount = computed(() => {
  return paymentOption.value === 'partial' ? partialAmount.value : totalAmount.value;
});

const handleConfirm = async () => {
  if (!agreedToTerms.value) {
    error.value = 'Vui lòng đồng ý với điều khoản và điều kiện';
    return;
  }

  if (!bookingStore.hasBookingData) {
    error.value = 'Không có dữ liệu đặt phòng';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    // Chuẩn bị dịch vụ khách sạn để thêm vào mỗi phòng
    const hotelServicesForRooms = bookingStore.hotelServices.map(serviceId => ({
      service_id: serviceId,
      quantity: 1,
    }));

    // Chuẩn bị dữ liệu đặt phòng
    const bookingData = {
      check_in_date: bookingStore.checkIn,
      check_out_date: bookingStore.checkOut,
      adult: bookingStore.adults,
      children: bookingStore.children,
      rooms: bookingStore.rooms.map((room: any) => ({
        room_type_id: room.room_type_id,
        quantity: room.quantity || 1,
        // Merge dịch vụ phòng và dịch vụ khách sạn
        services: [...(room.services || []), ...hotelServicesForRooms],
        promotions: room.applied_promotion_ids || [],
      })),
      guest_first_name: guestInfo.first_name,
      guest_last_name: guestInfo.last_name,
      guest_email: guestInfo.email,
      guest_phone: guestInfo.phone,
      special_requests: guestInfo.special_requests,
      payment_method: 'bank_transfer', // Thanh toán online
      payment_percentage: paymentOption.value === 'partial' ? 30 : 100, // Gửi % thanh toán
      promotion_code: bookingStore.appliedPromotion?.promotion_code || null, // Thêm mã khuyến mại
      cancel_url: `${window.location.origin}/booking/cancel`,
      return_url: `${window.location.origin}/booking/success`,
    };

    console.log('Đang gửi dữ liệu đặt phòng:', bookingData);

    // Gọi API confirm booking
    const response = await api.confirmBooking(bookingData);

    console.log('Phản hồi từ API:', response);

    if (response.statusCode === 200 || response.statusCode === 201) {
      // Nếu có payment_url thì redirect đến trang thanh toán
      if (response.data.payment_url) {
        // Lưu booking info trước khi redirect
        bookingStore.setBookingResult({
          booking_id: response.data.booking_id,
          order_code: response.data.order_code,
          total_amount: totalAmount.value,
          payment_amount: paymentAmount.value,
          payment_option: paymentOption.value,
        });

        // Redirect đến trang thanh toán PayOS
        window.location.href = response.data.payment_url;
      } else {
        // Trường hợp không có payment_url (không bình thường với bank_transfer)
        error.value = 'Không nhận được link thanh toán';
      }
    } else {
      error.value = response.message || 'Đặt phòng thất bại';
      console.error('Lỗi đặt phòng:', response);
    }
  } catch (e: any) {
    console.error('Lỗi khi đặt phòng:', e);
    console.error('Chi tiết lỗi:', e.data);
    error.value = e.data?.message || e.message || 'Đã có lỗi xảy ra khi đặt phòng';
  } finally {
    loading.value = false;
  }
};

// Redirect if no booking data
onMounted(() => {
  if (!bookingStore.hasBookingData) {
    router.push('/rooms');
  }
});

useHead({
  title: 'Xác nhận đặt phòng',
});

definePageMeta({
  keepalive: false,
});
</script>
