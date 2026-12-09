<template>
  <div class="py-12 bg-gray-50 min-h-screen">
    <div class="container-custom">
      <h1 class="text-4xl font-bold mb-8">Tài khoản của tôi</h1>

      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <!-- Sidebar -->
        <div class="lg:col-span-1">
          <div class="card p-6">
            <div class="text-center mb-6">
              <div class="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="mdi:account" class="text-5xl text-primary-600" />
              </div>
              <h3 class="font-bold text-xl">{{ authStore.fullName }}</h3>
              <p class="text-gray-600 text-sm">{{ authStore.user?.email }}</p>
            </div>

            <nav class="space-y-2">
              <button 
                @click="activeTab = 'bookings'"
                class="w-full text-left px-4 py-3 rounded-lg transition"
                :class="activeTab === 'bookings' ? 'bg-primary-50 text-primary-600 font-medium' : 'hover:bg-gray-100'"
              >
                <Icon name="mdi:calendar-check" class="mr-2" />
                Lịch sử đặt phòng
              </button>
              <button 
                @click="activeTab = 'profile'"
                class="w-full text-left px-4 py-3 rounded-lg transition"
                :class="activeTab === 'profile' ? 'bg-primary-50 text-primary-600 font-medium' : 'hover:bg-gray-100'"
              >
                <Icon name="mdi:account-edit" class="mr-2" />
                Thông tin cá nhân
              </button>
              <button 
                @click="activeTab = 'password'"
                class="w-full text-left px-4 py-3 rounded-lg transition"
                :class="activeTab === 'password' ? 'bg-primary-50 text-primary-600 font-medium' : 'hover:bg-gray-100'"
              >
                <Icon name="mdi:lock-reset" class="mr-2" />
                Đổi mật khẩu
              </button>
            </nav>
          </div>
        </div>

        <!-- Content -->
        <div class="lg:col-span-3">
          <!-- Bookings Tab -->
          <div v-if="activeTab === 'bookings'">
            <div class="card p-6">
              <h2 class="text-2xl font-bold mb-6">Lịch sử đặt phòng</h2>
              
              <div v-if="loadingBookings" class="text-center py-12">
                <Icon name="mdi:loading" class="text-4xl animate-spin text-primary-600" />
                <p class="text-gray-600 mt-2">Đang tải...</p>
              </div>

              <div v-else-if="bookings.length > 0" class="space-y-4">
                <div 
                  v-for="booking in bookings" 
                  :key="booking.booking_id"
                  class="border rounded-lg p-6 hover:shadow-md transition"
                >
                  <div class="flex justify-between items-start mb-4">
                    <div>
                      <h3 class="text-xl font-bold">Mã đặt phòng: #{{ booking.booking_id }}</h3>
                      <p class="text-gray-600">{{ formatDate(booking.created_at) }}</p>
                      <p class="text-sm text-gray-500 mt-1">
                        Phòng: {{ booking.room?.room_number || 'N/A' }} - {{ booking.room?.room_type?.type_name || 'N/A' }}
                      </p>
                    </div>
                    <span 
                      class="px-3 py-1 rounded-full text-sm font-medium"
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

                  <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p class="text-sm text-gray-600">Nhận phòng</p>
                      <p class="font-semibold">{{ formatDate(booking.check_in_date) }}</p>
                    </div>
                    <div>
                      <p class="text-sm text-gray-600">Trả phòng</p>
                      <p class="font-semibold">{{ formatDate(booking.check_out_date) }}</p>
                    </div>
                    <div>
                      <p class="text-sm text-gray-600">Khách</p>
                      <p class="font-semibold">{{ booking.adults }} người lớn, {{ booking.children }} trẻ em</p>
                    </div>
                    <div>
                      <p class="text-sm text-gray-600">Tổng tiền</p>
                      <p class="font-semibold text-primary-600">{{ formatPrice(booking.total_price) }}</p>
                    </div>
                  </div>

                  <div class="flex gap-2">
                    <button 
                      @click="viewBookingDetail(booking.booking_id)" 
                      class="btn btn-secondary btn-sm"
                    >
                      Xem chi tiết
                    </button>
                    <button 
                      v-if="booking.booking_status === 'pending'" 
                      @click="handleCancelBooking(booking.booking_id)"
                      class="btn btn-outline btn-sm"
                      :disabled="cancellingBookingId === booking.booking_id"
                    >
                      <span v-if="cancellingBookingId === booking.booking_id">Đang hủy...</span>
                      <span v-else>Hủy đặt phòng</span>
                    </button>
                  </div>
                </div>
              </div>

              <div v-else class="text-center py-12">
                <Icon name="mdi:calendar-blank" class="text-6xl text-gray-400 mb-4" />
                <p class="text-gray-500 mb-4">Bạn chưa có đặt phòng nào</p>
                <NuxtLink to="/rooms" class="btn btn-primary">
                  Đặt phòng ngay
                </NuxtLink>
              </div>
            </div>
          </div>

          <!-- Profile Tab -->
          <div v-if="activeTab === 'profile'">
            <div class="card p-6">
              <h2 class="text-2xl font-bold mb-6">Thông tin cá nhân</h2>
              <form @submit.prevent="handleUpdateProfile" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium mb-1">Họ</label>
                    <input 
                      v-model="profileForm.last_name" 
                      type="text" 
                      class="input"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium mb-1">Tên</label>
                    <input 
                      v-model="profileForm.first_name" 
                      type="text" 
                      class="input"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-medium mb-1">Email</label>
                  <input 
                    v-model="profileForm.email" 
                    type="email" 
                    class="input"
                    disabled
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium mb-1">Số điện thoại</label>
                  <input 
                    v-model="profileForm.phone" 
                    type="tel" 
                    class="input"
                  />
                </div>

                <button type="submit" class="btn btn-primary">
                  Cập nhật thông tin
                </button>
              </form>
            </div>
          </div>

          <!-- Password Tab -->
          <div v-if="activeTab === 'password'">
            <div class="card p-6">
              <h2 class="text-2xl font-bold mb-6">Đổi mật khẩu</h2>
              <form @submit.prevent="handleChangePassword" class="space-y-4">
                <div>
                  <label class="block text-sm font-medium mb-1">Mật khẩu hiện tại</label>
                  <input 
                    v-model="passwordForm.currentPassword" 
                    type="password" 
                    class="input"
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium mb-1">Mật khẩu mới</label>
                  <input 
                    v-model="passwordForm.newPassword" 
                    type="password" 
                    class="input"
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium mb-1">Xác nhận mật khẩu mới</label>
                  <input 
                    v-model="passwordForm.confirmPassword" 
                    type="password" 
                    class="input"
                  />
                </div>

                <button type="submit" class="btn btn-primary">
                  Đổi mật khẩu
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore();
const router = useRouter();
const api = useApi();

const activeTab = ref('bookings');
const bookings = ref<any[]>([]);
const loadingBookings = ref(false);
const cancellingBookingId = ref<number | null>(null);

const profileForm = reactive({
  first_name: authStore.user?.first_name || '',
  last_name: authStore.user?.last_name || '',
  email: authStore.user?.email || '',
  phone: authStore.user?.phone || '',
});

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

// Fetch user bookings
const fetchBookings = async () => {
  loadingBookings.value = true;
  try {
    const response = await api.getMyBookings();
    if (response.statusCode === 200) {
      bookings.value = response.data || [];
    }
  } catch (error) {
    console.error('Error fetching bookings:', error);
  } finally {
    loadingBookings.value = false;
  }
};

// View booking detail
const viewBookingDetail = (bookingId: number) => {
  router.push(`/booking/detail/${bookingId}`);
};

// Cancel booking
const handleCancelBooking = async (bookingId: number) => {
  if (!confirm('Bạn có chắc chắn muốn hủy đặt phòng này?')) {
    return;
  }

  cancellingBookingId.value = bookingId;
  try {
    const response = await api.cancelMyBooking(bookingId);
    if (response.statusCode === 200) {
      alert('Hủy đặt phòng thành công!');
      await fetchBookings(); // Refresh list
    } else {
      alert(response.message || 'Hủy đặt phòng thất bại');
    }
  } catch (error: any) {
    console.error('Error cancelling booking:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra');
  } finally {
    cancellingBookingId.value = null;
  }
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('vi-VN');
};

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    cancelled: 'Đã hủy',
    completed: 'Hoàn thành',
    checked_in: 'Đã nhận phòng',
    checked_out: 'Đã trả phòng',
  };
  return statusMap[status] || status;
};

const handleUpdateProfile = async () => {
  // Mock update
  alert('Cập nhật thông tin thành công!');
};

const handleChangePassword = async () => {
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    alert('Mật khẩu xác nhận không khớp!');
    return;
  }
  // Mock update
  alert('Đổi mật khẩu thành công!');
  passwordForm.currentPassword = '';
  passwordForm.newPassword = '';
  passwordForm.confirmPassword = '';
};

// Watch for tab changes to refetch data
watch(activeTab, (newTab) => {
  if (newTab === 'bookings') {
    fetchBookings();
  }
});

// Redirect if not authenticated & fetch bookings on mount
onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/auth/login');
  } else {
    fetchBookings();
  }
});

useHead({
  title: 'Tài khoản',
});

definePageMeta({
  keepalive: false,
});
</script>

<style scoped>
.btn-sm {
  @apply px-3 py-1 text-sm;
}
</style>
