<template>
  <div class="card p-6 w-full max-w-4xl">
    <h3 v-if="showTitle" class="text-2xl font-bold mb-4 text-center">Tìm kiếm phòng</h3>
    <form @submit.prevent="handleSearch" class="grid grid-cols-1 md:grid-cols-6 gap-4">
      <div>
        <label class="block text-sm font-medium mb-1 text-gray-700">Nhận phòng</label>
        <input 
          v-model="searchForm.checkIn" 
          type="date" 
          class="input"
          :min="minDate"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-medium mb-1 text-gray-700">Trả phòng</label>
        <input 
          v-model="searchForm.checkOut" 
          type="date" 
          class="input"
          :min="searchForm.checkIn || minDate"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-medium mb-1 text-gray-700">Người lớn</label>
        <input 
          v-model.number="searchForm.adults" 
          type="number" 
          class="input"
          min="1"
          max="10"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-medium mb-1 text-gray-700">Trẻ em</label>
        <input 
          v-model.number="searchForm.children" 
          type="number" 
          class="input"
          min="0"
          max="10"
        />
      </div>

      <div>
        <label class="block text-sm font-medium mb-1 text-gray-700">Số phòng</label>
        <input 
          v-model.number="searchForm.quantity" 
          type="number" 
          class="input"
          min="1"
          max="5"
          required
        />
      </div>

      <div class="flex items-end">
        <button type="submit" class="btn btn-primary w-full">
          <Icon name="mdi:magnify" class="mr-1" />
          Tìm
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
interface Props {
  showTitle?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showTitle: true,
});

const router = useRouter();
const route = useRoute();

const getLocalDateStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const searchForm = reactive({
  checkIn: (route.query.checkIn as string) || getLocalDateStr(0),
  checkOut: (route.query.checkOut as string) || getLocalDateStr(1),
  adults: Number(route.query.adults) || 2,
  children: Number(route.query.children) || 0,
  quantity: Number(route.query.quantity) || 1,
});

const minDate = computed(() => getLocalDateStr(0));

const handleSearch = () => {
  router.push({
    path: '/rooms',
    query: {
      checkIn: searchForm.checkIn,
      checkOut: searchForm.checkOut,
      adults: searchForm.adults,
      children: searchForm.children,
      quantity: searchForm.quantity,
    },
  });
};

// Watch route changes to update form
watch(
  () => route.query,
  (newQuery) => {
    if (route.path === '/rooms') {
      searchForm.checkIn = (newQuery.checkIn as string) || '';
      searchForm.checkOut = (newQuery.checkOut as string) || '';
      searchForm.adults = Number(newQuery.adults) || 2;
      searchForm.children = Number(newQuery.children) || 0;
      searchForm.quantity = Number(newQuery.quantity) || 1;
    }
  }
);
</script>
