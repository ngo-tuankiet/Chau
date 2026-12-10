<template>
  <div class="card hover:shadow-xl transition-shadow duration-300">
    <div class="relative h-64">
      <img 
        :src="primaryImage" 
        :alt="room.type_name"
        class="w-full h-full object-cover"
      />
      <div class="absolute top-4 right-4 bg-white px-3 py-1 rounded-full shadow-md">
        <span class="font-bold text-primary-600">{{ formatPrice(room.base_price) }}/đêm</span>
      </div>
      <div v-if="room.available_rooms" class="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full shadow-md text-sm">
        Còn {{ room.available_rooms }} phòng
      </div>
    </div>

    <div class="p-6">
      <h3 class="text-2xl font-bold mb-2">{{ room.type_name }}</h3>
      <p class="text-gray-600 mb-4 line-clamp-2">{{ room.description }}</p>

      <div class="flex flex-wrap gap-3 mb-4">
        <div class="flex items-center text-sm text-gray-600">
          <Icon name="mdi:account-group" class="mr-1 text-primary-600" />
          <span>{{ room.max_occupancy }} người</span>
        </div>
        <div class="flex items-center text-sm text-gray-600">
          <Icon name="mdi:bed" class="mr-1 text-primary-600" />
          <span>{{ room.max_adult }} người lớn</span>
        </div>
        <div v-if="room.max_children" class="flex items-center text-sm text-gray-600">
          <Icon name="mdi:baby-face" class="mr-1 text-primary-600" />
          <span>{{ room.max_children }} trẻ em</span>
        </div>
      </div>

      <div v-if="room.services && room.services.length > 0" class="mb-4">
        <div class="flex flex-wrap gap-2">
          <span 
            v-for="service in room.services.slice(0, 3)" 
            :key="service.service_id || service.service_name"
            class="text-xs bg-gray-100 px-2 py-1 rounded"
          >
            <Icon name="mdi:check" class="text-green-500" />
            {{ service.service_name }}
          </span>
          <span v-if="room.services.length > 3" class="text-xs text-gray-500 px-2 py-1">
            +{{ room.services.length - 3 }} tiện ích
          </span>
        </div>
      </div>

      <div v-if="room.promotions && room.promotions.length > 0" class="mb-4">
        <div class="bg-red-50 border border-red-200 rounded p-2">
          <p class="text-xs text-red-600 font-semibold">
            🎁 {{ room.promotions[0].promotion_name }}
          </p>
        </div>
      </div>

      <NuxtLink 
        :to="roomDetailLink"
        class="btn btn-primary w-full"
      >
        Xem chi tiết & Đặt phòng
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  room: any;
}

const props = defineProps<Props>();
const route = useRoute();

const roomDetailLink = computed(() => {
  const query: Record<string, string> = {};
  if (route.query.checkIn) query.checkIn = String(route.query.checkIn);
  if (route.query.checkOut) query.checkOut = String(route.query.checkOut);
  if (route.query.adults) query.adults = String(route.query.adults);
  if (route.query.children !== undefined && route.query.children !== '') query.children = String(route.query.children);
  if (route.query.quantity) query.quantity = String(route.query.quantity);
  return { path: `/rooms/${props.room.room_type_id}`, query };
});

const getImageUrl = (imagePath: string) => {
  if (!imagePath) return 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800';
  if (imagePath.startsWith('http')) return imagePath;
  return `http://localhost:3000${imagePath}`;
};

const getPrimaryImage = () => {
  if (!props.room.images || props.room.images.length === 0) {
    return 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800';
  }
  const primary = props.room.images.find((img: any) => img.is_primary === true || img.is_primary === 1);
  return getImageUrl(primary?.image_url || props.room.images[0]?.image_url);
};

const primaryImage = computed(() => getPrimaryImage());

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};
</script>
