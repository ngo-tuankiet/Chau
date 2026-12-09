<template>
  <div>
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold">Quản lý Phòng</h1>
      <button @click="showCreateModal = true" class="btn btn-primary">
        <Icon name="mdi:plus" class="mr-1" />
        Thêm phòng
      </button>
    </div>

    <!-- Filters -->
    <div class="card p-4 mb-6">
      <div class="flex gap-4">
        <input 
          v-model="searchQuery" 
          type="text" 
          class="input flex-grow"
          placeholder="Tìm theo số phòng..."
        />
        <select v-model="filterStatus" class="input w-48">
          <option value="">Tất cả trạng thái</option>
          <option value="available">Trống</option>
          <option value="occupied">Đã thuê</option>
          <option value="maintenance">Bảo trì</option>
        </select>
        <select v-model="filterFloor" class="input w-32">
          <option value="">Tất cả tầng</option>
          <option value="1">Tầng 1</option>
          <option value="2">Tầng 2</option>
          <option value="3">Tầng 3</option>
        </select>
      </div>
    </div>

    <!-- Rooms Table -->
    <div class="card overflow-hidden">
      <!-- Loading State -->
      <div v-if="loading" class="p-12 text-center">
        <Icon name="mdi:loading" class="text-6xl animate-spin text-primary-600 mx-auto mb-4" />
        <p class="text-gray-600">Đang tải danh sách phòng...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="rooms.length === 0" class="p-12 text-center">
        <Icon name="mdi:bed-empty" class="text-6xl text-gray-400 mx-auto mb-4" />
        <p class="text-gray-600">Chưa có phòng nào</p>
      </div>

      <!-- Table -->
      <div v-else class="overflow-x-auto">
        <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-sm font-semibold">Số phòng</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Loại phòng</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Tầng</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Trạng thái</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Hoạt động</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-for="room in filteredRooms" :key="room.room_id" class="hover:bg-gray-50">
                <td class="px-6 py-4 font-bold">{{ room.room_number }}</td>
                <td class="px-6 py-4">{{ getRoomTypeName(room.room_type_id) }}</td>
                <td class="px-6 py-4">{{ room.floor }}</td>
                <td class="px-6 py-4">
                  <span 
                    class="px-2 py-1 rounded-full text-xs font-medium"
                    :class="{
                      'bg-green-100 text-green-800': room.status === 'available',
                      'bg-red-100 text-red-800': room.status === 'occupied',
                      'bg-yellow-100 text-yellow-800': room.status === 'maintenance',
                    }"
                  >
                    {{ getStatusText(room.status) }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span 
                    class="px-2 py-1 rounded-full text-xs font-medium"
                    :class="room.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                  >
                    {{ room.is_active ? 'Hoạt động' : 'Tạm dừng' }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex gap-2">
                    <button @click="handleEdit(room)" class="text-blue-600 hover:text-blue-800">
                      <Icon name="mdi:pencil" class="text-xl" />
                    </button>
                    <button @click="handleDelete(room)" class="text-red-600 hover:text-red-800">
                      <Icon name="mdi:delete" class="text-xl" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    <!-- Create/Edit Modal -->
    <div v-if="showCreateModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-8 max-w-2xl w-full">
        <h2 class="text-2xl font-bold mb-6">{{ editingRoom ? 'Chỉnh sửa phòng' : 'Thêm phòng mới' }}</h2>
        
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
              <label class="block text-sm font-medium mb-1 text-gray-700">Số phòng *</label>
              <input v-model="formData.room_number" type="text" class="input" required />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1 text-gray-700">Loại phòng *</label>
              <select v-model.number="formData.room_type_id" class="input" required>
                <option v-for="type in roomTypes" :key="type.room_type_id" :value="type.room_type_id">
                  {{ type.type_name }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium mb-1 text-gray-700">Tầng *</label>
              <input v-model.number="formData.floor" type="number" class="input" required />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1 text-gray-700">Trạng thái</label>
              <select v-model="formData.status" class="input">
                <option value="available">Trống</option>
                <option value="occupied">Đã thuê</option>
                <option value="maintenance">Bảo trì</option>
              </select>
            </div>

            <div>
              <label class="flex items-center">
                <input v-model="formData.is_active" type="checkbox" class="mr-2" />
                <span>Phòng hoạt động</span>
              </label>
            </div>

            <div class="flex gap-4 pt-4">
              <button type="submit" class="btn btn-primary flex-grow">
                {{ editingRoom ? 'Cập nhật' : 'Tạo mới' }}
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

const rooms = ref<any[]>([]);
const roomTypes = ref<any[]>([]);
const loading = ref(false);
const searchQuery = ref('');
const filterStatus = ref('');
const filterFloor = ref('');
const showCreateModal = ref(false);
const editingRoom = ref<any>(null);

const formData = reactive({
  room_number: '',
  room_type_id: 1,
  floor: 1,
  status: 'available',
  is_active: true,
});

const fetchRooms = async () => {
  loading.value = true;
  try {
    const response: any = await api.adminGetAllRooms();
    console.log('Rooms response:', response);
    if (response.statusCode === 200) {
      rooms.value = response.data?.rooms || response.data || [];
    }
  } catch (error) {
    console.error('Error fetching rooms:', error);
    alert('Lỗi khi tải danh sách phòng');
  } finally {
    loading.value = false;
  }
};

const fetchRoomTypes = async () => {
  try {
    const response: any = await api.adminGetAllRoomTypes();
    if (response.statusCode === 200) {
      roomTypes.value = response.data?.room_types || response.data?.roomTypes || [];
      if (roomTypes.value.length > 0) {
        formData.room_type_id = roomTypes.value[0].room_type_id;
      }
    }
  } catch (error) {
    console.error('Error fetching room types:', error);
  }
};

const filteredRooms = computed(() => {
  let roomsList = rooms.value;

  if (searchQuery.value) {
    roomsList = roomsList.filter(r => r.room_number.includes(searchQuery.value));
  }

  if (filterStatus.value) {
    roomsList = roomsList.filter(r => r.status === filterStatus.value);
  }

  if (filterFloor.value) {
    roomsList = roomsList.filter(r => r.floor === Number(filterFloor.value));
  }

  return roomsList;
});

const getRoomTypeName = (typeId: number) => {
  return roomTypes.value.find(t => t.room_type_id === typeId)?.type_name || 'N/A';
};

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    available: 'Trống',
    occupied: 'Đã thuê',
    maintenance: 'Bảo trì',
  };
  return statusMap[status] || status;
};

const handleEdit = (room: any) => {
  editingRoom.value = room;
  Object.assign(formData, {
    room_number: room.room_number,
    room_type_id: room.room_type_id,
    floor: room.floor,
    status: room.status,
    is_active: room.is_active,
  });
  showCreateModal.value = true;
};

const handleDelete = async (room: any) => {
  if (!confirm(`Bạn có chắc muốn xóa phòng ${room.room_number}?`)) {
    return;
  }

  try {
    const response: any = await api.deleteRoom(room.room_id);
    if (response.statusCode === 200) {
      alert('Xóa phòng thành công!');
      await fetchRooms();
    } else {
      alert(response.message || 'Xóa phòng thất bại!');
    }
  } catch (error: any) {
    console.error('Error deleting room:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra khi xóa phòng');
  }
};

const handleSubmit = async () => {
  try {
    let response: any;
    
    if (editingRoom.value) {
      response = await api.updateRoom(editingRoom.value.room_id, formData);
    } else {
      // Create new room
      response = await api.createRoom(formData);
    }

    if (response.statusCode === 200 || response.statusCode === 201) {
      alert(editingRoom.value ? 'Cập nhật phòng thành công!' : 'Tạo phòng thành công!');
      closeModal();
      await fetchRooms();
    } else {
      alert(response.message || 'Thao tác thất bại!');
    }
  } catch (error: any) {
    console.error('Error submitting room:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra');
  }
};

const closeModal = () => {
  showCreateModal.value = false;
  editingRoom.value = null;
  Object.assign(formData, {
    room_number: '',
    room_type_id: 1,
    floor: 1,
    status: 'available',
    is_active: true,
  });
};

onMounted(async () => {
  await fetchRoomTypes();
  await fetchRooms();
});

definePageMeta({
  layout: 'admin',
});

useHead({
  title: 'Quản lý Phòng',
});
</script>
