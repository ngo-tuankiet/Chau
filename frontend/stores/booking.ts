import { defineStore } from "pinia";

interface BookingRoom {
  room_type_id: number;
  quantity: number;
  services?: Array<{
    service_id: number;
    quantity: number;
  }>;
  applied_promotion_ids?: number[];
}

interface BookingState {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: BookingRoom[];
  hotelServices: number[]; // IDs của dịch vụ khách sạn
  appliedPromotion: any; // Promotion được áp dụng
  previewData: any;
  bookingResult: any;
}

export const useBookingStore = defineStore("booking", {
  state: (): BookingState => ({
    checkIn: "",
    checkOut: "",
    adults: 2,
    children: 0,
    rooms: [],
    hotelServices: [],
    appliedPromotion: null,
    previewData: null,
    bookingResult: null,
  }),

  getters: {
    totalNights: (state) => {
      if (!state.checkIn || !state.checkOut) return 0;
      const start = new Date(state.checkIn);
      const end = new Date(state.checkOut);
      return Math.ceil(
        (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
      );
    },

    hasBookingData: (state) => {
      return !!state.checkIn && !!state.checkOut && state.rooms.length > 0;
    },

    selectedRooms: (state) => {
      return state.rooms;
    },
  },

  actions: {
    setSearchParams(
      checkIn: string,
      checkOut: string,
      adults: number,
      children: number
    ) {
      this.checkIn = checkIn;
      this.checkOut = checkOut;
      this.adults = adults;
      this.children = children;
    },

    addRoom(room: BookingRoom) {
      this.rooms.push(room);
    },

    removeRoom(index: number) {
      this.rooms.splice(index, 1);
    },

    updateRoom(index: number, room: BookingRoom) {
      this.rooms[index] = room;
    },

    setPreviewData(data: any) {
      this.previewData = data;
    },

    setBookingResult(data: any) {
      this.bookingResult = data;
    },

    setHotelServices(serviceIds: number[]) {
      this.hotelServices = serviceIds;
    },

    setPromotion(promotion: any) {
      this.appliedPromotion = promotion;
    },

    clearBooking() {
      this.checkIn = "";
      this.checkOut = "";
      this.adults = 2;
      this.children = 0;
      this.rooms = [];
      this.hotelServices = [];
      this.appliedPromotion = null;
      this.previewData = null;
      this.bookingResult = null;
    },
  },
});
