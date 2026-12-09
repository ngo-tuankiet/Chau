<template>
  <div>
    <div class="flex justify-between items-center mb-8">
        <h1 class="text-3xl font-bold">Quản lý dịch vụ</h1>
        <button @click="showAddModal = true" class="btn btn-primary">
          <Icon name="mdi:plus" class="mr-2" />
          Thêm dịch vụ mới
        </button>
      </div>

      <!-- Filter -->
      <div class="flex gap-3 mb-6">
        <select v-model="filterType" class="input w-64">
          <option value="">Tất cả loại dịch vụ</option>
          <option value="room">Dịch vụ phòng</option>
          <option value="additional">Dịch vụ khách sạn</option>
        </select>
        <select v-model="filterActive" class="input w-48">
          <option value="">Tất cả trạng thái</option>
          <option value="true">Đang hoạt động</option>
          <option value="false">Ngừng hoạt động</option>
        </select>
      </div>

      <!-- Services Table -->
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
                  <th class="px-4 py-3 text-left text-sm font-semibold">ID</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Tên dịch vụ</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Mô tả</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Loại</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Giá</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Trạng thái</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="service in filteredServices" :key="service.service_id" class="hover:bg-gray-50">
                  <td class="px-4 py-3 font-medium">#{{ service.service_id }}</td>
                  <td class="px-4 py-3 font-semibold">{{ service.service_name }}</td>
                  <td class="px-4 py-3 text-sm text-gray-600">{{ service.description }}</td>
                  <td class="px-4 py-3">
                    <span 
                      class="px-2 py-1 rounded-full text-xs font-medium"
                      :class="service.service_type === 'room' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'"
                    >
                      {{ service.service_type === 'room' ? 'Dịch vụ phòng' : 'Dịch vụ khách sạn' }}
                    </span>
                  </td>
                  <td class="px-4 py-3 font-semibold text-primary-600">{{ formatPrice(service.price) }}</td>
                  <td class="px-4 py-3">
                    <button 
                      @click="toggleServiceStatus(service)"
                      class="px-2 py-1 rounded-full text-xs font-medium"
                      :class="service.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'"
                    >
                      {{ service.is_active ? 'Hoạt động' : 'Ngừng' }}
                    </button>
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex gap-2">
                      <button 
                        @click="editService(service)" 
                        class="text-blue-600 hover:text-blue-800"
                        title="Sửa"
                      >
                        <Icon name="mdi:pencil" class="text-xl" />
                      </button>
                      <button 
                        @click="deleteService(service)" 
                        class="text-red-600 hover:text-red-800"
                        title="Xóa"
                      >
                        <Icon name="mdi:delete" class="text-xl" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="filteredServices.length === 0" class="text-center py-12">
            <Icon name="mdi:room-service" class="text-6xl text-gray-300" />
            <p class="text-gray-500 mt-4">Không tìm thấy dịch vụ nào</p>
          </div>
        </div>
      </div>

      <!-- Add/Edit Modal -->
      <div v-if="showAddModal || editingService" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="closeModal">
        <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4" @click.stop>
          <h2 class="text-2xl font-bold mb-4">{{ editingService ? 'Sửa dịch vụ' : 'Thêm dịch vụ mới' }}</h2>
          
          <form @submit.prevent="saveService" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1">Tên dịch vụ *</label>
              <input 
                v-model="serviceForm.service_name" 
                type="text" 
                class="input w-full"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1">Mô tả</label>
              <textarea 
                v-model="serviceForm.description" 
                class="input w-full"
                rows="3"
              ></textarea>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium mb-1">Loại dịch vụ *</label>
                <select v-model="serviceForm.service_type" class="input w-full" required>
                  <option value="room">Dịch vụ phòng</option>
                  <option value="additional">Dịch vụ khách sạn</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium mb-1">Giá (VNĐ) *</label>
                <input 
                  v-model.number="serviceForm.price" 
                  type="number" 
                  class="input w-full"
                  min="0"
                  step="1000"
                  required
                />
              </div>
            </div>

            <div>
              <label class="flex items-center">
                <input 
                  v-model="serviceForm.is_active" 
                  type="checkbox"
                  class="mr-2"
                />
                <span class="text-sm font-medium">Đang hoạt động</span>
              </label>
            </div>

            <div class="flex gap-3 justify-end pt-4">
              <button type="button" @click="closeModal" class="btn btn-secondary">
                Hủy
              </button>
              <button type="submit" class="btn btn-primary">
                {{ editingService ? 'Cập nhật' : 'Thêm mới' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'admin',
});

const filterType = ref('');
const filterActive = ref('');
const loading = ref(true);
const error = ref('');
const services = ref<any[]>([]);
const showAddModal = ref(false);
const editingService = ref<any>(null);

// Watch filters to refetch data
watch([filterType, filterActive], () => {
  fetchServices();
});

const serviceForm = reactive({
  service_name: '',
  description: '',
  service_type: 'additional',
  price: 0,
  is_active: true,
});

const filteredServices = computed(() => {
  let result = services.value;

  if (filterType.value) {
    result = result.filter(s => s.service_type === filterType.value);
  }

  if (filterActive.value) {
    const isActive = filterActive.value === 'true';
    result = result.filter(s => s.is_active === isActive);
  }

  return result;
});

const fetchServices = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    const api = useApi();
    const type = filterType.value || undefined;
    const is_active = filterActive.value ? (filterActive.value === 'true') : undefined;
    
    const response: any = await api.getAllServices(type, is_active);
    
    if (response.statusCode === 200) {
      services.value = response.data;
    } else {
      error.value = response.message || 'Lỗi khi tải dữ liệu';
    }
  } catch (e: any) {
    console.error('Error fetching services:', e);
    error.value = e.data?.message || e.message || 'Lỗi khi tải dữ liệu';
  } finally {
    loading.value = false;
  }
};

const toggleServiceStatus = async (service: any) => {
  try {
    const api = useApi();
    const response: any = await api.toggleServiceStatus(service.service_id);
    
    if (response.statusCode === 200) {
      service.is_active = !service.is_active;
    } else {
      alert(response.message || 'Lỗi khi cập nhật trạng thái');
    }
  } catch (e: any) {
    console.error('Error toggling status:', e);
    alert(e.data?.message || 'Lỗi khi cập nhật trạng thái');
  }
};

const editService = (service: any) => {
  editingService.value = service;
  Object.assign(serviceForm, service);
};

const deleteService = async (service: any) => {
  if (!confirm(`Bạn có chắc muốn xóa dịch vụ "${service.service_name}"?`)) {
    return;
  }

  try {
    const api = useApi();
    const response: any = await api.deleteService(service.service_id);
    
    if (response.statusCode === 200) {
      services.value = services.value.filter(s => s.service_id !== service.service_id);
    } else {
      alert(response.message || 'Lỗi khi xóa dịch vụ');
    }
  } catch (e: any) {
    console.error('Error deleting service:', e);
    alert(e.data?.message || 'Lỗi khi xóa dịch vụ');
  }
};

const saveService = async () => {
  try {
    const api = useApi();
    let response: any;
    
    if (editingService.value) {
      // Update
      response = await api.updateService(editingService.value.service_id, serviceForm);
    } else {
      // Create
      response = await api.createService(serviceForm);
    }
    
    if (response.statusCode === 200 || response.statusCode === 201) {
      await fetchServices();
      closeModal();
    } else {
      alert(response.message || 'Lỗi khi lưu dịch vụ');
    }
  } catch (e: any) {
    console.error('Error saving service:', e);
    alert(e.data?.message || 'Lỗi khi lưu dịch vụ');
  }
};

const closeModal = () => {
  showAddModal.value = false;
  editingService.value = null;
  Object.assign(serviceForm, {
    service_name: '',
    description: '',
    service_type: 'additional',
    price: 0,
    is_active: true,
  });
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

onMounted(() => {
  fetchServices();
});

useHead({
  title: 'Quản lý dịch vụ - Admin',
});
</script>
