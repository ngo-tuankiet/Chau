<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">Quản lý Khuyến mại</h1>
      <button
        @click="openCreateModal"
        class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        + Thêm khuyến mại
      </button>
    </div>

    <!-- Danh sách promotions -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
            >
              Mã
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
            >
              Tên
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
            >
              Loại
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
            >
              Giá trị
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
            >
              Áp dụng
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
            >
              Thời gian
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
            >
              Trạng thái
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
            >
              Sử dụng
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
            >
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="promo in promotions" :key="promo.promotion_id">
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="font-mono font-bold text-blue-600">{{
                promo.promotion_code
              }}</span>
            </td>
            <td class="px-6 py-4">{{ promo.promotion_name }}</td>
            <td class="px-6 py-4">
              <span
                v-if="promo.promotion_type === 'percentage'"
                class="text-green-600"
              >
                Phần trăm
              </span>
              <span
                v-else-if="promo.promotion_type === 'fixed_amount'"
                class="text-blue-600"
              >
                Số tiền cố định
              </span>
              <span v-else class="text-purple-600">Dịch vụ miễn phí</span>
            </td>
            <td class="px-6 py-4 font-semibold">
              <span v-if="promo.promotion_type === 'percentage'">
                {{ promo.discount_value }}%
              </span>
              <span v-else>
                {{ formatCurrency(promo.discount_value) }}
              </span>
            </td>
            <td class="px-6 py-4 text-sm">
              <span v-if="!promo.room_promotions || promo.room_promotions.length === 0" class="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                Tất cả phòng
              </span>
              <div v-else class="text-xs text-gray-600">
                {{ promo.room_promotions.map(rp => rp.room_type.type_name).join(', ') }}
              </div>
            </td>
            <td class="px-6 py-4 text-sm">
              <div>{{ formatDate(promo.start_date) }}</div>
              <div class="text-gray-500">
                đến {{ formatDate(promo.end_date) }}
              </div>
            </td>
            <td class="px-6 py-4">
              <span
                :class="
                  promo.is_active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                "
                class="px-2 py-1 text-xs rounded-full"
              >
                {{ promo.is_active ? "Hoạt động" : "Tắt" }}
              </span>
            </td>
            <td class="px-6 py-4">
              <div class="text-sm">
                <div>Bookings: {{ promo._count?.bookings || 0 }}</div>
                <div class="text-gray-500">
                  Users: {{ promo._count?.user_promotions || 0 }}
                </div>
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm">
              <button
                @click="toggleStatus(promo)"
                class="text-blue-600 hover:text-blue-900 mr-3"
                :title="promo.is_active ? 'Tắt' : 'Bật'"
              >
                {{ promo.is_active ? "⏸️" : "▶️" }}
              </button>
              <button
                @click="openEditModal(promo)"
                class="text-indigo-600 hover:text-indigo-900 mr-3"
              >
                ✏️
              </button>
              <button
                @click="deletePromotion(promo.promotion_id)"
                class="text-red-600 hover:text-red-900"
              >
                🗑️
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Thêm/Sửa -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="closeModal"
    >
      <div
        class="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <h2 class="text-xl font-bold mb-4">
          {{ editingPromotion ? "Sửa khuyến mại" : "Thêm khuyến mại mới" }}
        </h2>

        <form @submit.prevent="savePromotion">
          <div class="grid grid-cols-2 gap-4">
            <!-- Mã khuyến mại -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Mã khuyến mại <span class="text-red-500">*</span>
              </label>
              <input
                v-model="form.promotion_code"
                type="text"
                required
                class="w-full border rounded-lg px-3 py-2 uppercase"
                placeholder="SUMMER2024"
              />
            </div>

            <!-- Tên khuyến mại -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Tên khuyến mại <span class="text-red-500">*</span>
              </label>
              <input
                v-model="form.promotion_name"
                type="text"
                required
                class="w-full border rounded-lg px-3 py-2"
                placeholder="Giảm giá mùa hè"
              />
            </div>

            <!-- Loại khuyến mại -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Loại <span class="text-red-500">*</span>
              </label>
              <select
                v-model="form.promotion_type"
                required
                class="w-full border rounded-lg px-3 py-2"
              >
                <option value="percentage">Phần trăm (%)</option>
                <option value="fixed_amount">Số tiền cố định</option>
                <option value="free_service">Dịch vụ miễn phí</option>
              </select>
            </div>

            <!-- Giá trị giảm -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Giá trị <span class="text-red-500">*</span>
              </label>
              <input
                v-model.number="form.discount_value"
                type="number"
                step="0.01"
                required
                class="w-full border rounded-lg px-3 py-2"
                :placeholder="
                  form.promotion_type === 'percentage' ? '10' : '100000'
                "
              />
            </div>

            <!-- Ngày bắt đầu -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Ngày bắt đầu <span class="text-red-500">*</span>
              </label>
              <input
                v-model="form.start_date"
                type="datetime-local"
                required
                class="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <!-- Ngày kết thúc -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Ngày kết thúc <span class="text-red-500">*</span>
              </label>
              <input
                v-model="form.end_date"
                type="datetime-local"
                required
                class="w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>

          <!-- Mô tả -->
          <div class="mt-4">
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Mô tả</label
            >
            <textarea
              v-model="form.description"
              rows="3"
              class="w-full border rounded-lg px-3 py-2"
              placeholder="Mô tả chi tiết về khuyến mại..."
            ></textarea>
          </div>

          <!-- Loại phòng áp dụng -->
          <div class="mt-4">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Áp dụng cho loại phòng
            </label>
            <p class="text-xs text-blue-600 mb-2">
              💡 Để trống = Áp dụng cho TẤT CẢ loại phòng
            </p>
            <div v-if="roomTypes.length === 0" class="text-sm text-gray-500 italic py-2">
              Đang tải danh sách loại phòng...
            </div>
            <div v-else class="grid grid-cols-2 gap-2 mt-2">
              <label
                v-for="roomType in roomTypes"
                :key="roomType.room_type_id"
                class="flex items-center space-x-2"
              >
                <input
                  type="checkbox"
                  :value="roomType.room_type_id"
                  v-model="form.room_type_ids"
                  class="rounded"
                />
                <span class="text-sm">{{ roomType.type_name }}</span>
              </label>
            </div>
          </div>

          <!-- Trạng thái -->
          <div class="mt-4">
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="form.is_active" class="rounded" />
              <span class="text-sm font-medium text-gray-700"
                >Kích hoạt ngay</span
              >
            </label>
          </div>

          <!-- Buttons -->
          <div class="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {{ editingPromotion ? "Cập nhật" : "Tạo mới" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: "admin",
});

const config = useRuntimeConfig();
const apiBase = config.public.apiBase;

const promotions = ref([]);
const roomTypes = ref([]);
const showModal = ref(false);
const editingPromotion = ref(null);

const form = ref({
  promotion_code: "",
  promotion_name: "",
  description: "",
  promotion_type: "percentage",
  discount_value: 0,
  start_date: "",
  end_date: "",
  is_active: true,
  room_type_ids: []
});

// Fetch promotions
const fetchPromotions = async () => {
  try {
    const response = await fetch(`${apiBase}/admin/promotions`);
    const data = await response.json();
    if (data.success) {
      promotions.value = data.data;
    }
  } catch (error) {
    console.error("Error fetching promotions:", error);
  }
};

// Fetch room types
const fetchRoomTypes = async () => {
  try {
    console.log('Fetching room types from:', `${apiBase}/room-types`);
    const response = await fetch(`${apiBase}/room-types`);
    const data = await response.json();
    console.log('Room types response:', data);
    if (data.statusCode === 200 || data.success) {
      roomTypes.value = data.data;
      console.log('Room types loaded:', roomTypes.value);
    }
  } catch (error) {
    console.error("Error fetching room types:", error);
  }
};

// Open create modal
const openCreateModal = () => {
  editingPromotion.value = null;
  form.value = {
    promotion_code: "",
    promotion_name: "",
    description: "",
    promotion_type: "percentage",
    discount_value: 0,
    start_date: "",
    end_date: "",
    is_active: true,
    room_type_ids: []
  };
  showModal.value = true;
};

// Open edit modal
const openEditModal = (promo) => {
  editingPromotion.value = promo;
  form.value = {
    promotion_code: promo.promotion_code,
    promotion_name: promo.promotion_name,
    description: promo.description || "",
    promotion_type: promo.promotion_type,
    discount_value: parseFloat(promo.discount_value),
    start_date: formatDateTimeLocal(promo.start_date),
    end_date: formatDateTimeLocal(promo.end_date),
    is_active: promo.is_active,
    room_type_ids: promo.room_promotions?.map(rp => rp.room_type_id) || []
  };
  showModal.value = true;
};

// Close modal
const closeModal = () => {
  showModal.value = false;
  editingPromotion.value = null;
};

// Save promotion
const savePromotion = async () => {
  try {
    const url = editingPromotion.value
      ? `${apiBase}/admin/promotions/${editingPromotion.value.promotion_id}`
      : `${apiBase}/admin/promotions`;

    const method = editingPromotion.value ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form.value),
    });

    const data = await response.json();

    if (data.success) {
      alert(data.message);
      closeModal();
      fetchPromotions();
    } else {
      alert(data.message || "Có lỗi xảy ra");
    }
  } catch (error) {
    console.error("Error saving promotion:", error);
    alert("Có lỗi xảy ra khi lưu khuyến mại");
  }
};

// Toggle status
const toggleStatus = async (promo) => {
  try {
    const response = await fetch(
      `${apiBase}/admin/promotions/${promo.promotion_id}/toggle-status`,
      {
        method: "PATCH",
      }
    );

    const data = await response.json();

    if (data.success) {
      alert(data.message);
      fetchPromotions();
    } else {
      alert(data.message || "Có lỗi xảy ra");
    }
  } catch (error) {
    console.error("Error toggling status:", error);
    alert("Có lỗi xảy ra");
  }
};

// Delete promotion
const deletePromotion = async (id) => {
  if (!confirm("Bạn có chắc muốn xóa khuyến mại này?")) return;

  try {
    const response = await fetch(`${apiBase}/admin/promotions/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (data.success) {
      alert(data.message);
      fetchPromotions();
    } else {
      alert(data.message || "Có lỗi xảy ra");
    }
  } catch (error) {
    console.error("Error deleting promotion:", error);
    alert("Có lỗi xảy ra khi xóa khuyến mại");
  }
};

// Format functions
const formatCurrency = (value) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value);
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString("vi-VN");
};

const formatDateTimeLocal = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

// Init
onMounted(() => {
  fetchPromotions();
  fetchRoomTypes();
});
</script>
