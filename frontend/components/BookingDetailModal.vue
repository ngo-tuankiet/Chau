<template>
  <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="$emit('close')">
    <div class="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
      <div class="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
        <h2 class="text-2xl font-bold">Chi tiết Booking #{{ booking.booking_id }}</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <Icon name="mdi:close" class="text-2xl" />
        </button>
      </div>

      <div class="p-6 space-y-6">
        <!-- Thông tin khách -->
        <div>
          <h3 class="text-lg font-semibold mb-3">Thông tin khách hàng</h3>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-600">Họ tên</p>
              <p class="font-medium">{{ booking.guest_first_name }} {{ booking.guest_last_name }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Email</p>
              <p class="font-medium">{{ booking.guest_email }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Số điện thoại</p>
              <p class="font-medium">{{ booking.guest_phone }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Phòng</p>
              <p class="font-medium">{{ booking.room_number }}</p>
            </div>
          </div>
        </div>

        <!-- Thông tin đặt phòng -->
        <div>
          <h3 class="text-lg font-semibold mb-3">Thông tin đặt phòng</h3>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-600">Check-in</p>
              <p class="font-medium">{{ formatDate(booking.check_in_date) }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Check-out</p>
              <p class="font-medium">{{ formatDate(booking.check_out_date) }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Số người lớn / trẻ em</p>
              <p class="font-medium">{{ booking.adults }} / {{ booking.children }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Trạng thái</p>
              <span :class="getStatusClass(booking.booking_status)" class="px-2 py-1 rounded-full text-xs font-medium">
                {{ getStatusText(booking.booking_status) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Dịch vụ -->
        <div>
          <div class="flex justify-between items-center mb-3">
            <h3 class="text-lg font-semibold">Dịch vụ</h3>
            <button 
              v-if="booking.booking_status === 'confirmed'"
              @click="showAddServiceForm = !showAddServiceForm"
              class="btn btn-primary btn-sm"
            >
              <Icon name="mdi:plus" class="mr-1" />
              Thêm dịch vụ
            </button>
          </div>

          <!-- Form thêm dịch vụ -->
          <div v-if="showAddServiceForm" class="bg-gray-50 p-4 rounded-lg mb-4">
            <form @submit.prevent="addService" class="space-y-3">
              <div class="grid grid-cols-3 gap-3">
                <div class="col-span-2">
                  <label class="block text-sm font-medium mb-1">Dịch vụ</label>
                  <select v-model="newService.service_id" required class="w-full border rounded-lg px-3 py-2">
                    <option value="">-- Chọn dịch vụ --</option>
                    <option v-for="service in availableServices" :key="service.service_id" :value="service.service_id">
                      {{ service.service_name }} - {{ formatPrice(service.price) }}
                    </option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium mb-1">Số lượng</label>
                  <input v-model.number="newService.quantity" type="number" min="1" required class="w-full border rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Ghi chú (tùy chọn)</label>
                <input v-model="newService.note" type="text" class="w-full border rounded-lg px-3 py-2" placeholder="VD: Phòng 101, 10h sáng" />
              </div>
              <div class="flex justify-end gap-2">
                <button type="button" @click="showAddServiceForm = false" class="btn btn-secondary btn-sm">Hủy</button>
                <button type="submit" class="btn btn-primary btn-sm">Thêm</button>
              </div>
            </form>
          </div>

          <!-- Danh sách dịch vụ -->
          <div v-if="bookingServices.length > 0" class="space-y-2">
            <div v-for="service in bookingServices" :key="service.booking_service_id" class="border rounded-lg p-3">
              <div class="flex justify-between items-start">
                <div class="flex-grow">
                  <p class="font-medium">{{ service.service.service_name }}</p>
                  <p class="text-sm text-gray-600">Số lượng: {{ service.quantity }} × {{ formatPrice(service.price) }}</p>
                  <p v-if="service.note" class="text-sm text-gray-500 italic">{{ service.note }}</p>
                  <p class="text-xs text-gray-400">{{ formatDateTime(service.created_at) }}</p>
                </div>
                <p class="font-semibold text-primary-600">{{ formatPrice(service.price * service.quantity) }}</p>
              </div>
            </div>
          </div>
          <p v-else class="text-gray-500 text-sm italic">Chưa có dịch vụ nào</p>
        </div>

        <!-- Thanh toán -->
        <div class="border-t pt-6">
          <h3 class="text-lg font-semibold mb-3">Thông tin thanh toán</h3>
          <div class="space-y-2">
            <div class="flex justify-between">
              <span class="text-gray-600">Tổng tiền:</span>
              <span class="font-semibold">{{ formatPrice(checkoutInfo?.total_price || booking.total_price) }}</span>
            </div>
            <div v-if="checkoutInfo" class="flex justify-between">
              <span class="text-gray-600">Đã thanh toán:</span>
              <span class="font-semibold text-green-600">{{ formatPrice(checkoutInfo.paid_amount) }}</span>
            </div>
            <div v-if="checkoutInfo && checkoutInfo.remaining_amount > 0" class="flex justify-between text-lg">
              <span class="font-semibold text-red-600">Còn lại:</span>
              <span class="font-bold text-red-600">{{ formatPrice(checkoutInfo.remaining_amount) }}</span>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex justify-end gap-3 pt-4 border-t">
          <button @click="$emit('close')" class="btn btn-secondary">Đóng</button>
          <button 
            v-if="booking.booking_status === 'confirmed' && checkoutInfo"
            @click="confirmCheckout"
            class="btn btn-primary"
          >
            <Icon name="mdi:check" class="mr-1" />
            Xác nhận Check-out
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  show: Boolean,
  booking: Object
});

const emit = defineEmits(['close', 'refresh']);

const config = useRuntimeConfig();
const apiBase = config.public.apiBase;

const showAddServiceForm = ref(false);
const bookingServices = ref([]);
const availableServices = ref([]);
const checkoutInfo = ref(null);

const newService = ref({
  service_id: '',
  quantity: 1,
  note: ''
});

// Fetch booking services
const fetchBookingServices = async () => {
  if (!props.booking?.booking_id) return;
  
  try {
    const response = await fetch(`${apiBase}/admin/bookings/${props.booking.booking_id}/services`);
    const data = await response.json();
    if (data.success || data.statusCode === 200) {
      bookingServices.value = data.data || [];
      console.log('Booking services loaded:', bookingServices.value);
    }
  } catch (error) {
    console.error('Error fetching booking services:', error);
  }
};

// Fetch available services
const fetchAvailableServices = async () => {
  try {
    const response = await fetch(`${apiBase}/admin/services`);
    const data = await response.json();
    if (data.success || data.statusCode === 200) {
      availableServices.value = data.data.filter(s => s.is_active);
    }
  } catch (error) {
    console.error('Error fetching services:', error);
  }
};

// Fetch checkout info
const fetchCheckoutInfo = async () => {
  if (!props.booking?.booking_id) return;
  
  try {
    const response = await fetch(`${apiBase}/admin/bookings/${props.booking.booking_id}/checkout-calculation`);
    const data = await response.json();
    if (data.success || data.statusCode === 200) {
      checkoutInfo.value = data.data;
      console.log('Checkout info loaded:', checkoutInfo.value);
    }
  } catch (error) {
    console.error('Error fetching checkout info:', error);
  }
};

// Add service
const addService = async () => {
  try {
    console.log('Adding service:', newService.value);
    const response = await fetch(`${apiBase}/admin/bookings/${props.booking.booking_id}/add-service`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newService.value)
    });

    const data = await response.json();
    console.log('Add service response:', data);
    
    if (data.success || data.statusCode === 200) {
      alert('Thêm dịch vụ thành công');
      newService.value = { service_id: '', quantity: 1, note: '' };
      showAddServiceForm.value = false;
      
      // Refresh data
      await Promise.all([
        fetchBookingServices(),
        fetchCheckoutInfo()
      ]);
      
      emit('refresh');
    } else {
      alert(data.message || 'Có lỗi xảy ra');
    }
  } catch (error) {
    console.error('Error adding service:', error);
    alert('Có lỗi xảy ra khi thêm dịch vụ');
  }
};

// Confirm checkout
const confirmCheckout = async () => {
  if (!confirm('Xác nhận check-out booking này?')) return;

  try {
    const response = await fetch(`${apiBase}/admin/bookings/${props.booking.booking_id}/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        payment_method: 'cash',
        paid_remaining: true
      })
    });

    const data = await response.json();
    
    if (data.success) {
      alert('Check-out thành công');
      emit('close');
      emit('refresh');
    } else {
      alert(data.message || 'Có lỗi xảy ra');
    }
  } catch (error) {
    console.error('Error confirming checkout:', error);
    alert('Có lỗi xảy ra khi check-out');
  }
};

// Helper functions
const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN');
};

const formatDateTime = (date) => {
  return new Date(date).toLocaleString('vi-VN');
};

const getStatusClass = (status) => {
  const classes = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    checked_in: 'bg-blue-100 text-blue-800',
    checked_out: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-purple-100 text-purple-800'
  };
  return classes[status] || 'bg-gray-100 text-gray-800';
};

const getStatusText = (status) => {
  const texts = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    checked_in: 'Đã nhận phòng',
    checked_out: 'Đã trả phòng',
    cancelled: 'Đã hủy',
    completed: 'Hoàn thành'
  };
  return texts[status] || status;
};

// Watch for changes
watch(() => props.show, async (newVal) => {
  if (newVal && props.booking) {
    console.log('Modal opened with booking:', props.booking.booking_id);
    await Promise.all([
      fetchBookingServices(),
      fetchAvailableServices(),
      fetchCheckoutInfo()
    ]);
  }
});
</script>
