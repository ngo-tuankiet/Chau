<template>
  <div class="py-12 bg-gray-50 min-h-screen">
    <div class="container-custom">
      <div v-if="room" class="max-w-5xl mx-auto">
        <!-- Image Gallery -->
        <div class="mb-8">
          <img 
            :src="selectedImage" 
            :alt="room.type_name"
            class="w-full h-[500px] object-cover rounded-lg shadow-lg mb-4"
          />
          <div class="grid grid-cols-4 gap-4">
            <img 
              v-for="(image, idx) in room.images" 
              :key="idx"
              :src="image.image_url" 
              :alt="`${room.type_name} ${idx + 1}`"
              class="h-24 object-cover rounded-lg cursor-pointer hover:opacity-75 transition"
              :class="{ 'ring-4 ring-primary-600': selectedImage === image.image_url }"
              @click="selectedImage = image.image_url"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Room Details -->
          <div class="lg:col-span-2">
            <div class="card p-8">
              <h1 class="text-4xl font-bold mb-4">{{ room.type_name }}</h1>
              <p class="text-gray-600 text-lg mb-6">{{ room.description }}</p>

              <div class="grid grid-cols-2 gap-4 mb-8">
                <div class="flex items-center text-gray-700">
                  <Icon name="mdi:account-group" class="text-2xl mr-2 text-primary-600" />
                  <span>Tối đa {{ room.max_occupancy }} người</span>
                </div>
                <div class="flex items-center text-gray-700">
                  <Icon name="mdi:account" class="text-2xl mr-2 text-primary-600" />
                  <span>{{ room.max_adult }} người lớn</span>
                </div>
                <div class="flex items-center text-gray-700">
                  <Icon name="mdi:baby-face" class="text-2xl mr-2 text-primary-600" />
                  <span>{{ room.max_children }} trẻ em</span>
                </div>
                <div class="flex items-center text-gray-700">
                  <Icon name="mdi:currency-usd" class="text-2xl mr-2 text-primary-600" />
                  <span class="font-semibold text-primary-600">{{ formatPrice(room.base_price) }}/đêm</span>
                </div>
              </div>

              <h2 class="text-2xl font-bold mb-4">Tiện ích</h2>
              <div class="grid grid-cols-2 gap-3 mb-8">
                <div 
                  v-for="service in room.services" 
                  :key="service.service_name"
                  class="flex items-center text-gray-700"
                >
                  <Icon name="mdi:check-circle" class="text-green-500 mr-2" />
                  <span>{{ service.service_name }}</span>
                </div>
              </div>

              <h2 class="text-2xl font-bold mb-4">Mô tả chi tiết</h2>
              <p class="text-gray-600 leading-relaxed">
                Phòng được trang bị đầy đủ tiện nghi hiện đại, giường king size êm ái, 
                phòng tắm riêng với bồn tắm nằm và vòi sen massage. 
                View nhìn ra thành phố hoặc biển tuyệt đẹp. 
                Không gian sang trọng, thoáng mát, lý tưởng cho kỳ nghỉ của bạn.
              </p>
            </div>
          </div>

          <!-- Booking Card -->
          <div class="lg:col-span-1">
            <div class="card p-6 sticky top-4">
              <div class="text-center mb-6">
                <div class="text-4xl font-bold text-primary-600">
                  {{ formatPrice(room.base_price) }}
                </div>
                <div class="text-gray-600">/ đêm</div>
              </div>

              <form @submit.prevent="handleBooking" class="space-y-4">
                <div>
                  <label class="block text-sm font-medium mb-1">Ngày nhận phòng</label>
                  <input 
                    v-model="checkIn" 
                    type="date" 
                    class="input"
                    :min="minDate"
                    required
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium mb-1">Ngày trả phòng</label>
                  <input 
                    v-model="checkOut" 
                    type="date" 
                    class="input"
                    :min="checkIn || minDate"
                    required
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium mb-1">Số lượng phòng</label>
                  <input 
                    v-model.number="quantity" 
                    type="number" 
                    class="input"
                    min="1"
                    max="5"
                    required
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium mb-1">Người lớn</label>
                  <input 
                    v-model.number="adults" 
                    type="number" 
                    class="input"
                    min="1"
                    :max="room.max_adult"
                    required
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium mb-1">Trẻ em</label>
                  <input 
                    v-model.number="children" 
                    type="number" 
                    class="input"
                    min="0"
                    :max="room.max_children"
                  />
                </div>

                <div v-if="totalNights > 0" class="bg-gray-100 p-4 rounded-lg">
                  <div class="flex justify-between mb-2">
                    <span>{{ formatPrice(room.base_price) }} x {{ totalNights }} đêm x {{ quantity }} phòng</span>
                  </div>
                  <div class="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Tổng cộng:</span>
                    <span class="text-primary-600">{{ formatPrice(totalPrice) }}</span>
                  </div>
                </div>

                <button type="submit" class="btn btn-primary w-full">
                  Đặt phòng ngay
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading/Not Found -->
      <div v-else class="text-center py-16">
        <p class="text-gray-500">Không tìm thấy thông tin phòng</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const api = useApi();
const bookingStore = useBookingStore();

const roomId = Number(route.params.id);
const room = ref<any>(null);
const loading = ref(true);

const selectedImage = ref('');

const getLocalDateStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const checkIn = ref((route.query.checkIn as string) || getLocalDateStr(0));
const checkOut = ref((route.query.checkOut as string) || getLocalDateStr(1));
const quantity = ref(Number(route.query.quantity) || 1);
const adults = ref(Number(route.query.adults) || 2);
const children = ref(route.query.children !== undefined ? Number(route.query.children) : 0);

// Fetch room details từ API
const fetchRoomDetails = async () => {
  loading.value = true;
  try {
    const response = await api.getRoomTypeById(roomId);
    if (response.statusCode === 200) {
      room.value = response.data;
      
      // Map room_type_images to images and add full URL
      if (room.value.room_type_images) {
        room.value.images = room.value.room_type_images;
      }
      
      // Add full URL to images
      if (room.value.images && room.value.images.length > 0) {
        room.value.images = room.value.images.map((img: any) => ({
          ...img,
          image_url: img.image_url.startsWith('http') ? img.image_url : `http://localhost:3000${img.image_url}`
        }));
        
        // Set selected image to primary or first image
        const primaryImg = room.value.images.find((img: any) => img.is_primary === true || img.is_primary === 1);
        selectedImage.value = primaryImg?.image_url || room.value.images[0]?.image_url;
      }
    }
  } catch (error) {
    console.error('Lỗi khi tải chi tiết phòng:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchRoomDetails();
});

const minDate = computed(() => getLocalDateStr(0));

const totalNights = computed(() => {
  if (!checkIn.value || !checkOut.value) return 0;
  const start = new Date(checkIn.value);
  const end = new Date(checkOut.value);
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
});

const totalPrice = computed(() => {
  if (!room.value) return 0;
  return room.value.base_price * totalNights.value * quantity.value;
});

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const handleBooking = async () => {
  if (!room.value || !checkIn.value || !checkOut.value) {
    alert('Vui lòng điền đầy đủ thông tin');
    return;
  }

  // Lưu thông tin tìm kiếm vào store
  bookingStore.setSearchParams(checkIn.value, checkOut.value, adults.value, children.value);
  
  // Lưu room đã chọn
  bookingStore.rooms = [{
    room_type_id: room.value.room_type_id,
    quantity: quantity.value,
  }];

  // Gọi API preview để tính giá
  try {
    const previewData = {
      check_in_date: checkIn.value,
      check_out_date: checkOut.value,
      adult: adults.value,
      children: children.value,
      rooms: [{
        room_type_id: room.value.room_type_id,
        quantity: quantity.value,
        services: [], // User chưa chọn services
        promotions: [], // User chưa chọn promotions
      }],
    };

    console.log('Gọi API preview với data:', previewData);
    const response = await api.previewBooking(previewData);
    
    if (response.statusCode === 200) {
      // Lưu preview data vào store
      bookingStore.setPreviewData(response.data);
      
      // Chuyển đến trang preview
      router.push('/booking/preview');
    } else {
      alert(response.message || 'Không thể tạo preview đặt phòng');
    }
  } catch (error: any) {
    console.error('Lỗi khi gọi API preview:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra');
  }
};

useHead({
  title: room.value?.type_name || 'Chi tiết phòng',
});
</script>
