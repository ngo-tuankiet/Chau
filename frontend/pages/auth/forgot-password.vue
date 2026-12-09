<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full">
      <div class="text-center mb-8">
        <h2 class="text-3xl font-bold text-gray-900">Quên mật khẩu</h2>
        <p class="mt-2 text-sm text-gray-600">
          Nhập email của bạn để đặt lại mật khẩu
        </p>
      </div>

      <div class="card p-8">
        <!-- Step 1: Enter Email -->
        <div v-if="step === 1">
          <form @submit.prevent="handleSendOtp" class="space-y-6">
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                id="email"
                v-model="formData.email"
                type="email"
                required
                class="input w-full"
                placeholder="example@email.com"
              />
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="btn btn-primary w-full"
            >
              <Icon v-if="loading" name="mdi:loading" class="animate-spin mr-2" />
              {{ loading ? 'Đang gửi...' : 'Gửi mã OTP' }}
            </button>
          </form>
        </div>

        <!-- Step 2: Verify OTP -->
        <div v-else-if="step === 2">
          <form @submit.prevent="handleVerifyOtp" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Mã OTP
              </label>
              <p class="text-sm text-gray-600 mb-3">
                Mã OTP đã được gửi đến email: <strong>{{ formData.email }}</strong>
              </p>
              <input
                v-model="formData.otp"
                type="text"
                required
                maxlength="6"
                class="input w-full text-center text-2xl tracking-widest"
                placeholder="000000"
              />
            </div>

            <div class="flex gap-3">
              <button
                type="button"
                @click="step = 1"
                class="btn btn-secondary flex-1"
              >
                Quay lại
              </button>
              <button
                type="submit"
                :disabled="loading"
                class="btn btn-primary flex-1"
              >
                <Icon v-if="loading" name="mdi:loading" class="animate-spin mr-2" />
                {{ loading ? 'Đang xác thực...' : 'Xác thực OTP' }}
              </button>
            </div>
          </form>
        </div>

        <!-- Step 3: Enter New Password -->
        <div v-else-if="step === 3">
          <form @submit.prevent="handleResetPassword" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Mật khẩu mới
              </label>
              <input
                v-model="formData.newPassword"
                type="password"
                required
                minlength="6"
                class="input w-full"
                placeholder="Nhập mật khẩu mới"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Xác nhận mật khẩu
              </label>
              <input
                v-model="formData.confirmPassword"
                type="password"
                required
                minlength="6"
                class="input w-full"
                placeholder="Nhập lại mật khẩu"
              />
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="btn btn-primary w-full"
            >
              <Icon v-if="loading" name="mdi:loading" class="animate-spin mr-2" />
              {{ loading ? 'Đang đặt lại...' : 'Đặt lại mật khẩu' }}
            </button>
          </form>
        </div>

        <!-- Success Message -->
        <div v-else-if="step === 4" class="text-center py-6">
          <Icon name="mdi:check-circle" class="text-6xl text-green-500 mx-auto mb-4" />
          <h3 class="text-xl font-bold text-gray-900 mb-2">Đặt lại mật khẩu thành công!</h3>
          <p class="text-gray-600 mb-6">Bạn có thể đăng nhập với mật khẩu mới</p>
          <NuxtLink to="/auth/login" class="btn btn-primary">
            Đăng nhập ngay
          </NuxtLink>
        </div>

        <!-- Back to Login -->
        <div v-if="step < 4" class="mt-6 text-center">
          <NuxtLink to="/auth/login" class="text-sm text-primary-600 hover:text-primary-700">
            ← Quay lại đăng nhập
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const api = useApi();
const router = useRouter();

const step = ref(1);
const loading = ref(false);

const formData = reactive({
  email: '',
  otp: '',
  newPassword: '',
  confirmPassword: '',
});

const handleSendOtp = async () => {
  loading.value = true;
  try {
    const response: any = await api.sendOtp(formData.email);
    if (response.statusCode === 200) {
      step.value = 2;
      alert('Mã OTP đã được gửi đến email của bạn!');
    } else {
      alert(response.message || 'Gửi OTP thất bại!');
    }
  } catch (error: any) {
    console.error('Error sending OTP:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra khi gửi OTP');
  } finally {
    loading.value = false;
  }
};

const handleVerifyOtp = async () => {
  loading.value = true;
  try {
    const response: any = await api.verifyOtp(formData.email, formData.otp);
    if (response.statusCode === 200) {
      step.value = 3;
    } else {
      alert(response.message || 'Mã OTP không chính xác!');
    }
  } catch (error: any) {
    console.error('Error verifying OTP:', error);
    alert(error.data?.message || 'Mã OTP không chính xác hoặc đã hết hạn');
  } finally {
    loading.value = false;
  }
};

const handleResetPassword = async () => {
  if (formData.newPassword !== formData.confirmPassword) {
    alert('Mật khẩu xác nhận không khớp!');
    return;
  }

  if (formData.newPassword.length < 6) {
    alert('Mật khẩu phải có ít nhất 6 ký tự!');
    return;
  }

  loading.value = true;
  try {
    const response: any = await api.resetPassword(formData.email, formData.newPassword);
    if (response.statusCode === 200) {
      step.value = 4;
    } else {
      alert(response.message || 'Đặt lại mật khẩu thất bại!');
    }
  } catch (error: any) {
    console.error('Error resetting password:', error);
    alert(error.data?.message || 'Đã có lỗi xảy ra khi đặt lại mật khẩu');
  } finally {
    loading.value = false;
  }
};

useHead({
  title: 'Quên mật khẩu',
});
</script>
