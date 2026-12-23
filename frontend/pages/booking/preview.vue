<template>
  <div class="py-12 bg-gray-50 min-h-screen">
    <div class="container-custom max-w-6xl">
      <h1 class="text-4xl font-bold mb-8">Xem trước đặt phòng</h1>

      <div v-if="bookingStore.hasBookingData" class="space-y-6">
        <!-- Booking Info -->
        <div class="card p-6">
          <h2 class="text-2xl font-bold mb-4">Thông tin đặt phòng</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p class="text-sm text-gray-600">Nhận phòng</p>
              <p class="font-semibold">
                {{ formatDate(bookingStore.checkIn) }}
              </p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Trả phòng</p>
              <p class="font-semibold">
                {{ formatDate(bookingStore.checkOut) }}
              </p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Số đêm</p>
              <p class="font-semibold">{{ bookingStore.totalNights }} đêm</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Khách</p>
              <p class="font-semibold">
                {{ bookingStore.adults }} người lớn,
                {{ bookingStore.children }} trẻ em
              </p>
            </div>
          </div>
        </div>

        <!-- Rooms Preview -->
        <div
          v-for="(roomBooking, index) in roomsPreview"
          :key="index"
          class="card p-6"
        >
          <div class="flex gap-6">
            <img
              :src="getRoomImageUrl(roomBooking.room.images)"
              :alt="roomBooking.room.type_name"
              class="w-48 h-32 object-cover rounded-lg"
            />
            <div class="flex-grow">
              <h3 class="text-2xl font-bold mb-2">
                {{ roomBooking.room.type_name }}
              </h3>
              <p class="text-gray-600 mb-2">
                Số lượng: {{ roomBooking.quantity }} phòng
              </p>

              <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p class="text-sm text-gray-600">Giá phòng/đêm</p>
                  <p class="font-semibold text-primary-600">
                    {{ formatPrice(roomBooking.room.base_price) }}
                  </p>
                </div>
                <div>
                  <p class="text-sm text-gray-600">Tổng tiền phòng</p>
                  <p class="font-semibold">
                    {{ formatPrice(roomBooking.totalRoomPrice) }}
                  </p>
                </div>
              </div>

              <!-- Services -->
              <div
                v-if="
                  roomBooking.available_services &&
                  roomBooking.available_services.length > 0
                "
                class="mb-4"
              >
                <h4 class="font-semibold mb-2">Dịch vụ bổ sung</h4>
                <div class="space-y-2">
                  <!-- Dịch vụ đã chọn -->
                  <div
                    v-for="service in roomBooking.services"
                    :key="service.service_id"
                    class="p-3 border rounded-lg bg-green-50 border-green-200"
                  >
                    <div class="flex items-center justify-between">
                      <div class="flex items-center">
                        <Icon
                          name="mdi:check-circle"
                          class="text-green-600 mr-3"
                        />
                        <div>
                          <p class="font-medium">{{ service.service_name }}</p>
                          <p class="text-sm text-gray-600">
                            {{ formatPrice(service.price) }} x
                            {{ service.quantity }}
                          </p>
                        </div>
                      </div>
                      <span class="font-semibold text-green-600">
                        {{ formatPrice(service.price * service.quantity) }}
                      </span>
                    </div>
                  </div>

                  <!-- Dịch vụ khả dụng khác -->
                  <div
                    v-for="availService in roomBooking.available_services"
                    :key="availService.service_id"
                    class="p-3 border rounded-lg"
                  >
                    <div class="flex items-center justify-between">
                      <div>
                        <p class="font-medium text-gray-600">
                          {{ availService.service_name }}
                        </p>
                        <p class="text-sm text-gray-500">
                          {{ formatPrice(availService.price) }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Promotions -->
              <div
                v-if="
                  roomBooking.applied_promotions &&
                  roomBooking.applied_promotions.length > 0
                "
                class="mb-4"
              >
                <h4 class="font-semibold mb-2">Mã khuyến mãi</h4>
                <div class="space-y-2">
                  <div
                    v-for="promo in roomBooking.applied_promotions"
                    :key="promo.promotion_id"
                    class="p-3 border rounded-lg bg-yellow-50 border-yellow-200"
                  >
                    <div class="flex items-center justify-between">
                      <div class="flex items-center">
                        <Icon
                          name="mdi:ticket-percent"
                          class="text-yellow-600 mr-3"
                        />
                        <div>
                          <p class="font-medium">{{ promo.promotion_name }}</p>
                          <p class="text-sm text-gray-600">
                            {{ promo.description }}
                          </p>
                        </div>
                      </div>
                      <span class="text-yellow-600 font-semibold">
                        {{
                          promo.type_name === "Giảm theo %"
                            ? `-${promo.discount_value}%`
                            : `-${formatPrice(promo.discount_value)}`
                        }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Tổng tiền phòng sau giảm giá -->
              <div
                v-if="
                  roomBooking.applied_promotions &&
                  roomBooking.applied_promotions.length > 0
                "
                class="pt-3 border-t"
              >
                <div class="flex justify-between items-center">
                  <span class="font-semibold">Tổng tiền phòng này:</span>
                  <span class="text-xl font-bold text-primary-600">
                    {{ formatPrice(roomBooking.total_price_after_discount) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Promotion Code Section -->
        <div class="card p-6">
          <h2 class="text-2xl font-bold mb-4">
            <Icon name="mdi:ticket-percent" class="mr-2" />
            Mã khuyến mại
          </h2>

          <!-- Available Promotions -->
          <div v-if="availablePromotions.length > 0" class="mb-4">
            <p class="text-sm text-gray-600 mb-3">
              Các mã khuyến mại khả dụng:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div
                v-for="promo in availablePromotions"
                :key="promo.promotion_id"
                class="p-3 border rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300 cursor-pointer hover:shadow-md transition-all"
                @click="applyPromotionCode(promo.promotion_code)"
              >
                <div class="flex items-center justify-between mb-2">
                  <span class="font-mono font-bold text-orange-600">{{
                    promo.promotion_code
                  }}</span>
                  <span
                    v-if="promo.promotion_type === 'percentage'"
                    class="text-sm font-semibold text-green-600"
                  >
                    -{{ promo.discount_value }}%
                  </span>
                  <span v-else class="text-sm font-semibold text-green-600">
                    -{{ formatPrice(promo.discount_value) }}
                  </span>
                </div>
                <p class="text-sm text-gray-700">{{ promo.promotion_name }}</p>
                <p class="text-xs text-gray-500 mt-1">
                  HSD: {{ formatDate(promo.end_date) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Manual Input -->
          <div class="flex gap-3">
            <input
              v-model="promoCode"
              type="text"
              placeholder="Nhập mã khuyến mại"
              class="flex-grow px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 uppercase"
              @keyup.enter="validatePromoCode"
            />
            <button
              @click="validatePromoCode"
              :disabled="!promoCode || validatingPromo"
              class="btn btn-primary"
              :class="{
                'opacity-50 cursor-not-allowed': !promoCode || validatingPromo,
              }"
            >
              {{ validatingPromo ? "Đang kiểm tra..." : "Áp dụng" }}
            </button>
          </div>

          <!-- Promo Message -->
          <div
            v-if="promoMessage"
            class="mt-3 p-3 rounded-lg"
            :class="promoMessageClass"
          >
            <p class="text-sm">{{ promoMessage }}</p>
          </div>

          <!-- Applied Promo -->
          <div
            v-if="appliedPromotion"
            class="mt-4 p-4 bg-green-50 border border-green-300 rounded-lg"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <Icon
                  name="mdi:check-circle"
                  class="text-green-600 text-xl mr-3"
                />
                <div>
                  <p class="font-bold text-green-800">
                    {{ appliedPromotion.promotion_code }}
                  </p>
                  <p class="text-sm text-green-700">
                    {{ appliedPromotion.promotion_name }}
                  </p>
                </div>
              </div>
              <button
                @click="removePromoCode"
                class="text-red-600 hover:text-red-800"
                title="Xóa mã"
              >
                <Icon name="mdi:close-circle" class="text-xl" />
              </button>
            </div>
          </div>
        </div>

        <!-- Hotel Services (Dịch vụ khách sạn) -->
        <div v-if="hotelServices.length > 0" class="card p-6">
          <h2 class="text-2xl font-bold mb-4">
            <Icon name="mdi:room-service" class="mr-2" />
            Dịch vụ khách sạn
          </h2>
          <p class="text-gray-600 mb-4">
            Chọn các dịch vụ bổ sung để nâng cao trải nghiệm của bạn
          </p>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label
              v-for="hotelService in hotelServices"
              :key="hotelService.service_id"
              class="flex items-center p-4 border rounded-lg cursor-pointer transition-all"
              :class="
                selectedHotelServices.includes(hotelService.service_id)
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
              "
            >
              <input
                type="checkbox"
                :value="hotelService.service_id"
                v-model="selectedHotelServices"
                @change="updateHotelServices"
                class="mr-3 w-5 h-5 text-primary-600 focus:ring-primary-500"
              />
              <div class="flex-grow">
                <div class="flex items-center justify-between mb-1">
                  <p class="font-semibold">{{ hotelService.service_name }}</p>
                  <span class="text-primary-600 font-bold">{{
                    formatPrice(hotelService.price)
                  }}</span>
                </div>
                <p class="text-sm text-gray-600">
                  {{ hotelService.description }}
                </p>
              </div>
            </label>
          </div>

          <div
            v-if="selectedHotelServicesTotal > 0"
            class="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg"
          >
            <div class="flex justify-between items-center">
              <span class="font-semibold text-blue-900"
                >Tổng dịch vụ khách sạn:</span
              >
              <span class="text-xl font-bold text-blue-600">{{
                formatPrice(selectedHotelServicesTotal)
              }}</span>
            </div>
          </div>
        </div>

        <!-- Total -->
        <div class="card p-6 bg-primary-50">
          <div class="space-y-2">
            <div class="flex justify-between text-lg">
              <span>Tổng tiền phòng:</span>
              <span class="font-semibold">{{
                formatPrice(totalBeforeDiscount)
              }}</span>
            </div>
            <div class="flex justify-between text-lg text-green-600">
              <span>Giảm giá:</span>
              <span class="font-semibold"
                >-{{ formatPrice(totalDiscount) }}</span
              >
            </div>
            <div class="flex justify-between text-2xl font-bold border-t pt-2">
              <span>Tổng thanh toán:</span>
              <span class="text-primary-600">{{
                formatPrice(totalAfterDiscount)
              }}</span>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-4">
          <button @click="router.back()" class="btn btn-secondary">
            <Icon name="mdi:arrow-left" class="mr-1" />
            Quay lại
          </button>
          <button @click="handleConfirm" class="btn btn-primary flex-grow">
            Xác nhận đặt phòng
            <Icon name="mdi:arrow-right" class="ml-1" />
          </button>
        </div>
      </div>

      <div v-else class="text-center py-16">
        <Icon name="mdi:information" class="text-6xl text-gray-400 mb-4" />
        <p class="text-gray-500 mb-4">Không có thông tin đặt phòng</p>
        <NuxtLink to="/rooms" class="btn btn-primary"> Tìm phòng </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter();
const bookingStore = useBookingStore();
const authStore = useAuthStore();
const config = useRuntimeConfig();
const apiBase = config.public.apiBase;

// State cho dịch vụ khách sạn
const selectedHotelServices = ref<number[]>([]);

// State cho promotion
const availablePromotions = ref<any[]>([]);
const promoCode = ref("");
const validatingPromo = ref(false);
const promoMessage = ref("");
const promoMessageClass = ref("");
const appliedPromotion = ref<any>(null);

// Fetch available promotions khi mount
onMounted(async () => {
  try {
    const response = await fetch(`${apiBase}/user/promotions/available`);
    const data = await response.json();
    if (data.success) {
      availablePromotions.value = data.data;
    }
  } catch (error) {
    console.error("Error fetching promotions:", error);
  }
});

// Apply promotion code by clicking
const applyPromotionCode = (code: string) => {
  promoCode.value = code;
  validatePromoCode();
};

// Validate promotion code
const validatePromoCode = async () => {
  if (!promoCode.value) return;

  validatingPromo.value = true;
  promoMessage.value = "";

  try {
    const roomTypeId = roomsPreview.value[0]?.room_type_id;
    const response = await fetch(`${apiBase}/user/promotions/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        promotion_code: promoCode.value.toUpperCase(),
        room_type_id: roomTypeId,
        total_amount: totalBeforeDiscount.value,
      }),
    });

    const data = await response.json();

    if (data.success) {
      appliedPromotion.value = {
        ...data.data.promotion,
        discount_amount: data.data.discount_amount,
        final_amount: data.data.final_amount,
      };
      promoMessage.value = `✓ ${data.message}! Giảm ${formatPrice(
        data.data.discount_amount
      )}`;
      promoMessageClass.value =
        "bg-green-50 border border-green-300 text-green-800";

      // Store promo in booking store
      bookingStore.setPromotion(appliedPromotion.value);
    } else {
      promoMessage.value = `✗ ${data.message}`;
      promoMessageClass.value = "bg-red-50 border border-red-300 text-red-800";
      appliedPromotion.value = null;
    }
  } catch (error) {
    console.error("Error validating promo code:", error);
    promoMessage.value = "✗ Có lỗi xảy ra khi kiểm tra mã khuyến mại";
    promoMessageClass.value = "bg-red-50 border border-red-300 text-red-800";
  } finally {
    validatingPromo.value = false;
  }
};

// Remove promo code
const removePromoCode = () => {
  appliedPromotion.value = null;
  promoCode.value = "";
  promoMessage.value = "";
  bookingStore.setPromotion(null);
};

const getRoomImageUrl = (images?: any[]) => {
  const fallback = 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800';
  if (!images || images.length === 0) return fallback;
  const primary = images.find((img: any) => img.is_primary === true || img.is_primary === 1) || images[0];
  const url = primary?.image_url;
  if (!url) return fallback;
  return url.startsWith('http') ? url : `http://localhost:3000${url}`;
};

const roomsPreview = computed(() => {
  if (!bookingStore.previewData || !bookingStore.previewData.rooms) {
    return [];
  }

  return bookingStore.previewData.rooms.map((room: any) => {
    const totalRoomPrice = Number(room.total_room_price) || 0;
    const servicePrice = Number(room.service_price) || 0;
    const totalAfterDiscount =
      room.total_price_after_discount !== undefined && room.total_price_after_discount !== null
        ? Number(room.total_price_after_discount) || 0
        : totalRoomPrice + servicePrice;
    return {
      room_type_id: room.room_type_id,
      quantity: Number(room.quantity) || 1,
      room: {
        room_type_id: room.room_type_id,
        type_name: room.type_name,
        description: room.description,
        base_price: Number(room.base_price) || 0,
        images: room.images || [],
      },
      totalRoomPrice,
      nights: Number(room.nights) || 1,
      services: room.services || [],
      available_services: room.available_services || [],
      applied_promotions: room.applied_promotions || [],
      available_promotions: room.available_promotions || [],
      service_price: servicePrice,
      total_price_after_discount: totalAfterDiscount,
    };
  });
});

// Danh sách dịch vụ khách sạn
const hotelServices = computed(() => {
  if (!bookingStore.previewData || !bookingStore.previewData.hotel_services) {
    return [];
  }
  return bookingStore.previewData.hotel_services;
});

// Tính tổng tiền dịch vụ khách sạn đã chọn
const selectedHotelServicesTotal = computed(() => {
  return selectedHotelServices.value.reduce((total, serviceId) => {
    const service = hotelServices.value.find(
      (s: any) => s.service_id === serviceId
    );
    return total + (service ? Number(service.price) : 0);
  }, 0);
});

const totalBeforeDiscount = computed(() => {
  if (!bookingStore.previewData) return 0;
  const roomTotal = roomsPreview.value.reduce(
    (sum, room) => sum + room.totalRoomPrice + (room.service_price || 0),
    0
  );
  return roomTotal + selectedHotelServicesTotal.value;
});

const totalDiscount = computed(() => {
  if (!bookingStore.previewData) return 0;
  const totalAfterPromo = roomsPreview.value.reduce(
    (sum, room) => sum + (Number(room.total_price_after_discount) || 0),
    0
  );
  const roomTotal = roomsPreview.value.reduce(
    (sum, room) => sum + (Number(room.totalRoomPrice) || 0) + (Number(room.service_price) || 0),
    0
  );
  const roomDiscount = Math.max(0, roomTotal - totalAfterPromo);
  const promoDiscount = Number(appliedPromotion.value?.discount_amount) || 0;
  return roomDiscount + promoDiscount;
});

const totalAfterDiscount = computed(() => {
  if (!bookingStore.previewData) return 0;
  const base =
    (Number(bookingStore.previewData.total_amount) || 0) +
    (Number(selectedHotelServicesTotal.value) || 0);
  const promoDiscount = Number(appliedPromotion.value?.discount_amount) || 0;
  return Math.max(0, base - promoDiscount);
});

const updateHotelServices = () => {
  // Cập nhật dịch vụ khách sạn vào booking store
  bookingStore.setHotelServices(selectedHotelServices.value);
  console.log("Selected hotel services:", selectedHotelServices.value);
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("vi-VN", {
    weekday: "short",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const handleConfirm = () => {
  if (!authStore.isAuthenticated) {
    router.push("/auth/login");
    return;
  }
  router.push("/booking/confirm");
};

useHead({
  title: "Xem trước đặt phòng",
});

definePageMeta({
  keepalive: false,
});
</script>
