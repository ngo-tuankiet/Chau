<template>
  <div class="py-12 bg-gray-50 min-h-screen">
    <div class="container-custom">
      <h1 class="text-4xl font-bold mb-8">Danh sách phòng</h1>

      <!-- Filter Section -->
      <div class="card p-6 mb-8">
        <SearchBox :show-title="false" />
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-16">
        <Icon name="mdi:loading" class="text-6xl text-primary-600 mb-4 animate-spin" />
        <p class="text-gray-600">Đang tải danh sách phòng...</p>
      </div>

      <!-- Room Types Grid -->
      <div v-else-if="roomTypes.length > 0" class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <RoomCard 
          v-for="room in roomTypes" 
          :key="room.room_type_id"
          :room="room"
        />
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-16">
        <Icon name="mdi:bed-empty" class="text-6xl text-gray-400 mb-4" />
        <h3 class="text-2xl font-semibold text-gray-600 mb-2">Không tìm thấy phòng phù hợp</h3>
        <p class="text-gray-500">Vui lòng thử lại với các tiêu chí khác</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const api = useApi();

const roomTypes = ref<any[]>([]);
const loading = ref(false);

// Lấy params từ URL
const checkIn = computed(() => route.query.checkIn as string || '');
const checkOut = computed(() => route.query.checkOut as string || '');
const adults = computed(() => Number(route.query.adults) || 2);
const children = computed(() => Number(route.query.children) || 0);
const quantity = computed(() => Number(route.query.quantity) || 1);

// Fetch room types khi component mount hoặc query thay đổi
const fetchRoomTypes = async () => {
  loading.value = true;
  try {
    let response: any;
    
    // Nếu có đủ params thì search, không thì lấy tất cả
    if (checkIn.value && checkOut.value) {
      response = await api.searchRoomTypes({
        check_in_date: checkIn.value,
        check_out_date: checkOut.value,
        adult: adults.value,
        children: children.value,
        quantity: quantity.value,
      });
    } else {
      response = await api.getAllRoomTypes();
    }

    if (response.statusCode === 200) {
      // Handle cả 2 format: { data: [...] } hoặc { data: { room_types: [...] } }
      if (Array.isArray(response.data)) {
        roomTypes.value = response.data;
      } else if (response.data?.room_types) {
        roomTypes.value = response.data.room_types;
      } else {
        roomTypes.value = [];
      }
      
      // Map room_type_images to images for consistency
      roomTypes.value = roomTypes.value.map(room => ({
        ...room,
        images: room.room_type_images || room.images || []
      }));
      
      console.log('Đã tải được', roomTypes.value.length, 'loại phòng');
    }
  } catch (error: any) {
    console.error('Lỗi khi tải danh sách phòng:', error);
    roomTypes.value = [];
  } finally {
    loading.value = false;
  }
};

// Watch route query changes
watch(
  () => route.query,
  () => {
    fetchRoomTypes();
  },
  { immediate: true }
);

useHead({
  title: 'Danh sách phòng',
});
</script>
