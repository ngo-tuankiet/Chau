<template>
  <div>
    <div class="flex justify-between items-center mb-8">
        <h1 class="text-3xl font-bold">Quản lý đặt phòng</h1>
        <div class="flex gap-3">
          <select v-model="filterStatus" class="input w-48">
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Chờ xác nhận</option>
            <option value="confirmed">Đã xác nhận</option>
            <option value="checked_in">Đã nhận phòng</option>
            <option value="checked_out">Đã trả phòng</option>
            <option value="cancelled">Đã hủy</option>
          </select>
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Tìm theo tên, email, SĐT..." 
            class="input w-64"
          />
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div class="card p-4 text-center">
          <p class="text-2xl font-bold text-yellow-600">{{ stats.pending }}</p>
          <p class="text-sm text-gray-600">Chờ xác nhận</p>
        </div>
        <div class="card p-4 text-center">
          <p class="text-2xl font-bold text-green-600">{{ stats.confirmed }}</p>
          <p class="text-sm text-gray-600">Đã xác nhận</p>
        </div>
        <div class="card p-4 text-center">
          <p class="text-2xl font-bold text-blue-600">{{ stats.checked_in }}</p>
          <p class="text-sm text-gray-600">Đã nhận phòng</p>
        </div>
        <div class="card p-4 text-center">
          <p class="text-2xl font-bold text-gray-600">{{ stats.checked_out }}</p>
          <p class="text-sm text-gray-600">Đã trả phòng</p>
        </div>
        <div class="card p-4 text-center">
          <p class="text-2xl font-bold text-red-600">{{ stats.cancelled }}</p>
          <p class="text-sm text-gray-600">Đã hủy</p>
        </div>
      </div>

      <!-- Bookings Table -->
      <div class="card p-6">
        <div v-if="loading" class="text-center py-12">
          <Icon name="mdi:loading" class="text-4xl animate-spin text-primary-600" />
          <p class="text-gray-600 mt-2">Đang tải...</p>
        </div>

        <div v-else-if="error" class="text-center py-12">
          <Icon name="mdi:alert-circle" class="text-4xl text-red-600" />
          <p class="text-red-600 mt-2">{{ error }}</p>
        </div>

        <div v-else>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Mã booking</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Khách hàng</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Phòng</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Check-in</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Check-out</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Tổng tiền</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Thanh toán</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Trạng thái</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="booking in filteredBookings" :key="booking.booking_id" class="hover:bg-gray-50">
                  <td class="px-4 py-3 font-medium">#{{ booking.booking_id }}</td>
                  <td class="px-4 py-3">
                    <div>
                      <p class="font-medium">{{ booking.guest_first_name }} {{ booking.guest_last_name }}</p>
                      <p class="text-sm text-gray-600">{{ booking.guest_email }}</p>
                      <p class="text-sm text-gray-600">{{ booking.guest_phone }}</p>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <span class="font-medium">{{ booking.room_number }}</span>
                  </td>
                  <td class="px-4 py-3">{{ formatDate(booking.check_in_date) }}</td>
                  <td class="px-4 py-3">{{ formatDate(booking.check_out_date) }}</td>
                  <td class="px-4 py-3 font-semibold">{{ formatPrice(booking.total_price) }}</td>
                  <td class="px-4 py-3">
                    <div class="text-xs">
                      <span 
                        v-if="booking.order?.payment_method === 'online'"
                        class="px-2 py-1 bg-blue-100 text-blue-800 rounded-full font-medium"
                      >
                        Online {{ booking.order?.payment_percentage }}%
                      </span>
                      <span 
                        v-else
                        class="px-2 py-1 bg-gray-100 text-gray-800 rounded-full font-medium"
                      >
                        Tại khách sạn
                      </span>
                      <div v-if="booking.order" class="mt-1">
                        <select 
                          v-model="booking.order.payment_status" 
                          @change="updatePaymentStatus(booking)"
                          class="text-xs px-2 py-1 rounded border font-medium"
                          :class="{
                            'bg-green-100 text-green-800 border-green-300': booking.order.payment_status === 'paid',
                            'bg-yellow-100 text-yellow-800 border-yellow-300': booking.order.payment_status === 'pending',
                            'bg-red-100 text-red-800 border-red-300': booking.order.payment_status === 'failed'
                          }"
                        >
                          <option value="pending">Chờ thanh toán</option>
                          <option value="paid">Đã thanh toán</option>
                          <option value="failed">Thanh toán thất bại</option>
                        </select>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <select 
                      v-model="booking.booking_status" 
                      @change="updateBookingStatus(booking)"
                      class="text-xs px-2 py-1 rounded border"
                      :class="getStatusClass(booking.booking_status)"
                    >
                      <option value="pending">Chờ xác nhận</option>
                      <option value="confirmed">Đã xác nhận</option>
                      <option value="checked_in">Đã nhận phòng</option>
                      <option value="checked_out">Đã trả phòng</option>
                      <option value="cancelled">Đã hủy</option>
                    </select>
                  </td>
                  <td class="px-4 py-3">
                    <button 
                      @click="viewBookingDetail(booking)" 
                      class="text-primary-600 hover:text-primary-800"
                      title="Xem chi tiết"
                    >
                      <Icon name="mdi:eye" class="text-xl" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="filteredBookings.length === 0" class="text-center py-12">
            <Icon name="mdi:calendar-remove" class="text-6xl text-gray-300" />
            <p class="text-gray-500 mt-4">Không tìm thấy đặt phòng nào</p>
          </div>
        </div>
      </div>

      <!-- Booking Detail Modal -->
      <div v-if="selectedBooking" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="selectedBooking = null">
        <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" @click.stop>
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold">Chi tiết đặt phòng #{{ selectedBooking.booking_id }}</h2>
            <button @click="selectedBooking = null" class="text-gray-500 hover:text-gray-700">
              <Icon name="mdi:close" class="text-2xl" />
            </button>
          </div>

          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-gray-600">Khách hàng</p>
                <p class="font-semibold">{{ selectedBooking.guest_first_name }} {{ selectedBooking.guest_last_name }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Email</p>
                <p class="font-semibold">{{ selectedBooking.guest_email }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Số điện thoại</p>
                <p class="font-semibold">{{ selectedBooking.guest_phone }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Phòng</p>
                <p class="font-semibold">{{ selectedBooking.room_number }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Check-in</p>
                <p class="font-semibold">{{ formatDate(selectedBooking.check_in_date) }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Check-out</p>
                <p class="font-semibold">{{ formatDate(selectedBooking.check_out_date) }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Số người lớn</p>
                <p class="font-semibold">{{ selectedBooking.adults }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Số trẻ em</p>
                <p class="font-semibold">{{ selectedBooking.children }}</p>
              </div>
            </div>

            <div v-if="selectedBooking.special_requests">
              <p class="text-sm text-gray-600">Yêu cầu đặc biệt</p>
              <p class="font-medium">{{ selectedBooking.special_requests }}</p>
            </div>

            <div class="border-t pt-4">
              <h3 class="font-bold mb-3">Thông tin thanh toán</h3>
              <div class="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <p class="text-sm text-gray-600">Hình thức thanh toán</p>
                  <p class="font-semibold">
                    <span 
                      v-if="selectedBooking.order?.payment_method === 'online'"
                      class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      Thanh toán online {{ selectedBooking.order?.payment_percentage }}%
                    </span>
                    <span 
                      v-else
                      class="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm"
                    >
                      Thanh toán tại khách sạn
                    </span>
                  </p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">Trạng thái thanh toán</p>
                  <p class="font-semibold">
                    <span 
                      class="px-3 py-1 rounded-full text-sm"
                      :class="{
                        'bg-green-100 text-green-800': selectedBooking.order?.payment_status === 'paid',
                        'bg-yellow-100 text-yellow-800': selectedBooking.order?.payment_status === 'pending',
                        'bg-red-100 text-red-800': selectedBooking.order?.payment_status === 'failed'
                      }"
                    >
                      {{ getPaymentStatusText(selectedBooking.order?.payment_status) }}
                    </span>
                  </p>
                </div>
              </div>
              <div v-if="selectedBooking.order?.payment_method === 'online'" class="bg-blue-50 p-3 rounded mb-3">
                <div class="text-sm space-y-1">
                  <div class="flex justify-between">
                    <span class="text-gray-600">Đã thanh toán online:</span>
                    <span class="font-semibold text-blue-700">
                      {{ formatPrice(selectedBooking.total_price * (selectedBooking.order.payment_percentage / 100)) }}
                    </span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Còn lại thanh toán tại khách sạn:</span>
                    <span class="font-semibold text-orange-700">
                      {{ formatPrice(selectedBooking.total_price * (1 - selectedBooking.order.payment_percentage / 100)) }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="border-t pt-3">
                <p class="text-sm text-gray-600">Tổng tiền</p>
                <p class="text-2xl font-bold text-primary-600">{{ formatPrice(selectedBooking.total_price) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Booking Detail Modal -->
    <BookingDetailModal 
      :show="showDetailModal"
      :booking="selectedBooking"
      @close="closeDetailModal"
      @refresh="handleRefresh"
    />
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'admin',
});

const searchQuery = ref('');
const filterStatus = ref('');
const loading = ref(true);
const error = ref('');
const bookings = ref<any[]>([]);
const selectedBooking = ref<any>(null);
const showDetailModal = ref(false);

watch(filterStatus, () => {
  fetchBookings();
});

const stats = computed(() => {
  return {
    pending: bookings.value.filter(b => b.booking_status === 'pending').length,
    confirmed: bookings.value.filter(b => b.booking_status === 'confirmed').length,
    checked_in: bookings.value.filter(b => b.booking_status === 'checked_in').length,
    checked_out: bookings.value.filter(b => b.booking_status === 'checked_out').length,
    cancelled: bookings.value.filter(b => b.booking_status === 'cancelled').length,
  };
});

const filteredBookings = computed(() => {
  let result = bookings.value;

  if (filterStatus.value) {
    result = result.filter(b => b.booking_status === filterStatus.value);
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(b => 
      b.guest_first_name.toLowerCase().includes(query) ||
      b.guest_last_name.toLowerCase().includes(query) ||
      b.guest_email.toLowerCase().includes(query) ||
      b.guest_phone.includes(query)
    );
  }

  return result;
});

const fetchBookings = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    const authStore = useAuthStore();
    
   
    
    if (!authStore.token) {
      error.value = 'Không tìm thấy token xác thực. Vui lòng đăng nhập lại.';
      loading.value = false;
      return;
    }
    
    const api = useApi();
    const response: any = await api.getAllBookings(filterStatus.value);
    
    if (response.statusCode === 200) {
      bookings.value = response.data.map((b: any) => ({
        booking_id: b.booking_id,
        guest_first_name: b.user?.first_name || 'N/A',
        guest_last_name: b.user?.last_name || '',
        guest_email: b.user?.email || 'N/A',
        guest_phone: b.user?.phone_number || 'N/A',
        room_number: b.room?.room_number || 'N/A',
        room_type_name: b.room?.room_type?.room_type_name || 'N/A',
        check_in_date: b.check_in_date,
        check_out_date: b.check_out_date,
        adults: b.adults,
        children: b.children,
        total_price: b.total_price,
        booking_status: b.booking_status,
        special_requests: b.special_requests,
        services: b.booking_services || [],
        order: b.order || null,
      }));
    } else {
      error.value = response.message || 'Lỗi khi tải dữ liệu';
    }
  } catch (e: any) {
    console.error('Error fetching bookings:', e);
    error.value = e.data?.message || e.message || 'Lỗi khi tải dữ liệu';
  } finally {
    loading.value = false;
  }
};

const updateBookingStatus = async (booking: any) => {
  try {
    const api = useApi();
    const response: any = await api.updateBookingStatus(booking.booking_id, booking.booking_status);
    
    if (response.statusCode === 200) {
      // Update successful
      await fetchBookings(); // Refresh list
    } else {
      alert(response.message || 'Lỗi khi cập nhật trạng thái');
      await fetchBookings(); // Refresh to restore original status
    }
  } catch (e: any) {
    console.error('Error updating status:', e);
    alert(e.data?.message || 'Lỗi khi cập nhật trạng thái');
    await fetchBookings(); // Refresh to restore original status
  }
};

const updatePaymentStatus = async (booking: any) => {
  try {
    const api = useApi();
    const response: any = await api.updatePaymentStatus(booking.booking_id, booking.order.payment_status);
    
    if (response.statusCode === 200) {
      // Update successful
      await fetchBookings(); // Refresh list
    } else {
      alert(response.message || 'Lỗi khi cập nhật trạng thái thanh toán');
      await fetchBookings(); // Refresh to restore original status
    }
  } catch (e: any) {
    console.error('Error updating payment status:', e);
    alert(e.data?.message || 'Lỗi khi cập nhật trạng thái thanh toán');
    await fetchBookings(); // Refresh to restore original status
  }
};

const viewBookingDetail = (booking: any) => {
  selectedBooking.value = booking;
  showDetailModal.value = true;
};

const closeDetailModal = () => {
  showDetailModal.value = false;
  selectedBooking.value = null;
};

const handleRefresh = async () => {
  await fetchBookings();
  // Reload selected booking to get updated total_price
  if (selectedBooking.value) {
    const updatedBooking = bookings.value.find(b => b.booking_id === selectedBooking.value.booking_id);
    if (updatedBooking) {
      selectedBooking.value = updatedBooking;
    }
  }
};

const getStatusClass = (status: string) => {
  const classes: any = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    confirmed: 'bg-green-100 text-green-800 border-green-300',
    checked_in: 'bg-blue-100 text-blue-800 border-blue-300',
    checked_out: 'bg-gray-100 text-gray-800 border-gray-300',
    cancelled: 'bg-red-100 text-red-800 border-red-300',
  };
  return classes[status] || '';
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('vi-VN');
};

const getPaymentStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    paid: 'Đã thanh toán',
    pending: 'Chờ thanh toán',
    failed: 'Thanh toán thất bại',
  };
  return statusMap[status] || 'Chưa rõ';
};

onMounted(() => {
  fetchBookings();
});

useHead({
  title: 'Quản lý đặt phòng - Admin',
});
</script>
