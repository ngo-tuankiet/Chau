<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full">
      <div class="text-center mb-8">
        <Icon name="mdi:hotel" class="text-6xl text-primary-600 mx-auto mb-4" />
        <h2 class="text-3xl font-bold text-gray-900">Đăng nhập</h2>
        <p class="mt-2 text-gray-600">Chào mừng bạn quay lại!</p>
      </div>

      <div class="card p-8">
        <form @submit.prevent="handleLogin" class="space-y-6">
          <div>
            <label class="block text-sm font-medium mb-1">Email</label>
            <input 
              v-model="form.email" 
              type="email" 
              class="input"
              placeholder="your.email@example.com"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Mật khẩu</label>
            <input 
              v-model="form.password" 
              type="password" 
              class="input"
              placeholder="••••••••"
              required
            />
          </div>

          <div class="flex items-center justify-between">
            <label class="flex items-center">
              <input type="checkbox" class="mr-2" />
              <span class="text-sm text-gray-600">Ghi nhớ đăng nhập</span>
            </label>
            <NuxtLink to="/auth/forgot-password" class="text-sm text-primary-600 hover:text-primary-700">
              Quên mật khẩu?
            </NuxtLink>
          </div>

          <div v-if="error" class="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
            {{ error }}
          </div>

          <button 
            type="submit" 
            class="btn btn-primary w-full"
            :disabled="loading"
          >
            <span v-if="loading">Đang xử lý...</span>
            <span v-else>Đăng nhập</span>
          </button>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            Chưa có tài khoản?
            <NuxtLink to="/auth/register" class="text-primary-600 hover:text-primary-700 font-medium">
              Đăng ký ngay
            </NuxtLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore();
const router = useRouter();
const api = useApi();

const form = reactive({
  email: '',
  password: '',
});

const loading = ref(false);
const error = ref('');

const handleLogin = async () => {
  loading.value = true;
  error.value = '';

  try {
    const response = await api.login(form.email, form.password);
    
    console.log('Login response:', response);

    if (response.statusCode === 200 && response.data) {
      const { token, user } = response.data;
      
      // Lưu auth vào store
      authStore.setAuth({
        userId: user.userId,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone || '',
        role: user.role,
      }, token);
      
      console.log('Auth saved:', { user: authStore.user, token: authStore.token });

      // Chuyển hướng dựa vào role
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } else {
      error.value = response.message || 'Đăng nhập thất bại';
    }
  } catch (e: any) {
    console.error('Login error:', e);
    error.value = e.data?.message || e.message || 'Đã có lỗi xảy ra';
  } finally {
    loading.value = false;
  }
};

useHead({
  title: 'Đăng nhập',
});
</script>
