// Mock data cho room types
export const mockRoomTypes = [
  {
    room_type_id: 1,
    type_name: 'Deluxe Room',
    description: 'Phòng cao cấp với view đẹp, đầy đủ tiện nghi hiện đại',
    max_occupancy: 2,
    max_adult: 2,
    max_children: 1,
    base_price: 1500000,
    is_active: true,
    images: [
      { image_url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800', is_primary: true },
      { image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800', is_primary: false },
    ],
    services: [
      { service_name: 'Wifi miễn phí', is_included: true },
      { service_name: 'Ăn sáng', is_included: true },
      { service_name: 'Bể bơi', is_included: true },
    ],
  },
  {
    room_type_id: 2,
    type_name: 'Suite Room',
    description: 'Phòng suite sang trọng với không gian rộng rãi',
    max_occupancy: 4,
    max_adult: 3,
    max_children: 2,
    base_price: 3000000,
    is_active: true,
    images: [
      { image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', is_primary: true },
      { image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800', is_primary: false },
    ],
    services: [
      { service_name: 'Wifi miễn phí', is_included: true },
      { service_name: 'Ăn sáng', is_included: true },
      { service_name: 'Minibar', is_included: true },
      { service_name: 'Spa', is_included: true },
    ],
  },
  {
    room_type_id: 3,
    type_name: 'Standard Room',
    description: 'Phòng tiêu chuẩn tiện nghi, phù hợp với mọi nhu cầu',
    max_occupancy: 2,
    max_adult: 2,
    max_children: 0,
    base_price: 800000,
    is_active: true,
    images: [
      { image_url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', is_primary: true },
      { image_url: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=800', is_primary: false },
    ],
    services: [
      { service_name: 'Wifi miễn phí', is_included: true },
      { service_name: 'Điều hòa', is_included: true },
    ],
  },
  {
    room_type_id: 4,
    type_name: 'Family Room',
    description: 'Phòng gia đình rộng rãi, lý tưởng cho cả gia đình',
    max_occupancy: 6,
    max_adult: 4,
    max_children: 3,
    base_price: 2500000,
    is_active: true,
    images: [
      { image_url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800', is_primary: true },
      { image_url: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800', is_primary: false },
    ],
    services: [
      { service_name: 'Wifi miễn phí', is_included: true },
      { service_name: 'Ăn sáng', is_included: true },
      { service_name: 'Phòng vui chơi trẻ em', is_included: true },
    ],
  },
];

// Mock data cho services
export const mockServices = [
  { service_id: 1, service_name: 'Spa & Massage', price: 500000, service_type: 'additional' },
  { service_id: 2, service_name: 'Giặt ủi', price: 100000, service_type: 'additional' },
  { service_id: 3, service_name: 'Đưa đón sân bay', price: 300000, service_type: 'additional' },
  { service_id: 4, service_name: 'Ăn tối tại phòng', price: 400000, service_type: 'additional' },
];

// Mock data cho promotions
export const mockPromotions = [
  {
    promotion_id: 1,
    promotion_code: 'SUMMER2025',
    promotion_name: 'Giảm giá mùa hè',
    type_name: 'Giảm theo %',
    discount_value: 15,
    description: 'Giảm 15% cho đặt phòng trong mùa hè',
  },
  {
    promotion_id: 2,
    promotion_code: 'MEMBER100',
    promotion_name: 'Ưu đãi thành viên',
    type_name: 'Giảm cố định',
    discount_value: 100000,
    description: 'Giảm 100,000đ cho thành viên',
  },
];

// Mock data cho users
export const mockUsers = [
  {
    user_id: 1,
    username: 'admin',
    email: 'admin@hotel.com',
    first_name: 'Admin',
    last_name: 'System',
    phone_number: '0123456789',
    role: 'admin',
    is_active: true,
    created_at: '2025-01-01',
  },
  {
    user_id: 2,
    username: 'nguyenvana',
    email: 'nguyenvana@gmail.com',
    first_name: 'Văn A',
    last_name: 'Nguyễn',
    phone_number: '0987654321',
    role: 'user',
    is_active: true,
    created_at: '2025-02-15',
  },
  {
    user_id: 3,
    username: 'tranthib',
    email: 'tranthib@gmail.com',
    first_name: 'Thị B',
    last_name: 'Trần',
    phone_number: '0912345678',
    role: 'user',
    is_active: true,
    created_at: '2025-03-20',
  },
];

// Mock data cho rooms
export const mockRooms = [
  { room_id: 101, room_number: '101', room_type_id: 1, floor: 1, status: 'available', is_active: true },
  { room_id: 102, room_number: '102', room_type_id: 1, floor: 1, status: 'available', is_active: true },
  { room_id: 103, room_number: '103', room_type_id: 2, floor: 1, status: 'occupied', is_active: true },
  { room_id: 201, room_number: '201', room_type_id: 3, floor: 2, status: 'available', is_active: true },
  { room_id: 202, room_number: '202', room_type_id: 3, floor: 2, status: 'maintenance', is_active: true },
  { room_id: 301, room_number: '301', room_type_id: 4, floor: 3, status: 'available', is_active: true },
];

// Mock data cho bookings
export const mockBookings = [
  {
    booking_id: 1,
    user_id: 2,
    room_id: 101,
    check_in_date: '2025-11-15',
    check_out_date: '2025-11-18',
    adults: 2,
    children: 0,
    total_price: 4500000,
    booking_status: 'confirmed',
    guest_first_name: 'Văn A',
    guest_last_name: 'Nguyễn',
    guest_email: 'nguyenvana@gmail.com',
    guest_phone: '0987654321',
    created_at: '2025-11-01',
  },
  {
    booking_id: 2,
    user_id: 3,
    room_id: 301,
    check_in_date: '2025-11-20',
    check_out_date: '2025-11-25',
    adults: 4,
    children: 2,
    total_price: 12500000,
    booking_status: 'pending',
    guest_first_name: 'Thị B',
    guest_last_name: 'Trần',
    guest_email: 'tranthib@gmail.com',
    guest_phone: '0912345678',
    created_at: '2025-11-05',
  },
];

// Composable function to access mock data
export const useMockData = () => {
  return {
    mockRoomTypes,
    mockServices,
    mockPromotions,
    mockUsers,
    mockRooms,
    mockBookings,
  };
};
