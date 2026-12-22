<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold">Quản lý Liên hệ</h1>
      <div class="flex gap-2">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          @click="filterStatus = tab.value"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          :class="filterStatus === tab.value ? 'bg-primary-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-12">
      <Icon name="mdi:loading" class="text-5xl text-primary-600 animate-spin" />
    </div>

    <div v-else class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khách hàng</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Chủ đề</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nội dung</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thời gian</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="item in filteredContacts" :key="item.contact_id" class="hover:bg-gray-50">
              <td class="px-6 py-4 text-sm font-medium">#{{ item.contact_id }}</td>
              <td class="px-6 py-4">
                <div class="font-medium text-gray-900">{{ item.name }}</div>
                <div class="text-sm text-gray-500">{{ item.email }}</div>
                <div v-if="item.phone" class="text-xs text-gray-500">{{ item.phone }}</div>
              </td>
              <td class="px-6 py-4 text-sm">{{ getSubjectLabel(item.subject) }}</td>
              <td class="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{{ item.message }}</td>
              <td class="px-6 py-4 text-sm text-gray-500">{{ formatDate(item.created_at) }}</td>
              <td class="px-6 py-4">
                <span class="px-2 py-1 text-xs rounded-full font-medium" :class="getStatusClass(item.status)">
                  {{ getStatusLabel(item.status) }}
                </span>
              </td>
              <td class="px-6 py-4 text-right space-x-2">
                <button @click="openDetail(item)" class="text-blue-600 hover:text-blue-800" title="Xem chi tiết">
                  <Icon name="mdi:eye" class="text-xl" />
                </button>
                <button @click="handleDelete(item.contact_id)" class="text-red-600 hover:text-red-800" title="Xóa">
                  <Icon name="mdi:delete" class="text-xl" />
                </button>
              </td>
            </tr>
            <tr v-if="filteredContacts.length === 0">
              <td colspan="7" class="px-6 py-8 text-center text-gray-500">Chưa có tin nhắn liên hệ nào</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="selectedContact" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg p-6 max-w-lg w-full space-y-4">
        <div class="flex justify-between items-center border-b pb-3">
          <h2 class="text-xl font-bold">Chi tiết liên hệ #{{ selectedContact.contact_id }}</h2>
          <button @click="selectedContact = null" class="text-gray-500 hover:text-gray-700">
            <Icon name="mdi:close" class="text-2xl" />
          </button>
        </div>

        <div class="space-y-2 text-sm">
          <p><span class="font-semibold">Họ tên:</span> {{ selectedContact.name }}</p>
          <p><span class="font-semibold">Email:</span> {{ selectedContact.email }}</p>
          <p v-if="selectedContact.phone"><span class="font-semibold">Số điện thoại:</span> {{ selectedContact.phone }}</p>
          <p><span class="font-semibold">Chủ đề:</span> {{ getSubjectLabel(selectedContact.subject) }}</p>
          <p><span class="font-semibold">Thời gian:</span> {{ formatDate(selectedContact.created_at) }}</p>
          <div>
            <p class="font-semibold mb-1">Nội dung:</p>
            <div class="p-3 bg-gray-50 rounded border whitespace-pre-wrap">{{ selectedContact.message }}</div>
          </div>
        </div>

        <div class="flex justify-between items-center pt-3 border-t">
          <div class="flex gap-2">
            <button
              @click="updateStatus(selectedContact.contact_id, 'read')"
              class="btn btn-secondary text-sm"
            >
              Đánh dấu đã đọc
            </button>
            <button
              @click="updateStatus(selectedContact.contact_id, 'replied')"
              class="btn btn-primary text-sm"
            >
              Đã phản hồi
            </button>
          </div>
          <button @click="selectedContact = null" class="btn btn-secondary text-sm">Đóng</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const api = useApi();

const contacts = ref<any[]>([]);
const loading = ref(true);
const filterStatus = ref('all');
const selectedContact = ref<any>(null);

const statusTabs = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Chưa đọc', value: 'unread' },
  { label: 'Đã đọc', value: 'read' },
  { label: 'Đã phản hồi', value: 'replied' },
];

const filteredContacts = computed(() => {
  if (filterStatus.value === 'all') return contacts.value;
  return contacts.value.filter((c) => c.status === filterStatus.value);
});

const fetchContacts = async () => {
  loading.value = true;
  try {
    const res: any = await api.adminGetContacts();
    if (res.statusCode === 200) {
      contacts.value = res.data || [];
    }
  } catch (error) {
    console.error('Lỗi tải liên hệ:', error);
  } finally {
    loading.value = false;
  }
};

const openDetail = async (item: any) => {
  selectedContact.value = item;
  if (item.status === 'unread') {
    await updateStatus(item.contact_id, 'read');
  }
};

const updateStatus = async (id: number, status: string) => {
  try {
    const res: any = await api.adminUpdateContactStatus(id, status);
    if (res.statusCode === 200) {
      const target = contacts.value.find((c) => c.contact_id === id);
      if (target) target.status = status;
      if (selectedContact.value?.contact_id === id) {
        selectedContact.value.status = status;
      }
    }
  } catch (error) {
    alert('Lỗi khi cập nhật trạng thái');
  }
};

const handleDelete = async (id: number) => {
  if (!confirm('Bạn có chắc muốn xóa liên hệ này?')) return;
  try {
    const res: any = await api.adminDeleteContact(id);
    if (res.statusCode === 200) {
      contacts.value = contacts.value.filter((c) => c.contact_id !== id);
      if (selectedContact.value?.contact_id === id) {
        selectedContact.value = null;
      }
    }
  } catch (error) {
    alert('Lỗi khi xóa liên hệ');
  }
};

const getSubjectLabel = (subject: string) => {
  const map: Record<string, string> = {
    booking: 'Đặt phòng',
    support: 'Hỗ trợ',
    feedback: 'Góp ý',
    other: 'Khác',
  };
  return map[subject] || subject;
};

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    unread: 'Chưa đọc',
    read: 'Đã đọc',
    replied: 'Đã phản hồi',
  };
  return map[status] || status;
};

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    unread: 'bg-red-100 text-red-700',
    read: 'bg-blue-100 text-blue-700',
    replied: 'bg-green-100 text-green-700',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
};

const formatDate = (d: string) => {
  if (!d) return '';
  return new Date(d).toLocaleString('vi-VN');
};

onMounted(() => {
  fetchContacts();
});

definePageMeta({
  layout: 'admin',
});

useHead({
  title: 'Quản lý Liên hệ - Admin',
});
</script>
