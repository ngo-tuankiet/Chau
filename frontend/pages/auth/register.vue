<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full">
      <div class="text-center mb-8">
        <Icon name="mdi:hotel" class="text-6xl text-primary-600 mx-auto mb-4" />
        <h2 class="text-3xl font-bold text-gray-900">Đăng ký tài khoản</h2>
        <p class="mt-2 text-gray-600">Tạo tài khoản mới để đặt phòng</p>
      </div>

      <div class="card p-8">
        <form @submit.prevent="handleRegister" class="space-y-4">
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

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Họ</label>
              <input 
                v-model="form.last_name" 
                type="text" 
                class="input"
                placeholder="Nguyễn"
                required
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Tên</label>
              <input 
                v-model="form.first_name" 
                type="text" 
                class="input"
                placeholder="Văn A"
                required
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Số điện thoại</label>
            <input 
              v-model="form.phone_number" 
              type="tel" 
              class="input"
              placeholder="0123456789"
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
              minlength="6"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Xác nhận mật khẩu</label>
            <input 
              v-model="form.confirmPassword" 
              type="password" 
              class="input"
              placeholder="••••••••"
              required
            />
          </div>

          <div v-if="error" class="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
            {{ error }}
          </div>

          <div v-if="success" class="bg-green-50 text-green-600 p-3 rounded-lg text-sm">
            {{ success }}
          </div>

          <button type="submit" class="btn btn-primary w-full" :disabled="loading">
            <span v-if="loading">Đang đăng ký...</span>
            <span v-else>Đăng ký</span>
          </button>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            Đã có tài khoản?
            <NuxtLink to="/auth/login" class="text-primary-600 hover:text-primary-700 font-medium">
              Đăng nhập ngay
            </NuxtLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter();
const api = useApi();

const form = reactive({
  email: '',
  first_name: '',
  last_name: '',
  phone_number: '',
  password: '',
  confirmPassword: '',
});

const loading = ref(false);
const error = ref('');
const success = ref('');

const handleRegister = async () => {
  loading.value = true;
  error.value = '';
  success.value = '';

  // Validate password match
  if (form.password !== form.confirmPassword) {
    error.value = 'Mật khẩu xác nhận không khớp';
    loading.value = false;
    return;
  }

  // Validate password length
  if (form.password.length < 6) {
    error.value = 'Mật khẩu phải có ít nhất 6 ký tự';
    loading.value = false;
    return;
  }

  try {
    const response = await api.register({
      email: form.email,
      first_name: form.first_name,
      last_name: form.last_name,
      phone_number: form.phone_number,
      password: form.password,
    });

    console.log('Register response:', response);

    if (response.statusCode === 200) {
      success.value = 'Đăng ký thành công! Đang chuyển đến trang đăng nhập...';
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push('/auth/login');
      }, 2000);
    } else {
      error.value = response.message || 'Đăng ký thất bại';
    }
  } catch (e: any) {
    console.error('Register error:', e);
    error.value = e.data?.message || e.message || 'Đã có lỗi xảy ra';
  } finally {
    loading.value = false;
  }
};

useHead({
  title: 'Đăng ký',
});
</script>
