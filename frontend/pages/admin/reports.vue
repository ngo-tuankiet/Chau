<template>
  <div>
    <h1 class="text-3xl font-bold mb-8">Báo cáo & Thống kê</h1>

      <!-- Date Filter -->
      <div class="card p-6 mb-6">
        <div class="flex gap-4 items-end">
          <div class="flex-grow">
            <label class="block text-sm font-medium mb-1">Từ ngày</label>
            <input v-model="dateFrom" type="date" class="input w-full" />
          </div>
          <div class="flex-grow">
            <label class="block text-sm font-medium mb-1">Đến ngày</label>
            <input v-model="dateTo" type="date" class="input w-full" />
          </div>
          <button @click="fetchReport" class="btn btn-primary">
            <Icon name="mdi:refresh" class="mr-2" />
            Tải báo cáo
          </button>
          <button @click="exportReport" class="btn btn-secondary">
            <Icon name="mdi:download" class="mr-2" />
            Xuất Excel
          </button>
        </div>
      </div>

      <!-- Revenue Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="card p-6">
          <div class="flex items-center justify-between mb-2">
            <p class="text-gray-600 text-sm">Tổng doanh thu</p>
            <Icon name="mdi:currency-usd" class="text-3xl text-green-200" />
          </div>
          <p class="text-3xl font-bold text-green-600">{{ formatPrice(stats.totalRevenue) }}</p>
          <p class="text-sm text-gray-500 mt-1">{{ stats.totalBookings }} đơn đặt phòng</p>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between mb-2">
            <p class="text-gray-600 text-sm">Doanh thu phòng</p>
            <Icon name="mdi:bed" class="text-3xl text-blue-200" />
          </div>
          <p class="text-3xl font-bold text-blue-600">{{ formatPrice(stats.roomRevenue) }}</p>
          <p class="text-sm text-gray-500 mt-1">{{ ((stats.roomRevenue / stats.totalRevenue) * 100).toFixed(1) }}% tổng DT</p>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between mb-2">
            <p class="text-gray-600 text-sm">Doanh thu dịch vụ</p>
            <Icon name="mdi:room-service" class="text-3xl text-purple-200" />
          </div>
          <p class="text-3xl font-bold text-purple-600">{{ formatPrice(stats.serviceRevenue) }}</p>
          <p class="text-sm text-gray-500 mt-1">{{ ((stats.serviceRevenue / stats.totalRevenue) * 100).toFixed(1) }}% tổng DT</p>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between mb-2">
            <p class="text-gray-600 text-sm">Giá trị TB/đơn</p>
            <Icon name="mdi:calculator" class="text-3xl text-yellow-200" />
          </div>
          <p class="text-3xl font-bold text-yellow-600">{{ formatPrice(stats.avgBookingValue) }}</p>
          <p class="text-sm text-gray-500 mt-1">{{ stats.totalBookings }} đơn</p>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <!-- Revenue Chart -->
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">Doanh thu theo ngày</h2>
          <div class="h-64 flex items-end justify-between gap-2">
            <div 
              v-for="(day, index) in revenueByDay" 
              :key="index"
              class="flex-1 bg-primary-500 rounded-t hover:bg-primary-600 transition-all relative group"
              :style="{ height: (day.amount / maxDailyRevenue * 100) + '%' }"
              :title="`${day.date}: ${formatPrice(day.amount)}`"
            >
              <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-gray-800 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {{ day.date }}<br/>{{ formatPrice(day.amount) }}
              </div>
            </div>
          </div>
          <div class="flex justify-between mt-2 text-xs text-gray-600">
            <span>{{ revenueByDay[0]?.date }}</span>
            <span>{{ revenueByDay[revenueByDay.length - 1]?.date }}</span>
          </div>
        </div>

        <!-- Room Type Revenue -->
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">Doanh thu theo loại phòng</h2>
          <div class="space-y-3">
            <div v-for="room in roomTypeRevenue" :key="room.type" class="flex items-center">
              <div class="w-32 text-sm font-medium">{{ room.type }}</div>
              <div class="flex-grow">
                <div class="bg-gray-200 rounded-full h-6 overflow-hidden">
                  <div 
                    class="h-full rounded-full flex items-center justify-end px-2 text-xs text-white font-medium"
                    :class="room.color"
                    :style="{ width: (room.amount / stats.totalRevenue * 100) + '%' }"
                  >
                    {{ formatPrice(room.amount) }}
                  </div>
                </div>
              </div>
              <div class="w-20 text-right text-sm text-gray-600 ml-2">
                {{ ((room.amount / stats.totalRevenue) * 100).toFixed(1) }}%
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Services -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">Dịch vụ phổ biến nhất</h2>
          <div class="space-y-3">
            <div v-for="(service, index) in topServices" :key="service.name" class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold">
                {{ index + 1 }}
              </div>
              <div class="flex-grow">
                <p class="font-medium">{{ service.name }}</p>
                <p class="text-sm text-gray-600">{{ service.count }} lần sử dụng</p>
              </div>
              <div class="text-right">
                <p class="font-semibold text-primary-600">{{ formatPrice(service.revenue) }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Booking Status -->
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">Trạng thái đặt phòng</h2>
          <div class="space-y-3">
            <div class="flex items-center justify-between p-3 bg-green-50 rounded">
              <div class="flex items-center gap-3">
                <Icon name="mdi:check-circle" class="text-2xl text-green-600" />
                <span class="font-medium">Đã hoàn thành</span>
              </div>
              <span class="text-2xl font-bold text-green-600">{{ bookingStatus.completed }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-blue-50 rounded">
              <div class="flex items-center gap-3">
                <Icon name="mdi:clock-outline" class="text-2xl text-blue-600" />
                <span class="font-medium">Đang diễn ra</span>
              </div>
              <span class="text-2xl font-bold text-blue-600">{{ bookingStatus.ongoing }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-yellow-50 rounded">
              <div class="flex items-center gap-3">
                <Icon name="mdi:calendar-clock" class="text-2xl text-yellow-600" />
                <span class="font-medium">Chờ xác nhận</span>
              </div>
              <span class="text-2xl font-bold text-yellow-600">{{ bookingStatus.pending }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-red-50 rounded">
              <div class="flex items-center gap-3">
                <Icon name="mdi:close-circle" class="text-2xl text-red-600" />
                <span class="font-medium">Đã hủy</span>
              </div>
              <span class="text-2xl font-bold text-red-600">{{ bookingStatus.cancelled }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Detailed Table -->
      <div class="card p-6">
        <h2 class="text-xl font-bold mb-4">Chi tiết đặt phòng</h2>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-semibold">Ngày</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Mã booking</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Khách hàng</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Loại phòng</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Tiền phòng</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Dịch vụ</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Tổng</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-for="booking in detailedBookings" :key="booking.id" class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm">{{ booking.date }}</td>
                <td class="px-4 py-3 font-medium">#{{ booking.id }}</td>
                <td class="px-4 py-3 text-sm">{{ booking.customer }}</td>
                <td class="px-4 py-3 text-sm">{{ booking.roomType }}</td>
                <td class="px-4 py-3 text-sm">{{ formatPrice(booking.roomPrice) }}</td>
                <td class="px-4 py-3 text-sm">{{ formatPrice(booking.servicePrice) }}</td>
                <td class="px-4 py-3 font-semibold text-primary-600">{{ formatPrice(booking.total) }}</td>
              </tr>
            </tbody>
            <tfoot class="bg-gray-50 font-bold">
              <tr>
                <td colspan="4" class="px-4 py-3 text-right">Tổng cộng:</td>
                <td class="px-4 py-3">{{ formatPrice(stats.roomRevenue) }}</td>
                <td class="px-4 py-3">{{ formatPrice(stats.serviceRevenue) }}</td>
                <td class="px-4 py-3 text-primary-600">{{ formatPrice(stats.totalRevenue) }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'admin',
});

const today = new Date();
const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

const dateFrom = ref(firstDayOfMonth.toISOString().split('T')[0]);
const dateTo = ref(today.toISOString().split('T')[0]);
const loading = ref(false);

const stats = ref({
  totalRevenue: 0,
  roomRevenue: 0,
  serviceRevenue: 0,
  totalBookings: 0,
  avgBookingValue: 0,
});

const revenueByDay = ref<any[]>([]);

const maxDailyRevenue = computed(() => {
  if (revenueByDay.value.length === 0) return 1;
  return Math.max(...revenueByDay.value.map(d => d.amount));
});

const roomTypeRevenue = ref<any[]>([]);

const topServices = ref<any[]>([]);

const bookingStatus = ref({
  completed: 0,
  ongoing: 0,
  pending: 0,
  cancelled: 0,
});

const detailedBookings = ref<any[]>([]);

const fetchReport = async () => {
  loading.value = true;
  try {
    const api = useApi();
    const response: any = await api.getRevenueReport(dateFrom.value, dateTo.value);
    
    if (response.statusCode === 200) {
      const data = response.data;
      
      // Update stats
      stats.value = {
        totalRevenue: data.summary.total_revenue,
        roomRevenue: data.summary.room_revenue,
        serviceRevenue: data.summary.service_revenue,
        avgBookingValue: data.summary.avg_booking_value,
        totalBookings: data.summary.total_bookings,
      };
      
      // Update revenue by day chart
      revenueByDay.value = Object.entries(data.revenue_by_day).map(([date, amount]: any) => ({
        date,
        amount,
      }));
      
      // Update room type revenue
      const totalRoomRevenue = Object.values(data.revenue_by_room_type).reduce((sum: number, val: any) => sum + val, 0);
      const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500', 'bg-pink-500', 'bg-indigo-500'];
      roomTypeRevenue.value = Object.entries(data.revenue_by_room_type).map(([type, amount]: any, index: number) => ({
        type,
        amount,
        color: colors[index % colors.length],
      }));
      
      // Update top services
      topServices.value = data.top_services.map((s: any) => ({
        name: s.service_name,
        count: s.count,
        revenue: s.revenue,
      }));
      
      // Update booking status
      bookingStatus.value = {
        completed: data.status_breakdown.checked_out,
        ongoing: data.status_breakdown.checked_in,
        pending: data.status_breakdown.pending + data.status_breakdown.confirmed,
        cancelled: 0, // Not included in revenue report
      };
      
      // Update detailed bookings
      detailedBookings.value = data.bookings.map((b: any) => ({
        id: b.booking_id,
        date: new Date(b.check_in_date).toLocaleDateString('vi-VN'),
        customer: b.guest_name,
        roomType: b.room_type,
        roomPrice: b.room_price || 0,
        servicePrice: b.service_price || 0,
        total: b.total_price,
        status: b.booking_status,
      }));
    }
  } catch (e: any) {
    console.error('Error fetching report:', e);
    alert(e.data?.message || 'Lỗi khi tải báo cáo');
  } finally {
    loading.value = false;
  }
};

// Fetch report on mount
onMounted(() => {
  fetchReport();
});

const exportReport = () => {
  const esc = (v: any) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const bookingRows = detailedBookings.value
    .map(
      (b) => `<tr>
        <td>#${esc(b.id)}</td>
        <td>${esc(b.date)}</td>
        <td>${esc(b.customer)}</td>
        <td>${esc(b.roomType)}</td>
        <td>${esc(b.roomPrice)}</td>
        <td>${esc(b.servicePrice)}</td>
        <td>${esc(b.total)}</td>
        <td>${esc(b.status)}</td>
      </tr>`
    )
    .join('');

  const roomTypeRows = roomTypeRevenue.value
    .map(
      (r) => `<tr><td>${esc(r.type)}</td><td>${esc(r.amount)}</td></tr>`
    )
    .join('');

  const serviceRows = topServices.value
    .map(
      (s) => `<tr><td>${esc(s.name)}</td><td>${esc(s.count)}</td><td>${esc(s.revenue)}</td></tr>`
    )
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
    <head><meta charset="UTF-8"></head>
    <body>
      <h2>Báo cáo doanh thu (${esc(dateFrom.value)} - ${esc(dateTo.value)})</h2>
      <table border="1">
        <tr><th>Tổng doanh thu</th><th>Doanh thu phòng</th><th>Doanh thu dịch vụ</th><th>Tổng đơn</th><th>Giá trị TB/đơn</th></tr>
        <tr>
          <td>${esc(stats.value.totalRevenue)}</td>
          <td>${esc(stats.value.roomRevenue)}</td>
          <td>${esc(stats.value.serviceRevenue)}</td>
          <td>${esc(stats.value.totalBookings)}</td>
          <td>${esc(stats.value.avgBookingValue)}</td>
        </tr>
      </table>
      <br/>
      <h3>Doanh thu theo loại phòng</h3>
      <table border="1">
        <tr><th>Loại phòng</th><th>Doanh thu (VNĐ)</th></tr>
        ${roomTypeRows}
      </table>
      <br/>
      <h3>Dịch vụ phổ biến</h3>
      <table border="1">
        <tr><th>Dịch vụ</th><th>Số lượt</th><th>Doanh thu (VNĐ)</th></tr>
        ${serviceRows}
      </table>
      <br/>
      <h3>Chi tiết đơn đặt phòng</h3>
      <table border="1">
        <tr><th>Mã đơn</th><th>Ngày nhận</th><th>Khách hàng</th><th>Loại phòng</th><th>Tiền phòng</th><th>Tiền dịch vụ</th><th>Tổng tiền</th><th>Trạng thái</th></tr>
        ${bookingRows}
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bao-cao-doanh-thu-${dateFrom.value || 'all'}_${dateTo.value || 'all'}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

useHead({
  title: 'Báo cáo & Thống kê - Admin',
});
</script>
