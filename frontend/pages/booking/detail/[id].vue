<template>
  <div class="py-12 bg-gray-50 min-h-screen">
    <div class="container-custom max-w-4xl">
      <button @click="router.back()" class="btn btn-secondary mb-6">
        <Icon name="mdi:arrow-left" class="mr-2" />
        Quay lại
      </button>

      <div v-if="loading" class="card p-12 text-center">
        <Icon name="mdi:loading" class="text-6xl animate-spin text-primary-600 mx-auto mb-4" />
        <p class="text-gray-600">Đang tải thông tin đặt phòng...</p>
      </div>

      <div v-else-if="error" class="card p-12 text-center">
        <Icon name="mdi:alert-circle" class="text-6xl text-red-500 mx-auto mb-4" />
        <p class="text-red-600 mb-4">{{ error }}</p>
        <button @click="router.push('/dashboard')" class="btn btn-primary">
          Về trang chủ
        </button>
      </div>

      <div v-else-if="booking" class="space-y-6">
        <!-- Header -->
        <div class="card p-6">
          <div class="flex justify-between items-start">
            <div>
              <h1 class="text-3xl font-bold mb-2">Chi tiết đặt phòng</h1>
              <p class="text-gray-600">Mã đặt phòng: #{{ booking.booking_id }}</p>
              <p class="text-sm text-gray-500">Ngày đặt: {{ formatDateTime(booking.created_at) }}</p>
            </div>
            <span 
              class="px-4 py-2 rounded-full text-sm font-medium"
              :class="{
                'bg-green-100 text-green-800': booking.booking_status === 'confirmed',
                'bg-yellow-100 text-yellow-800': booking.booking_status === 'pending',
                'bg-red-100 text-red-800': booking.booking_status === 'cancelled',
                'bg-blue-100 text-blue-800': booking.booking_status === 'checked_in',
                'bg-gray-100 text-gray-800': booking.booking_status === 'checked_out',
              }"
            >
              {{ getStatusText(booking.booking_status) }}
            </span>
          </div>
        </div>

        <!-- Room Info -->
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4 flex items-center">
            <Icon name="mdi:bed" class="mr-2 text-primary-600" />
            Thông tin phòng
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-600">Loại phòng</p>
              <p class="font-semibold">{{ booking.room?.room_type?.type_name || 'N/A' }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Số phòng</p>
              <p class="font-semibold">{{ booking.room?.room_number || 'N/A' }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Giá phòng/đêm</p>
              <p class="font-semibold text-primary-600">
                {{ formatPrice(booking.room?.room_type?.base_price || 0) }}
              </p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Sức chứa</p>
              <p class="font-semibold">
                {{ booking.room?.room_type?.max_adult || 0 }} người lớn, 
                {{ booking.room?.room_type?.max_children || 0 }} trẻ em
              </p>
            </div>
          </div>
        </div>

        <!-- Booking Info -->
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4 flex items-center">
            <Icon name="mdi:calendar" class="mr-2 text-primary-600" />
            Thông tin đặt phòng
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-600">Ngày nhận phòng</p>
              <p class="font-semibold">{{ formatDate(booking.check_in_date) }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Ngày trả phòng</p>
              <p class="font-semibold">{{ formatDate(booking.check_out_date) }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Số đêm</p>
              <p class="font-semibold">{{ calculateNights(booking.check_in_date, booking.check_out_date) }} đêm</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Số khách</p>
              <p class="font-semibold">{{ booking.adults }} người lớn, {{ booking.children }} trẻ em</p>
            </div>
          </div>
          
          <div v-if="booking.special_requests" class="mt-4 pt-4 border-t">
            <p class="text-sm text-gray-600 mb-1">Yêu cầu đặc biệt</p>
            <p class="font-medium">{{ booking.special_requests }}</p>
          </div>
        </div>

        <!-- Services -->
        <div v-if="booking.booking_services && booking.booking_services.length > 0" class="card p-6">
          <h2 class="text-xl font-bold mb-4 flex items-center">
            <Icon name="mdi:room-service" class="mr-2 text-primary-600" />
            Dịch vụ đã chọn
          </h2>
          <div class="space-y-2">
            <div 
              v-for="bs in booking.booking_services" 
              :key="bs.booking_service_id"
              class="flex justify-between items-center py-2 border-b last:border-0"
            >
              <div>
                <p class="font-medium">{{ bs.service?.service_name || 'N/A' }}</p>
                <p class="text-sm text-gray-600">Số lượng: {{ bs.quantity }}</p>
              </div>
              <p class="font-semibold">{{ formatPrice((bs.service?.price || 0) * bs.quantity) }}</p>
            </div>
          </div>
        </div>

        <!-- Payment Info -->
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4 flex items-center">
            <Icon name="mdi:cash" class="mr-2 text-primary-600" />
            Thông tin thanh toán
          </h2>
          <div class="space-y-3">
            <div class="flex justify-between">
              <span class="text-gray-600">Tiền phòng</span>
              <span class="font-medium">{{ formatPrice(calculateRoomPrice()) }}</span>
            </div>
            <div v-if="calculateServicesPrice() > 0" class="flex justify-between">
              <span class="text-gray-600">Dịch vụ</span>
              <span class="font-medium">{{ formatPrice(calculateServicesPrice()) }}</span>
            </div>
            <div class="flex justify-between text-lg font-bold border-t pt-3">
              <span>Tổng cộng</span>
              <span class="text-primary-600">{{ formatPrice(calculateTotalPrice()) }}</span>
            </div>
            
            <div v-if="booking.order" class="mt-4 pt-4 border-t">
              <p class="text-sm text-gray-600 mb-2">Trạng thái thanh toán</p>
              <span 
                class="px-3 py-1 rounded-full text-sm font-medium"
                :class="{
                  'bg-green-100 text-green-800': booking.order.payment_status === 'paid',
                  'bg-yellow-100 text-yellow-800': booking.order.payment_status === 'pending',
                  'bg-red-100 text-red-800': booking.order.payment_status === 'failed',
                }"
              >
                {{ getPaymentStatusText(booking.order.payment_status) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div v-if="booking.booking_status === 'pending'" class="card p-6">
          <h2 class="text-xl font-bold mb-4">Hành động</h2>
          <button 
            @click="handleCancelBooking"
            class="btn btn-outline w-full"
            :disabled="cancelling"
          >
            <Icon name="mdi:cancel" class="mr-2" />
            <span v-if="cancelling">Đang hủy...</span>
            <span v-else>Hủy đặt phòng</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const api = useApi();
const authStore = useAuthStore();

const bookingId = computed(() => parseInt(route.params.id as string));
const booking = ref<any>(null);
const loading = ref(true);
const error = ref('');
const cancelling = ref(false);

// Fetch booking detail
const fetchBookingDetail = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    const response: any = await api.getMyBookingById(bookingId.value);
    if (response.statusCode === 200) {
      booking.value = response.data;
    } else {
      error.value = response.message || 'Không tìm thấy đặt phòng';
    }
  } catch (e: any) {
    console.error('Error fetching booking:', e);
    error.value = e.data?.message || 'Đã có lỗi xảy ra';
  } finally {
    loading.value = false;
  }
};

// Cancel booking
const handleCancelBooking = async () => {
  if (!confirm('Bạn có chắc chắn muốn hủy đặt phòng này?')) {
    return;
  }

  cancelling.value = true;
  try {
    const response: any = await api.cancelMyBooking(bookingId.value);
    if (response.statusCode === 200) {
      alert('Hủy đặt phòng thành công!');
      router.push('/dashboard');
    } else {
      alert(response.message || 'Hủy đặt phòng thất bại');
    }
  } catch (e: any) {
    console.error('Error cancelling:', e);
    alert(e.data?.message || 'Đã có lỗi xảy ra');
  } finally {
    cancelling.value = false;
  }
};

// Helper functions
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('vi-VN', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString('vi-VN');
};

const calculateNights = (checkIn: string, checkOut: string) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = end.getTime() - start.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const calculateRoomPrice = () => {
  if (!booking.value) return 0;
  const nights = calculateNights(booking.value.check_in_date, booking.value.check_out_date);
  const pricePerNight = Number(booking.value.room?.room_type?.base_price || 0);
  return nights * pricePerNight;
};

const calculateServicesPrice = () => {
  if (!booking.value?.booking_services) return 0;
  return booking.value.booking_services.reduce((sum: number, bs: any) => {
    return sum + (Number(bs.service?.price || 0) * bs.quantity);
  }, 0);
};

const calculateTotalPrice = () => {
  return calculateRoomPrice() + calculateServicesPrice();
};

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    cancelled: 'Đã hủy',
    checked_in: 'Đã nhận phòng',
    checked_out: 'Đã trả phòng',
  };
  return statusMap[status] || status;
};

const getPaymentStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    paid: 'Đã thanh toán',
    pending: 'Chờ thanh toán',
    failed: 'Thanh toán thất bại',
  };
  return statusMap[status] || status;
};

// Redirect if not authenticated and fetch data on every visit
onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/auth/login');
  } else {
    fetchBookingDetail();
  }
});

// Refetch when route changes (navigating back to this page)
onBeforeRouteUpdate(() => {
  fetchBookingDetail();
});

useHead({
  title: `Chi tiết đặt phòng #${bookingId.value}`,
});

definePageMeta({
  keepalive: false,
});
</script>
