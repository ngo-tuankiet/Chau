// Type declarations for Nuxt auto-imports
import type { RuntimeConfig } from 'nuxt/schema'

declare global {
  // Nuxt auto-imports
  const useRuntimeConfig: () => RuntimeConfig
  const useRouter: () => any
  const useRoute: () => any
  const navigateTo: (to: string) => void
  const defineNuxtConfig: (config: any) => any
  const defineNuxtPlugin: (plugin: any) => any
  const useHead: (head: any) => void
  const $fetch: typeof fetch
  
  // Pinia auto-imports
  const useAuthStore: () => any
  const useBookingStore: () => any
  
  // Vue auto-imports
  const ref: typeof import('vue').ref
  const reactive: typeof import('vue').reactive
  const computed: typeof import('vue').computed
  const onMounted: typeof import('vue').onMounted
  const onUnmounted: typeof import('vue').onUnmounted
  const watch: typeof import('vue').watch
  const watchEffect: typeof import('vue').watchEffect
  const nextTick: typeof import('vue').nextTick
  const defineProps: typeof import('vue').defineProps
  const defineEmits: typeof import('vue').defineEmits
  const withDefaults: typeof import('vue').withDefaults
}

export {}
