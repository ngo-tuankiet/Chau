<template>
  <div>
    <h1 class="text-3xl font-bold mb-8">Tổng quan hệ thống</h1>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <Icon name="mdi:loading" class="text-6xl animate-spin text-primary-600 mx-auto mb-4" />
      <p class="text-gray-600">Đang tải dữ liệu...</p>
    </div>

    <!-- Dashboard Content -->
    <div v-else>
      <!-- Quick Stats -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="card p-6">
          <div class="flex items-center justify-between mb-4">
            <div>
              <p class="text-sm text-gray-600">Tổng đặt phòng</p>
              <p class="text-3xl font-bold text-primary-600">{{ stats.totalBookings }}</p>
            </div>
            <Icon name="mdi:calendar-check" class="text-5xl text-primary-200" />
          </div>
          <div class="text-sm text-gray-500">
            <span class="text-green-600 font-semibold">+{{ stats.newBookingsToday }}</span> hôm nay
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between mb-4">
            <div>
              <p class="text-sm text-gray-600">Phòng đang thuê</p>
              <p class="text-3xl font-bold text-blue-600">{{ stats.occupiedRooms }}</p>
            </div>
            <Icon name="mdi:bed" class="text-5xl text-blue-200" />
          </div>
          <div class="text-sm text-gray-500">
            Tổng số: {{ stats.totalRooms }} phòng
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between mb-4">
            <div>
              <p class="text-sm text-gray-600">Doanh thu tháng này</p>
              <p class="text-3xl font-bold text-green-600">{{ formatPrice(stats.monthlyRevenue) }}</p>
            </div>
            <Icon name="mdi:currency-usd" class="text-5xl text-green-200" />
          </div>
          <div class="text-sm text-gray-500">
            Trung bình/ngày: {{ formatPrice(stats.dailyAvgRevenue) }}
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between mb-4">
            <div>
              <p class="text-sm text-gray-600">Khách hàng</p>
              <p class="text-3xl font-bold text-purple-600">{{ stats.totalUsers }}</p>
            </div>
            <Icon name="mdi:account-group" class="text-5xl text-purple-200" />
          </div>
          <div class="text-sm text-gray-500">
            <span class="text-green-600 font-semibold">+{{ stats.newUsersThisMonth }}</span> tháng này
          </div>
        </div>
      </div>

      <!-- Booking Status Overview -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">Trạng thái đặt phòng</h2>
          <div class="space-y-3">
            <div class="flex items-center justify-between p-3 bg-yellow-50 rounded">
              <div class="flex items-center gap-3">
                <Icon name="mdi:clock-outline" class="text-2xl text-yellow-600" />
                <span class="font-medium">Chờ xác nhận</span>
              </div>
              <span class="text-2xl font-bold text-yellow-600">{{ bookingStatus.pending }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-green-50 rounded">
              <div class="flex items-center gap-3">
                <Icon name="mdi:check-circle" class="text-2xl text-green-600" />
                <span class="font-medium">Đã xác nhận</span>
              </div>
              <span class="text-2xl font-bold text-green-600">{{ bookingStatus.confirmed }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-blue-50 rounded">
              <div class="flex items-center gap-3">
                <Icon name="mdi:account-check" class="text-2xl text-blue-600" />
                <span class="font-medium">Đang diễn ra</span>
              </div>
              <span class="text-2xl font-bold text-blue-600">{{ bookingStatus.checked_in }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div class="flex items-center gap-3">
                <Icon name="mdi:check-all" class="text-2xl text-gray-600" />
                <span class="font-medium">Đã hoàn thành</span>
              </div>
              <span class="text-2xl font-bold text-gray-600">{{ bookingStatus.checked_out }}</span>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">Tỷ lệ lấp đầy phòng</h2>
          <div class="space-y-4">
            <div>
              <div class="flex justify-between text-sm mb-2">
                <span class="text-gray-600">Phòng đang thuê</span>
                <span class="font-semibold">{{ occupancyRate }}%</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-4">
                <div 
                  class="bg-primary-600 h-4 rounded-full transition-all duration-500"
                  :style="{ width: occupancyRate + '%' }"
                ></div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4 mt-6">
              <div class="text-center p-4 bg-green-50 rounded">
                <p class="text-sm text-gray-600">Phòng trống</p>
                <p class="text-2xl font-bold text-green-600">{{ stats.availableRooms }}</p>
              </div>
              <div class="text-center p-4 bg-yellow-50 rounded">
                <p class="text-sm text-gray-600">Bảo trì</p>
                <p class="text-2xl font-bold text-yellow-600">{{ stats.maintenanceRooms }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Bookings -->
      <div class="card p-6 mb-8">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold">Đặt phòng gần đây</h2>
          <NuxtLink to="/admin/bookings" class="text-primary-600 hover:text-primary-700 text-sm font-medium">
            Xem tất cả →
          </NuxtLink>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-semibold">Mã</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Khách hàng</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Phòng</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Ngày đặt</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Trạng thái</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Tổng tiền</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-for="booking in recentBookings" :key="booking.booking_id" class="hover:bg-gray-50">
                <td class="px-4 py-3 font-medium">#{{ booking.booking_id }}</td>
                <td class="px-4 py-3">{{ booking.guest_name }}</td>
                <td class="px-4 py-3">{{ booking.room_number }}</td>
                <td class="px-4 py-3 text-sm">{{ formatDate(booking.created_at) }}</td>
                <td class="px-4 py-3">
                  <span 
                    class="px-2 py-1 rounded-full text-xs font-medium"
                    :class="{
                      'bg-yellow-100 text-yellow-800': booking.booking_status === 'pending',
                      'bg-green-100 text-green-800': booking.booking_status === 'confirmed',
                      'bg-blue-100 text-blue-800': booking.booking_status === 'checked_in',
                    }"
                  >
                    {{ getStatusText(booking.booking_status) }}
                  </span>
                </td>
                <td class="px-4 py-3 font-semibold text-primary-600">{{ formatPrice(booking.total_price) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <NuxtLink to="/admin/bookings" class="card p-6 hover:shadow-lg transition-shadow text-center">
          <Icon name="mdi:calendar-check" class="text-4xl text-primary-600 mx-auto mb-2" />
          <h3 class="font-semibold">Quản lý đặt phòng</h3>
        </NuxtLink>
        <NuxtLink to="/admin/rooms" class="card p-6 hover:shadow-lg transition-shadow text-center">
          <Icon name="mdi:bed" class="text-4xl text-blue-600 mx-auto mb-2" />
          <h3 class="font-semibold">Quản lý phòng</h3>
        </NuxtLink>
        <NuxtLink to="/admin/users" class="card p-6 hover:shadow-lg transition-shadow text-center">
          <Icon name="mdi:account-group" class="text-4xl text-purple-600 mx-auto mb-2" />
          <h3 class="font-semibold">Quản lý khách hàng</h3>
        </NuxtLink>
        <NuxtLink to="/admin/reports" class="card p-6 hover:shadow-lg transition-shadow text-center">
          <Icon name="mdi:chart-bar" class="text-4xl text-green-600 mx-auto mb-2" />
          <h3 class="font-semibold">Báo cáo thống kê</h3>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const api = useApi();
const loading = ref(true);

const stats = ref({
  totalBookings: 0,
  newBookingsToday: 0,
  occupiedRooms: 0,
  totalRooms: 0,
  availableRooms: 0,
  maintenanceRooms: 0,
  monthlyRevenue: 0,
  dailyAvgRevenue: 0,
  totalUsers: 0,
  newUsersThisMonth: 0,
});

const bookingStatus = ref({
  pending: 0,
  confirmed: 0,
  checked_in: 0,
  checked_out: 0,
});

const recentBookings = ref<any[]>([]);

const occupancyRate = computed(() => {
  if (stats.value.totalRooms === 0) return 0;
  return Math.round((stats.value.occupiedRooms / stats.value.totalRooms) * 100);
});

const fetchDashboardData = async () => {
  loading.value = true;
  try {
    // Fetch all data in parallel
    const [bookingsRes, roomsRes, usersRes] = await Promise.all([
      api.getAllBookings(),
      api.adminGetAllRooms(),
      api.getAllUsers(),
    ]);

    // Process bookings
    if (bookingsRes.statusCode === 200) {
      const bookings = bookingsRes.data || [];
      console.log('📊 Dashboard - Total bookings from API:', bookings.length);
      console.log('📊 Dashboard - Bookings data:', bookings);
      stats.value.totalBookings = bookings.length;
      
      const today = new Date().toDateString();
      stats.value.newBookingsToday = bookings.filter((b: any) => 
        new Date(b.created_at).toDateString() === today
      ).length;

      // Booking status breakdown
      bookingStatus.value = {
        pending: bookings.filter((b: any) => b.booking_status === 'pending').length,
        confirmed: bookings.filter((b: any) => b.booking_status === 'confirmed').length,
        checked_in: bookings.filter((b: any) => b.booking_status === 'checked_in').length,
        checked_out: bookings.filter((b: any) => b.booking_status === 'checked_out').length,
      };

      // Monthly revenue
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const monthlyBookings = bookings.filter((b: any) => {
        const bookingDate = new Date(b.created_at);
        return bookingDate.getMonth() === currentMonth && 
               bookingDate.getFullYear() === currentYear &&
               b.booking_status !== 'cancelled';
      });
      stats.value.monthlyRevenue = monthlyBookings.reduce((sum: number, b: any) => 
        sum + Number(b.total_price || 0), 0
      );

      const daysInMonth = new Date().getDate();
      stats.value.dailyAvgRevenue = Math.round(stats.value.monthlyRevenue / daysInMonth);

      // Recent bookings (last 5)
      recentBookings.value = bookings
        .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5)
        .map((b: any) => ({
          booking_id: b.booking_id,
          guest_name: `${b.user?.first_name || ''} ${b.user?.last_name || ''}`.trim() || 'N/A',
          room_number: b.room?.room_number || 'N/A',
          created_at: b.created_at,
          booking_status: b.booking_status,
          total_price: b.total_price,
        }));
    }

    // Process rooms
    if (roomsRes.statusCode === 200) {
      const rooms = roomsRes.data?.rooms || [];
      stats.value.totalRooms = rooms.length;
      stats.value.occupiedRooms = rooms.filter((r: any) => r.status === 'occupied').length;
      stats.value.availableRooms = rooms.filter((r: any) => r.status === 'available').length;
      stats.value.maintenanceRooms = rooms.filter((r: any) => r.status === 'maintenance').length;
    }

    // Process users
    if (usersRes.statusCode === 200) {
      const users = usersRes.data?.users || [];
      stats.value.totalUsers = users.length;
      
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      stats.value.newUsersThisMonth = users.filter((u: any) => {
        const createdDate = new Date(u.created_at);
        return createdDate.getMonth() === currentMonth && 
               createdDate.getFullYear() === currentYear;
      }).length;
    }
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
  } finally {
    loading.value = false;
  }
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    checked_in: 'Đang diễn ra',
    checked_out: 'Hoàn thành',
    cancelled: 'Đã hủy',
  };
  return statusMap[status] || status;
};

onMounted(() => {
  fetchDashboardData();
});

definePageMeta({
  layout: 'admin',
  keepalive: false,
});

useHead({
  title: 'Dashboard - Admin',
});
</script>
