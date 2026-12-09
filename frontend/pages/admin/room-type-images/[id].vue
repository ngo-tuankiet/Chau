<template>
  <div>
    <div class="flex items-center justify-between mb-8">
      <div>
        <NuxtLink to="/admin/room-types" class="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">
          ← Quay lại danh sách loại phòng
        </NuxtLink>
        <h1 class="text-3xl font-bold">Quản lý hình ảnh: {{ roomType?.type_name }}</h1>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <Icon name="mdi:loading" class="text-6xl animate-spin text-primary-600 mx-auto mb-4" />
      <p class="text-gray-600">Đang tải...</p>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Upload Section -->
      <div class="card p-6 mb-8">
        <h2 class="text-xl font-bold mb-4">Thêm hình ảnh mới</h2>
        
        <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors">
          <input
            type="file"
            ref="fileInput"
            @change="handleFileSelect"
            accept="image/*"
            multiple
            class="hidden"
          />
          
          <Icon name="mdi:cloud-upload" class="text-6xl text-gray-400 mx-auto mb-4" />
          
          <div v-if="selectedFiles.length === 0">
            <p class="text-gray-600 mb-2">Kéo thả hình ảnh vào đây hoặc</p>
            <button 
              @click="triggerFileInput"
              class="btn btn-primary"
            >
              <Icon name="mdi:image-plus" class="mr-2" />
              Chọn hình ảnh
            </button>
            <p class="text-sm text-gray-500 mt-2">Hỗ trợ: JPG, PNG, GIF (Tối đa 5MB/ảnh)</p>
          </div>
          
          <div v-else>
            <p class="text-green-600 font-medium mb-4">
              <Icon name="mdi:check-circle" class="mr-1" />
              Đã chọn {{ selectedFiles.length }} hình ảnh
            </p>
            <div class="flex gap-2 justify-center">
              <button 
                @click="uploadImages"
                :disabled="uploading"
                class="btn btn-primary"
              >
                <Icon name="mdi:upload" class="mr-2" />
                {{ uploading ? 'Đang tải lên...' : 'Tải lên' }}
              </button>
              <button 
                @click="clearSelectedFiles"
                class="btn btn-outline"
                :disabled="uploading"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>

        <!-- Preview Selected Files -->
        <div v-if="selectedFiles.length > 0" class="mt-6">
          <h3 class="font-semibold mb-3">Xem trước:</h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div 
              v-for="(file, index) in selectedFiles" 
              :key="index"
              class="relative group"
            >
              <img 
                :src="getFilePreview(file)" 
                :alt="`Preview ${index + 1}`"
                class="w-full h-40 object-cover rounded-lg"
              />
              <button
                @click="removeSelectedFile(index)"
                class="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Icon name="mdi:close" class="text-xl" />
              </button>
              <p class="text-xs text-gray-600 mt-1 truncate">{{ file.name }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Existing Images -->
      <div class="card p-6">
        <h2 class="text-xl font-bold mb-4">Hình ảnh hiện có ({{ images.length }})</h2>

        <div v-if="images.length === 0" class="text-center py-12 text-gray-500">
          <Icon name="mdi:image-off" class="text-6xl mx-auto mb-4 text-gray-300" />
          <p>Chưa có hình ảnh nào</p>
        </div>

        <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div 
            v-for="image in images" 
            :key="image.image_id"
            class="relative group"
          >
            <div class="relative overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow">
              <img 
                :src="getImageUrl(image.image_url)" 
                :alt="image.alt_text || roomType?.type_name"
                class="w-full h-48 object-cover"
              />
              
              <!-- Overlay on hover -->
              <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center">
                <button
                  @click="confirmDeleteImage(image)"
                  class="bg-red-500 text-white px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                >
                  <Icon name="mdi:delete" class="mr-1" />
                  Xóa
                </button>
              </div>

              <!-- Primary badge -->
              <div v-if="image.is_primary" class="absolute top-2 left-2 bg-primary-600 text-white px-2 py-1 rounded text-xs font-semibold">
                <Icon name="mdi:star" class="mr-1" />
                Ảnh chính
              </div>
            </div>

            <!-- Set as primary button -->
            <button
              v-if="!image.is_primary"
              @click="setPrimaryImage(image)"
              class="w-full mt-2 text-sm btn btn-outline"
            >
              <Icon name="mdi:star-outline" class="mr-1" />
              Đặt làm ảnh chính
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-xl font-bold mb-4">Xác nhận xóa</h3>
        <p class="text-gray-600 mb-6">Bạn có chắc chắn muốn xóa hình ảnh này?</p>
        <div class="flex gap-3 justify-end">
          <button @click="showDeleteModal = false" class="btn btn-outline">
            Hủy
          </button>
          <button @click="deleteImage" class="btn btn-danger">
            Xóa
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const api = useApi();
const roomTypeId = computed(() => Number(route.params.id));

const loading = ref(true);
const uploading = ref(false);
const roomType = ref<any>(null);
const images = ref<any[]>([]);
const selectedFiles = ref<File[]>([]);
const fileInput = ref<HTMLInputElement | null>(null);
const showDeleteModal = ref(false);
const imageToDelete = ref<any>(null);

const fetchData = async () => {
  loading.value = true;
  try {
    const [roomTypeRes, imagesRes] = await Promise.all([
      api.getRoomTypeById(roomTypeId.value),
      api.getRoomTypeImages(roomTypeId.value),
    ]);

    if (roomTypeRes.statusCode === 200) {
      roomType.value = roomTypeRes.data;
    }

    if (imagesRes.statusCode === 200) {
      images.value = imagesRes.data || [];
    }
  } catch (error) {
    console.error('Error fetching data:', error);
  } finally {
    loading.value = false;
  }
};

const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files) {
    const newFiles = Array.from(target.files).filter(file => {
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert(`File ${file.name} quá lớn. Kích thước tối đa là 5MB.`);
        return false;
      }
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert(`File ${file.name} không phải là hình ảnh.`);
        return false;
      }
      return true;
    });
    selectedFiles.value = [...selectedFiles.value, ...newFiles];
  }
};

const getFilePreview = (file: File) => {
  return URL.createObjectURL(file);
};

const removeSelectedFile = (index: number) => {
  selectedFiles.value.splice(index, 1);
};

const clearSelectedFiles = () => {
  selectedFiles.value = [];
  if (fileInput.value) {
    fileInput.value.value = '';
  }
};

const uploadImages = async () => {
  if (selectedFiles.value.length === 0) return;

  uploading.value = true;
  try {
    const formData = new FormData();
    selectedFiles.value.forEach(file => {
      console.log('Adding file to FormData:', file.name, file.type, file.size);
      formData.append('images', file);
    });

    // Debug: Check FormData entries
    console.log('FormData entries:');
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    console.log('Uploading to roomTypeId:', roomTypeId.value);
    const response = await api.uploadRoomTypeImages(roomTypeId.value, formData);
    
    if (response.statusCode === 201) {
      alert('Tải lên hình ảnh thành công!');
      clearSelectedFiles();
      await fetchData(); // Refresh images
    } else {
      alert(response.message || 'Có lỗi xảy ra khi tải lên hình ảnh');
    }
  } catch (error) {
    console.error('Error uploading images:', error);
    alert('Có lỗi xảy ra khi tải lên hình ảnh');
  } finally {
    uploading.value = false;
  }
};

const getImageUrl = (url: string) => {
  // If it's already a full URL, return as is
  if (url.startsWith('http')) return url;
  // Otherwise, prepend the backend URL
  return `http://localhost:3000${url}`;
};

const confirmDeleteImage = (image: any) => {
  imageToDelete.value = image;
  showDeleteModal.value = true;
};

const deleteImage = async () => {
  if (!imageToDelete.value) return;

  try {
    const response = await api.deleteRoomTypeImage(imageToDelete.value.image_id);
    
    if (response.statusCode === 200) {
      alert('Xóa hình ảnh thành công!');
      showDeleteModal.value = false;
      imageToDelete.value = null;
      await fetchData(); // Refresh images
    } else {
      alert(response.message || 'Có lỗi xảy ra khi xóa hình ảnh');
    }
  } catch (error) {
    console.error('Error deleting image:', error);
    alert('Có lỗi xảy ra khi xóa hình ảnh');
  }
};

const setPrimaryImage = async (image: any) => {
  try {
    const response = await api.setPrimaryRoomTypeImage(roomTypeId.value, image.image_id);
    
    if (response.statusCode === 200) {
      alert('Đã đặt làm ảnh chính!');
      await fetchData(); // Refresh images
    } else {
      alert(response.message || 'Có lỗi xảy ra');
    }
  } catch (error) {
    console.error('Error setting primary image:', error);
    alert('Có lỗi xảy ra khi đặt ảnh chính');
  }
};

onMounted(() => {
  fetchData();
});

definePageMeta({
  layout: 'admin',
  keepalive: false,
});

useHead({
  title: 'Quản lý hình ảnh loại phòng',
});
</script>

<style scoped>
.btn-danger {
  @apply bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors;
}
</style>
