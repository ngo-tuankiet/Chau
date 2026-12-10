<template>
  <div>
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold">Quản lý Loại phòng</h1>
      <button @click="showCreateModal = true" class="btn btn-primary">
        <Icon name="mdi:plus" class="mr-1" />
        Thêm loại phòng
      </button>
    </div>

    <!-- Room Types Grid -->
    <div v-if="loading" class="card p-12 text-center">
      <Icon name="mdi:loading" class="text-6xl animate-spin text-primary-600 mx-auto mb-4" />
      <p class="text-gray-600">Đang tải danh sách loại phòng...</p>
    </div>

    <div v-else-if="roomTypes.length === 0" class="card p-12 text-center">
      <Icon name="mdi:bed-empty" class="text-6xl text-gray-400 mx-auto mb-4" />
      <p class="text-gray-600">Chưa có loại phòng nào</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="roomType in roomTypes" :key="roomType.room_type_id" class="card">
          <img 
            :src="getImageUrl(getPrimaryImage(roomType.images)?.image_url)" 
            :alt="roomType.type_name"
            class="w-full h-48 object-cover"
          />
          <div class="p-6">
            <div class="flex justify-between items-start mb-2">
              <h3 class="text-xl font-bold">{{ roomType.type_name }}</h3>
              <span 
                class="px-2 py-1 rounded-full text-xs font-medium"
                :class="roomType.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
              >
                {{ roomType.is_active ? 'Hoạt động' : 'Tạm dừng' }}
              </span>
            </div>
            
            <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ roomType.description }}</p>
            
            <div class="space-y-2 mb-4">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Sức chứa:</span>
                <span class="font-medium">{{ roomType.max_occupancy }} người</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Người lớn:</span>
                <span class="font-medium">{{ roomType.max_adult }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Trẻ em:</span>
                <span class="font-medium">{{ roomType.max_children }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Giá:</span>
                <span class="font-bold text-primary-600">{{ formatPrice(roomType.base_price) }}</span>
              </div>
            </div>

            <div class="flex gap-2">
              <NuxtLink 
                :to="`/admin/room-type-images/${roomType.room_type_id}`"
                class="btn btn-outline flex-grow text-center"
              >
                <Icon name="mdi:image-multiple" class="mr-1" />
                Hình ảnh
              </NuxtLink>
              <button @click="handleEdit(roomType)" class="btn btn-secondary flex-grow">
                <Icon name="mdi:pencil" class="mr-1" />
                Sửa
              </button>
              <button @click="handleDelete(roomType)" class="btn btn-outline">
                <Icon name="mdi:delete" />
              </button>
            </div>
          </div>
        </div>
      </div>

    <!-- Create/Edit Modal -->
    <div v-if="showCreateModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-lg p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <h2 class="text-2xl font-bold mb-6">
            {{ editingRoomType ? 'Chỉnh sửa loại phòng' : 'Thêm loại phòng mới' }}
          </h2>
          
          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1">Tên loại phòng *</label>
              <input v-model="formData.type_name" type="text" class="input" required />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Mô tả</label>
              <textarea v-model="formData.description" class="input" rows="3"></textarea>
            </div>

            <div class="grid grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium mb-1">Sức chứa *</label>
                <input v-model.number="formData.max_occupancy" type="number" class="input" required />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Người lớn *</label>
                <input v-model.number="formData.max_adult" type="number" class="input" required />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Trẻ em *</label>
                <input v-model.number="formData.max_children" type="number" class="input" required />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium mb-1">Giá cơ bản (VNĐ) *</label>
                <input v-model.number="formData.base_price" type="number" class="input" required />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Giá sàn (VNĐ)</label>
                <input v-model.number="formData.floor_price" type="number" min="0" class="input" placeholder="Không giới hạn" />
              </div>
            </div>

            <div class="border rounded-lg p-4 bg-gray-50 space-y-3">
              <label class="flex items-center font-medium">
                <input v-model="formData.auto_discount_enabled" type="checkbox" class="mr-2" />
                <span>Bật tối ưu giá tự động khi phòng trống nhiều</span>
              </label>
              <div v-if="formData.auto_discount_enabled" class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-1">Tỉ lệ phòng trống kích hoạt (%)</label>
                  <input v-model.number="formData.vacancy_threshold" type="number" min="0" max="100" class="input" />
                </div>
                <div>
                  <label class="block text-sm font-medium mb-1">Phần trăm giảm giá (%)</label>
                  <input v-model.number="formData.auto_discount_percent" type="number" min="0" max="100" step="0.5" class="input" />
                </div>
              </div>
            </div>

            <div>
              <label class="flex items-center">
                <input v-model="formData.is_active" type="checkbox" class="mr-2" />
                <span>Loại phòng hoạt động</span>
              </label>
            </div>

            <div class="flex gap-4 pt-4">
              <button type="submit" class="btn btn-primary flex-grow">
                {{ editingRoomType ? 'Cập nhật' : 'Tạo mới' }}
              </button>
              <button type="button" @click="closeModal" class="btn btn-secondary">
                Hủy
              </button>
            </div>
          </form>
        </div>
      </div>
  </div>
</template>

<script setup lang="ts">
const api = useApi();

const roomTypes = ref<any[]>([]);
const loading = ref(false);
const showCreateModal = ref(false);
const editingRoomType = ref<any>(null);

const formData = reactive({
  type_name: '',
  description: '',
  max_occupancy: 2,
  max_adult: 2,
  max_children: 0,
  base_price: 0,
  floor_price: 0,
  auto_discount_enabled: true,
  vacancy_threshold: 70,
  auto_discount_percent: 10,
  is_active: true,
});

// Fetch room types from API
const fetchRoomTypes = async () => {
  loading.value = true;
  try {
    const response: any = await api.adminGetAllRoomTypes();
    console.log('Room types response:', response);
    if (response.statusCode === 200) {
      // Backend trả về room_types (có dấu gạch dưới)
      const data = response.data?.room_types || response.data?.roomTypes || response.data || [];
      
      // Map room_type_images to images for consistency
      roomTypes.value = data.map((rt: any) => ({
        ...rt,
        images: rt.room_type_images || rt.images || []
      }));
    }
  } catch (error) {
    console.error('Error fetching room types:', error);
    alert('Lỗi khi tải danh sách loại phòng');
  } finally {
    loading.value = false;
  }
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const handleEdit = (roomType: any) => {
  editingRoomType.value = roomType;
  Object.assign(formData, {
    type_name: roomType.type_name,
    description: roomType.description,
    max_occupancy: roomType.max_occupancy,
    max_adult: roomType.max_adult,
    max_children: roomType.max_children,
    base_price: Number(roomType.base_price),
    floor_price: Number(roomType.floor_price || 0),
    auto_discount_enabled: roomType.auto_discount_enabled !== false,
    vacancy_threshold: Number(roomType.vacancy_threshold ?? 70),
    auto_discount_percent: Number(roomType.auto_discount_percent ?? 10),
    is_active: roomType.is_active,
  });
  showCreateModal.value = true;
};

const handleDelete = async (roomType: any) => {
  if (!confirm(`Bạn có chắc muốn xóa loại phòng ${roomType.type_name}?`)) {
    return;
  }

  try {
    const response: any = await api.deleteRoomType(roomType.room_type_id);
    if (response.statusCode === 200) {
      alert('Xóa loại phòng thành công!');
      await fetchRoomTypes();
    } else {
      alert(response.message || 'Xóa loại phòng thất bại!');
    }
  } catch (error: any) {
    console.error('Error deleting room type:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra khi xóa loại phòng');
  }
};

const handleSubmit = async () => {
  try {
    let response: any;
    
    if (editingRoomType.value) {
      // Update existing room type
      response = await api.updateRoomType(editingRoomType.value.room_type_id, formData);
    } else {
      // Create new room type
      response = await api.createRoomType(formData);
    }

    if (response.statusCode === 200 || response.statusCode === 201) {
      alert(editingRoomType.value ? 'Cập nhật loại phòng thành công!' : 'Tạo loại phòng thành công!');
      closeModal();
      await fetchRoomTypes();
    } else {
      alert(response.message || 'Thao tác thất bại!');
    }
  } catch (error: any) {
    console.error('Error submitting room type:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra');
  }
};

const closeModal = () => {
  showCreateModal.value = false;
  editingRoomType.value = null;
  Object.assign(formData, {
    type_name: '',
    description: '',
    max_occupancy: 2,
    max_adult: 2,
    max_children: 0,
    base_price: 0,
    floor_price: 0,
    auto_discount_enabled: true,
    vacancy_threshold: 70,
    auto_discount_percent: 10,
    is_active: true,
  });
};

const getImageUrl = (url?: string) => {
  if (!url) return 'https://via.placeholder.com/400x300';
  if (url.startsWith('http')) return url;
  return `http://localhost:3000${url}`;
};

const getPrimaryImage = (images?: any[]) => {
  if (!images || images.length === 0) return null;
  // Tìm ảnh có is_primary = true
  const primaryImage = images.find(img => img.is_primary === true);
  // Nếu không có ảnh primary, lấy ảnh đầu tiên
  return primaryImage || images[0];
};

// Fetch room types on mount
onMounted(() => {
  fetchRoomTypes();
});

definePageMeta({
  layout: 'admin',
});

useHead({
  title: 'Quản lý Loại phòng',
});
</script>
