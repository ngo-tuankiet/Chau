<template>
  <div>
    <!-- Hero Section -->
<section 
      class="relative h-[450px] md:h-[500px] bg-cover bg-center flex items-center justify-center" 
      style="background-image: url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920')"
    >
      <div class="absolute inset-0 bg-black bg-opacity-50"></div>
      <div class="relative container-custom text-center text-white z-10">
        <h1 class="text-4xl md:text-6xl font-bold mb-4">Chào mừng đến LuxuryStay</h1>
        <p class="text-xl md:text-2xl text-gray-200">Trải nghiệm nghỉ dưỡng đẳng cấp 5 sao</p>
      </div>
    </section>

    <!-- Search Box Section (Nằm hoàn toàn ở dưới ảnh) -->
    <section class="bg-gray-50 pt-8 pb-4">
      <div class="container-custom">
        <div class="w-full max-w-5xl mx-auto shadow-md rounded-2xl bg-white p-4 md:p-6">
          <SearchBox />
        </div>
      </div>
    </section>

    <!-- Featured Rooms -->
    <section class="py-16 bg-gray-50">
      <div class="container-custom">
        <h2 class="text-3xl font-bold text-center mb-12">Phòng nổi bật</h2>
        
        <!-- Loading State -->
        <div v-if="loading" class="flex justify-center items-center py-20">
          <div class="text-center">
            <Icon name="mdi:loading" class="text-6xl text-primary-600 animate-spin mb-4" />
            <p class="text-gray-600">Đang tải dữ liệu phòng...</p>
          </div>
        </div>

        <!-- Room Cards -->
        <div v-else-if="featuredRooms.length > 0" class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <RoomCard 
            v-for="room in featuredRooms" 
            :key="room.room_type_id"
            :room="room"
          />
        </div>

        <!-- Empty State -->
        <div v-else class="text-center py-20">
          <Icon name="mdi:home-search" class="text-6xl text-gray-400 mb-4 mx-auto" />
          <p class="text-gray-600">Chưa có phòng nào để hiển thị</p>
        </div>

        <div class="text-center mt-12">
          <NuxtLink to="/rooms" class="btn btn-primary">
            Xem tất cả phòng
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="py-16">
      <div class="container-custom">
        <h2 class="text-3xl font-bold text-center mb-12">Tiện ích khách sạn</h2>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div class="text-center">
            <Icon name="mdi:wifi" class="text-6xl text-primary-600 mb-4 mx-auto" />
            <h3 class="text-xl font-semibold mb-2">Wifi Miễn Phí</h3>
            <p class="text-gray-600">Tốc độ cao, ổn định</p>
          </div>
          <div class="text-center">
            <Icon name="mdi:pool" class="text-6xl text-primary-600 mb-4 mx-auto" />
            <h3 class="text-xl font-semibold mb-2">Bể Bơi</h3>
            <p class="text-gray-600">Bể bơi vô cực view đẹp</p>
          </div>
          <div class="text-center">
            <Icon name="mdi:spa" class="text-6xl text-primary-600 mb-4 mx-auto" />
            <h3 class="text-xl font-semibold mb-2">Spa & Massage</h3>
            <p class="text-gray-600">Thư giãn tuyệt đối</p>
          </div>
          <div class="text-center">
            <Icon name="mdi:food" class="text-6xl text-primary-600 mb-4 mx-auto" />
            <h3 class="text-xl font-semibold mb-2">Nhà Hàng</h3>
            <p class="text-gray-600">Ẩm thực đẳng cấp</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section class="py-16 bg-gray-50">
      <div class="container-custom">
        <h2 class="text-3xl font-bold text-center mb-12">Đánh giá từ khách hàng</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="card p-6">
            <div class="flex items-center mb-4">
              <div class="flex text-yellow-400">
                <Icon name="mdi:star" v-for="i in 5" :key="i" />
              </div>
            </div>
            <p class="text-gray-600 mb-4">"Khách sạn tuyệt vời! Phòng rộng rãi, sạch sẽ và view đẹp. Nhân viên nhiệt tình, chu đáo."</p>
            <p class="font-semibold">- Nguyễn Văn A</p>
          </div>
          <div class="card p-6">
            <div class="flex items-center mb-4">
              <div class="flex text-yellow-400">
                <Icon name="mdi:star" v-for="i in 5" :key="i" />
              </div>
            </div>
            <p class="text-gray-600 mb-4">"Dịch vụ tuyệt vời, đồ ăn ngon. Gia đình tôi rất hài lòng với kỳ nghỉ này."</p>
            <p class="font-semibold">- Trần Thị B</p>
          </div>
          <div class="card p-6">
            <div class="flex items-center mb-4">
              <div class="flex text-yellow-400">
                <Icon name="mdi:star" v-for="i in 5" :key="i" />
              </div>
            </div>
            <p class="text-gray-600 mb-4">"Vị trí thuận tiện, giá cả hợp lý. Chắc chắn sẽ quay lại!"</p>
            <p class="font-semibold">- Lê Văn C</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const api = useApi();
const featuredRooms = ref<any[]>([]);
const loading = ref(true);

// Fetch room types từ API
const fetchRoomTypes = async () => {
  loading.value = true;
  try {
    const response = await api.getAllRoomTypes();
    if (response.statusCode === 200) {
      // Lấy 3 phòng đầu tiên làm featured
      featuredRooms.value = response.data.slice(0, 3);
    }
  } catch (error) {
    console.error('Error fetching room types:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchRoomTypes();
});

useHead({
  title: 'Trang chủ - LuxuryStay',
});
</script>
