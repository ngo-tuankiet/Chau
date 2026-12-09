<template>
  <div>
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold">Quản lý Users</h1>
      <button @click="showCreateModal = true" class="btn btn-primary">
        <Icon name="mdi:plus" class="mr-1" />
        Thêm User
      </button>
    </div>

    <!-- Filters -->
    <div class="card p-4 mb-6">
        <div class="flex gap-4">
          <input 
            v-model="searchQuery" 
            type="text" 
            class="input flex-grow"
            placeholder="Tìm kiếm theo tên, email..."
          />
          <select v-model="filterRole" class="input w-48">
            <option value="">Tất cả vai trò</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="guest">Guest</option>
          </select>
          <select v-model="filterStatus" class="input w-48">
            <option value="">Tất cả trạng thái</option>
            <option value="true">Hoạt động</option>
            <option value="false">Đã khóa</option>
          </select>
        </div>
      </div>

    <!-- Users Table -->
    <div class="card overflow-hidden">
      <!-- Loading State -->
      <div v-if="loading" class="p-12 text-center">
        <Icon name="mdi:loading" class="text-6xl animate-spin text-primary-600 mx-auto mb-4" />
        <p class="text-gray-600">Đang tải danh sách users...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="users.length === 0" class="p-12 text-center">
        <Icon name="mdi:account-group" class="text-6xl text-gray-400 mx-auto mb-4" />
        <p class="text-gray-600">Chưa có user nào</p>
      </div>

      <!-- Table -->
      <div v-else class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
                <th class="px-6 py-3 text-left text-sm font-semibold">ID</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Họ tên</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Email</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">SĐT</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Vai trò</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Trạng thái</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-for="user in filteredUsers" :key="user.user_id" class="hover:bg-gray-50">
                <td class="px-6 py-4">{{ user.user_id }}</td>
                <td class="px-6 py-4 font-medium">{{ user.first_name }} {{ user.last_name }}</td>
                <td class="px-6 py-4">{{ user.email }}</td>
                <td class="px-6 py-4">{{ user.phone_number }}</td>
                <td class="px-6 py-4">
                  <span 
                    class="px-2 py-1 rounded-full text-xs font-medium"
                    :class="{
                      'bg-red-100 text-red-800': user.role === 'admin',
                      'bg-blue-100 text-blue-800': user.role === 'user',
                      'bg-gray-100 text-gray-800': user.role === 'guest',
                    }"
                  >
                    {{ user.role.toUpperCase() }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span 
                    class="px-2 py-1 rounded-full text-xs font-medium"
                    :class="user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                  >
                    {{ user.is_active ? 'Hoạt động' : 'Đã khóa' }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex gap-2">
                    <button @click="handleEdit(user)" class="text-blue-600 hover:text-blue-800">
                      <Icon name="mdi:pencil" class="text-xl" />
                    </button>
                    <button @click="handleDelete(user)" class="text-red-600 hover:text-red-800">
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
      <div class="bg-white rounded-lg p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h2 class="text-2xl font-bold mb-6">{{ editingUser ? 'Chỉnh sửa User' : 'Thêm User mới' }}</h2>
        
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Họ *</label>
              <input v-model="formData.last_name" type="text" class="input" required />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Tên *</label>
              <input v-model="formData.first_name" type="text" class="input" required />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Email *</label>
            <input v-model="formData.email" type="email" class="input" required />
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Số điện thoại *</label>
            <input v-model="formData.phone_number" type="tel" class="input" required />
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Vai trò</label>
            <select v-model="formData.role" class="input">
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="guest">Guest</option>
            </select>
          </div>

          <div>
            <label class="flex items-center">
              <input v-model="formData.is_active" type="checkbox" class="mr-2" />
              <span>Tài khoản hoạt động</span>
            </label>
          </div>

          <div class="flex gap-4 pt-4">
            <button type="submit" class="btn btn-primary flex-grow">
              {{ editingUser ? 'Cập nhật' : 'Tạo mới' }}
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

const users = ref<any[]>([]);
const loading = ref(false);
const searchQuery = ref('');
const filterRole = ref('');
const filterStatus = ref('');
const showCreateModal = ref(false);
const editingUser = ref<any>(null);

const formData = reactive({
  first_name: '',
  last_name: '',
  email: '',
  phone_number: '',
  role: 'user',
  is_active: true,
});

// Fetch users from API
const fetchUsers = async () => {
  loading.value = true;
  try {
    const response: any = await api.getAllUsers();
    console.log('Users response:', response);
    if (response.statusCode === 200) {
      // Check if data is in response.data or response.users
      users.value = response.data?.users || response.data || [];
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    alert('Lỗi khi tải danh sách users');
  } finally {
    loading.value = false;
  }
};

const filteredUsers = computed(() => {
  let userList = users.value;

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    userList = userList.filter(u => 
      u.first_name.toLowerCase().includes(query) ||
      u.last_name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query)
    );
  }

  if (filterRole.value) {
    userList = userList.filter(u => u.role === filterRole.value);
  }

  if (filterStatus.value) {
    userList = userList.filter(u => u.is_active === (filterStatus.value === 'true'));
  }

  return userList;
});

const handleEdit = (user: any) => {
  editingUser.value = user;
  Object.assign(formData, {
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    phone_number: user.phone_number,
    role: user.role,
    is_active: user.is_active,
  });
  showCreateModal.value = true;
};

const handleDelete = async (user: any) => {
  if (!confirm(`Bạn có chắc muốn xóa user ${user.email}?`)) {
    return;
  }

  try {
    const response: any = await api.deleteUser(user.user_id);
    if (response.statusCode === 200) {
      alert('Xóa user thành công!');
      await fetchUsers();
    } else {
      alert(response.message || 'Xóa user thất bại!');
    }
  } catch (error: any) {
    console.error('Error deleting user:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra khi xóa user');
  }
};

const handleSubmit = async () => {
  try {
    let response: any;
    
    if (editingUser.value) {
      // Update existing user
      response = await api.updateUser(editingUser.value.user_id, formData);
    } else {
      // Create new user
      response = await api.createUser(formData);
    }

    if (response.statusCode === 200 || response.statusCode === 201) {
      alert(editingUser.value ? 'Cập nhật user thành công!' : 'Tạo user thành công!');
      closeModal();
      await fetchUsers();
    } else {
      alert(response.message || 'Thao tác thất bại!');
    }
  } catch (error: any) {
    console.error('Error submitting user:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra');
  }
};

const closeModal = () => {
  showCreateModal.value = false;
  editingUser.value = null;
  Object.assign(formData, {
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    role: 'user',
    is_active: true,
  });
};

// Fetch users on mount
onMounted(() => {
  fetchUsers();
});

definePageMeta({
  layout: 'admin',
});

useHead({
  title: 'Quản lý Users',
});
</script>
