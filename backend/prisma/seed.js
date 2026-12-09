const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu seed database...\n');

  // Xóa dữ liệu cũ (theo thứ tự để tránh lỗi foreign key)
  console.log('🗑️  Xóa dữ liệu cũ...');
  await prisma.payment_transactions.deleteMany();
  await prisma.booking_history.deleteMany();
  await prisma.booking_services.deleteMany();
  await prisma.bookings.deleteMany();
  await prisma.booking_groups.deleteMany();
  await prisma.orders.deleteMany();
  await prisma.room_hold.deleteMany();
  await prisma.room_type_images.deleteMany();
  await prisma.room_services.deleteMany();
  await prisma.room_promotions.deleteMany();
  await prisma.user_promotions.deleteMany();
  await prisma.rooms.deleteMany();
  await prisma.services.deleteMany();
  await prisma.promotions.deleteMany();
  await prisma.room_types.deleteMany();
  await prisma.user_conditions.deleteMany();
  await prisma.users.deleteMany();
  console.log('✅ Đã xóa dữ liệu cũ\n');

  // 1. Tạo Users
  console.log('👥 Tạo users...');
  const hashedPassword = await bcrypt.hash('123456', 10);
  
  const admin = await prisma.users.create({
    data: {
      username: 'admin',
      password: hashedPassword,
      email: 'admin@hotel.com',
      first_name: 'Admin',
      last_name: 'System',
      phone_number: '0901234567',
      address: 'Hà Nội, Việt Nam',
      role: 'admin',
      is_active: true,
    },
  });

  const user1 = await prisma.users.create({
    data: {
      username: 'nguyenvana',
      password: hashedPassword,
      email: 'nguyenvana@gmail.com',
      first_name: 'Văn A',
      last_name: 'Nguyễn',
      phone_number: '0912345678',
      address: 'Quận 1, TP.HCM',
      role: 'user',
      date_of_birth: new Date('1990-05-15'),
    },
  });

  const user2 = await prisma.users.create({
    data: {
      username: 'tranthib',
      password: hashedPassword,
      email: 'tranthib@gmail.com',
      first_name: 'Thị B',
      last_name: 'Trần',
      phone_number: '0923456789',
      address: 'Quận 3, TP.HCM',
      role: 'user',
      date_of_birth: new Date('1995-08-20'),
    },
  });

  const guest = await prisma.users.create({
    data: {
      username: 'guest_levanc',
      password: null,
      email: 'levanc@gmail.com',
      first_name: 'Văn C',
      last_name: 'Lê',
      phone_number: '0934567890',
      role: 'guest',
    },
  });

  console.log(`✅ Đã tạo ${4} users\n`);

  // 2. Tạo User Conditions
  console.log('📋 Tạo user conditions...');
  const conditions = await prisma.user_conditions.createMany({
    data: [
      {
        condition_name: 'Khách hàng mới',
        description: 'Áp dụng cho khách hàng đặt phòng lần đầu',
        user_type: 'new',
        min_bookings: 0,
        min_total_spent: 0,
      },
      {
        condition_name: 'Khách hàng thân thiết',
        description: 'Đã đặt từ 3 lần trở lên',
        user_type: 'regular',
        min_bookings: 3,
        min_total_spent: 5000000,
      },
      {
        condition_name: 'Khách hàng VIP',
        description: 'Đã đặt từ 10 lần và chi tiêu trên 20 triệu',
        user_type: 'vip',
        min_bookings: 10,
        min_total_spent: 20000000,
      },
    ],
  });
  console.log(`✅ Đã tạo ${conditions.count} user conditions\n`);

  // 3. Tạo Services
  console.log('🛎️  Tạo services...');
  const wifiService = await prisma.services.create({
    data: {
      service_name: 'WiFi miễn phí',
      description: 'Wifi tốc độ cao trong phòng',
      price: 0,
      service_type: 'room',
      is_active: true,
    },
  });

  const breakfastService = await prisma.services.create({
    data: {
      service_name: 'Bữa sáng buffet',
      description: 'Buffet sáng đa dạng món Á - Âu',
      price: 150000,
      service_type: 'room',
      is_active: true,
    },
  });

  const airportService = await prisma.services.create({
    data: {
      service_name: 'Đưa đón sân bay',
      description: 'Dịch vụ đưa đón sân bay 2 chiều',
      price: 500000,
      service_type: 'additional',
      is_active: true,
    },
  });

  const spaService = await prisma.services.create({
    data: {
      service_name: 'Spa & Massage',
      description: 'Dịch vụ massage thư giãn 60 phút',
      price: 350000,
      service_type: 'additional',
      is_active: true,
    },
  });

  const laundryService = await prisma.services.create({
    data: {
      service_name: 'Giặt là',
      description: 'Dịch vụ giặt là cao cấp',
      price: 100000,
      service_type: 'additional',
      is_active: true,
    },
  });

  const gymService = await prisma.services.create({
    data: {
      service_name: 'Phòng gym',
      description: 'Sử dụng phòng gym với đầy đủ trang thiết bị hiện đại',
      price: 200000,
      service_type: 'additional',
      is_active: true,
    },
  });

  const poolService = await prisma.services.create({
    data: {
      service_name: 'Bể bơi',
      description: 'Sử dụng bể bơi ngoài trời view đẹp',
      price: 150000,
      service_type: 'additional',
      is_active: true,
    },
  });

  const minibarService = await prisma.services.create({
    data: {
      service_name: 'Minibar cao cấp',
      description: 'Minibar với đồ uống và snack cao cấp',
      price: 300000,
      service_type: 'additional',
      is_active: true,
    },
  });

  const roomServiceDinner = await prisma.services.create({
    data: {
      service_name: 'Bữa tối phục vụ tại phòng',
      description: 'Set bữa tối 3 món phục vụ tại phòng',
      price: 450000,
      service_type: 'additional',
      is_active: true,
    },
  });

  console.log(`✅ Đã tạo ${9} services\n`);

  // 4. Tạo Room Types
  console.log('🏨 Tạo room types...');
  const standardRoom = await prisma.room_types.create({
    data: {
      type_name: 'Standard',
      description: 'Phòng tiêu chuẩn với đầy đủ tiện nghi cơ bản. Diện tích 25m², giường đôi, view thành phố.',
      max_occupancy: 2,
      max_adult: 2,
      max_children: 1,
      base_price: 800000,
      is_active: true,
    },
  });

  const deluxeRoom = await prisma.room_types.create({
    data: {
      type_name: 'Deluxe',
      description: 'Phòng cao cấp với không gian rộng rãi. Diện tích 35m², giường king size, ban công view biển.',
      max_occupancy: 3,
      max_adult: 2,
      max_children: 2,
      base_price: 1500000,
      is_active: true,
    },
  });

  const suiteRoom = await prisma.room_types.create({
    data: {
      type_name: 'Suite',
      description: 'Phòng suite sang trọng với phòng khách riêng. Diện tích 50m², 2 phòng ngủ, view toàn cảnh.',
      max_occupancy: 4,
      max_adult: 3,
      max_children: 2,
      base_price: 2500000,
      is_active: true,
    },
  });

  const familyRoom = await prisma.room_types.create({
    data: {
      type_name: 'Family',
      description: 'Phòng gia đình rộng rãi cho 2 thế hệ. Diện tích 45m², 2 giường đôi, phòng khách nhỏ.',
      max_occupancy: 5,
      max_adult: 4,
      max_children: 3,
      base_price: 2000000,
      is_active: true,
    },
  });

  console.log(`✅ Đã tạo ${4} room types\n`);

  // 5. Tạo Room Type Images
  console.log('🖼️  Tạo room images...');
  await prisma.room_type_images.createMany({
    data: [
      // Standard Room Images
      {
        room_type_id: standardRoom.room_type_id,
        image_url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32',
        image_name: 'standard-room-1.jpg',
        is_primary: true,
        display_order: 1,
      },
      {
        room_type_id: standardRoom.room_type_id,
        image_url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304',
        image_name: 'standard-room-2.jpg',
        is_primary: false,
        display_order: 2,
      },
      // Deluxe Room Images
      {
        room_type_id: deluxeRoom.room_type_id,
        image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b',
        image_name: 'deluxe-room-1.jpg',
        is_primary: true,
        display_order: 1,
      },
      {
        room_type_id: deluxeRoom.room_type_id,
        image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427',
        image_name: 'deluxe-room-2.jpg',
        is_primary: false,
        display_order: 2,
      },
      // Suite Room Images
      {
        room_type_id: suiteRoom.room_type_id,
        image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a',
        image_name: 'suite-room-1.jpg',
        is_primary: true,
        display_order: 1,
      },
      {
        room_type_id: suiteRoom.room_type_id,
        image_url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461',
        image_name: 'suite-room-2.jpg',
        is_primary: false,
        display_order: 2,
      },
      // Family Room Images
      {
        room_type_id: familyRoom.room_type_id,
        image_url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c',
        image_name: 'family-room-1.jpg',
        is_primary: true,
        display_order: 1,
      },
      {
        room_type_id: familyRoom.room_type_id,
        image_url: 'https://images.unsplash.com/photo-1596436889106-be35e843f974',
        image_name: 'family-room-2.jpg',
        is_primary: false,
        display_order: 2,
      },
    ],
  });
  console.log(`✅ Đã tạo ${8} room images\n`);

  // 6. Gán Services cho Room Types
  console.log('🔗 Gán services cho room types...');
  await prisma.room_services.createMany({
    data: [
      // Standard - WiFi only
      { room_type_id: standardRoom.room_type_id, service_id: wifiService.service_id, is_included: true },
      
      // Deluxe - WiFi + Breakfast
      { room_type_id: deluxeRoom.room_type_id, service_id: wifiService.service_id, is_included: true },
      { room_type_id: deluxeRoom.room_type_id, service_id: breakfastService.service_id, is_included: true },
      
      // Suite - WiFi + Breakfast + Laundry
      { room_type_id: suiteRoom.room_type_id, service_id: wifiService.service_id, is_included: true },
      { room_type_id: suiteRoom.room_type_id, service_id: breakfastService.service_id, is_included: true },
      { room_type_id: suiteRoom.room_type_id, service_id: laundryService.service_id, is_included: true },
      
      // Family - WiFi + Breakfast
      { room_type_id: familyRoom.room_type_id, service_id: wifiService.service_id, is_included: true },
      { room_type_id: familyRoom.room_type_id, service_id: breakfastService.service_id, is_included: true },
    ],
  });
  console.log(`✅ Đã gán services cho room types\n`);

  // 7. Tạo Rooms
  console.log('🚪 Tạo rooms...');
  const rooms = [];
  
  // Standard rooms (101-110)
  for (let i = 1; i <= 10; i++) {
    rooms.push({
      room_number: `10${i}`,
      room_type_id: standardRoom.room_type_id,
      floor: 1,
      status: i <= 7 ? 'available' : (i === 8 ? 'occupied' : 'maintenance'),
      is_active: true,
    });
  }
  
  // Deluxe rooms (201-208)
  for (let i = 1; i <= 8; i++) {
    rooms.push({
      room_number: `20${i}`,
      room_type_id: deluxeRoom.room_type_id,
      floor: 2,
      status: i <= 6 ? 'available' : 'occupied',
      is_active: true,
    });
  }
  
  // Suite rooms (301-305)
  for (let i = 1; i <= 5; i++) {
    rooms.push({
      room_number: `30${i}`,
      room_type_id: suiteRoom.room_type_id,
      floor: 3,
      status: 'available',
      is_active: true,
    });
  }
  
  // Family rooms (401-406)
  for (let i = 1; i <= 6; i++) {
    rooms.push({
      room_number: `40${i}`,
      room_type_id: familyRoom.room_type_id,
      floor: 4,
      status: i <= 4 ? 'available' : 'occupied',
      is_active: true,
    });
  }

  await prisma.rooms.createMany({ data: rooms });
  console.log(`✅ Đã tạo ${rooms.length} rooms\n`);

  // 8. Tạo Promotions
  console.log('🎁 Tạo promotions...');
  const newCustomerPromo = await prisma.promotions.create({
    data: {
      promotion_code: 'NEWCUSTOMER',
      promotion_name: 'Giảm giá khách hàng mới',
      description: 'Giảm 10% cho khách hàng đặt phòng lần đầu',
      promotion_type: 'percentage',
      discount_value: 10,
      start_date: new Date('2025-01-01'),
      end_date: new Date('2025-12-31'),
      is_active: true,
    },
  });

  const summerPromo = await prisma.promotions.create({
    data: {
      promotion_code: 'SUMMER2025',
      promotion_name: 'Ưu đãi mùa hè',
      description: 'Giảm 500.000đ cho đơn hàng trên 3.000.000đ',
      promotion_type: 'fixed_amount',
      discount_value: 500000,
      start_date: new Date('2025-06-01'),
      end_date: new Date('2025-08-31'),
      is_active: true,
    },
  });

  const vipPromo = await prisma.promotions.create({
    data: {
      promotion_code: 'VIP2025',
      promotion_name: 'Ưu đãi VIP',
      description: 'Giảm 15% cho khách hàng VIP',
      promotion_type: 'percentage',
      discount_value: 15,
      start_date: new Date('2025-01-01'),
      end_date: new Date('2025-12-31'),
      is_active: true,
    },
  });

  const spaPromo = await prisma.promotions.create({
    data: {
      promotion_code: 'FREESPA',
      promotion_name: 'Tặng dịch vụ Spa',
      description: 'Tặng 1 buổi Spa khi đặt phòng Suite',
      promotion_type: 'free_service',
      discount_value: 350000,
      start_date: new Date('2025-01-01'),
      end_date: new Date('2025-12-31'),
      is_active: true,
    },
  });

  console.log(`✅ Đã tạo ${4} promotions\n`);

  // 9. Gán Promotions cho Room Types
  console.log('🔗 Gán promotions cho room types...');
  await prisma.room_promotions.createMany({
    data: [
      { room_type_id: standardRoom.room_type_id, promotion_id: newCustomerPromo.promotion_id },
      { room_type_id: deluxeRoom.room_type_id, promotion_id: summerPromo.promotion_id },
      { room_type_id: suiteRoom.room_type_id, promotion_id: vipPromo.promotion_id },
      { room_type_id: suiteRoom.room_type_id, promotion_id: spaPromo.promotion_id },
    ],
  });
  console.log(`✅ Đã gán promotions\n`);

  // 10. Tạo Orders
  console.log('💳 Tạo orders...');
  const order1 = await prisma.orders.create({
    data: {
      order_code: 100001,
      status: 'confirmed',
      amount: 1620000,
      user_id: user1.user_id,
      payment_method: 'bank_transfer',
      payment_status: 'paid',
      expired_at: new Date('2025-12-01T10:00:00'),
    },
  });

  const order2 = await prisma.orders.create({
    data: {
      order_code: 100002,
      status: 'pending',
      amount: 4500000,
      user_id: user2.user_id,
      payment_method: 'cash',
      payment_status: 'pending',
      expired_at: new Date('2025-12-15T14:00:00'),
    },
  });

  console.log(`✅ Đã tạo ${2} orders\n`);

  // 11. Tạo Bookings
  console.log('📅 Tạo bookings...');
  
  // Lấy room IDs
  const room101 = await prisma.rooms.findFirst({ where: { room_number: '101' } });
  const room201 = await prisma.rooms.findFirst({ where: { room_number: '201' } });
  const room301 = await prisma.rooms.findFirst({ where: { room_number: '301' } });

  const booking1 = await prisma.bookings.create({
    data: {
      user_id: user1.user_id,
      room_id: room101.room_id,
      check_in_date: new Date('2025-12-01'),
      check_out_date: new Date('2025-12-03'),
      adults: 2,
      children: 0,
      total_price: 1620000,
      booking_status: 'confirmed',
      guest_first_name: user1.first_name,
      guest_last_name: user1.last_name,
      guest_email: user1.email,
      guest_phone: user1.phone_number,
      special_requests: 'Phòng tầng cao, view đẹp',
      order_id: order1.order_id,
    },
  });

  const booking2 = await prisma.bookings.create({
    data: {
      user_id: user2.user_id,
      room_id: room201.room_id,
      check_in_date: new Date('2025-12-15'),
      check_out_date: new Date('2025-12-18'),
      adults: 2,
      children: 1,
      total_price: 4500000,
      booking_status: 'pending',
      guest_first_name: user2.first_name,
      guest_last_name: user2.last_name,
      guest_email: user2.email,
      guest_phone: user2.phone_number,
      order_id: order2.order_id,
    },
  });

  const booking3 = await prisma.bookings.create({
    data: {
      user_id: null,
      room_id: room301.room_id,
      check_in_date: new Date('2025-12-20'),
      check_out_date: new Date('2025-12-22'),
      adults: 2,
      children: 0,
      total_price: 5000000,
      booking_status: 'pending',
      guest_first_name: guest.first_name,
      guest_last_name: guest.last_name,
      guest_email: guest.email,
      guest_phone: guest.phone_number,
      special_requests: 'Tầng cao, yên tĩnh',
      hold_expired_at: new Date(Date.now() + 20 * 60 * 1000), // Hold 20 phút
    },
  });

  console.log(`✅ Đã tạo ${3} bookings\n`);

  // 12. Tạo Booking Services
  console.log('🛎️  Tạo booking services...');
  await prisma.booking_services.createMany({
    data: [
      { booking_id: booking2.booking_id, service_id: airportService.service_id, quantity: 1, price: 500000 },
      { booking_id: booking2.booking_id, service_id: spaService.service_id, quantity: 2, price: 700000 },
      { booking_id: booking3.booking_id, service_id: airportService.service_id, quantity: 1, price: 500000 },
    ],
  });
  console.log(`✅ Đã tạo booking services\n`);

  // 13. Tạo Booking History
  console.log('📜 Tạo booking history...');
  await prisma.booking_history.createMany({
    data: [
      {
        booking_id: booking1.booking_id,
        old_status: null,
        new_status: 'pending',
        changed_by: user1.user_id,
        change_reason: 'Khách hàng tạo booking',
      },
      {
        booking_id: booking1.booking_id,
        old_status: 'pending',
        new_status: 'confirmed',
        changed_by: admin.user_id,
        change_reason: 'Admin xác nhận đặt phòng',
      },
      {
        booking_id: booking2.booking_id,
        old_status: null,
        new_status: 'pending',
        changed_by: user2.user_id,
        change_reason: 'Khách hàng tạo booking',
      },
    ],
  });
  console.log(`✅ Đã tạo booking history\n`);

  // 14. Tạo Payment Transactions
  console.log('💰 Tạo payment transactions...');
  await prisma.payment_transactions.createMany({
    data: [
      {
        order_id: order1.order_id,
        transaction_code: 'TXN20251101001',
        amount: 1620000,
        payment_method: 'bank_transfer',
        transaction_status: 'success',
        payment_gateway: 'PayOS',
        gateway_response: JSON.stringify({ status: 'success', message: 'Payment completed' }),
        paid_at: new Date('2025-11-01T10:30:00'),
      },
      {
        order_id: order2.order_id,
        transaction_code: 'TXN20251110001',
        amount: 4500000,
        payment_method: 'cash',
        transaction_status: 'pending',
        payment_gateway: null,
        gateway_response: null,
        paid_at: null,
      },
    ],
  });
  console.log(`✅ Đã tạo payment transactions\n`);

  // 15. Tạo Room Hold
  console.log('🔒 Tạo room holds...');
  const room401 = await prisma.rooms.findFirst({ where: { room_number: '401' } });
  await prisma.room_hold.create({
    data: {
      room_id: room401.room_id,
      check_in_date: new Date('2025-12-25'),
      check_out_date: new Date('2025-12-28'),
      expired_at: new Date(Date.now() + 15 * 60 * 1000), // Hold 15 phút
      hold_by_id: user1.user_id,
    },
  });
  console.log(`✅ Đã tạo room holds\n`);

  // 16. Tạo User Promotions
  console.log('🎫 Tạo user promotions...');
  const condition1 = await prisma.user_conditions.findFirst({ where: { user_type: 'new' } });
  const condition2 = await prisma.user_conditions.findFirst({ where: { user_type: 'regular' } });
  
  await prisma.user_promotions.createMany({
    data: [
      {
        user_id: user1.user_id,
        promotion_id: newCustomerPromo.promotion_id,
        condition_id: condition1.condition_id,
        is_used: true,
        used_at: new Date('2025-11-01T10:00:00'),
      },
      {
        user_id: user2.user_id,
        promotion_id: summerPromo.promotion_id,
        condition_id: condition2.condition_id,
        is_used: false,
      },
      {
        user_id: user2.user_id,
        promotion_id: vipPromo.promotion_id,
        condition_id: condition2.condition_id,
        is_used: false,
      },
    ],
  });
  console.log(`✅ Đã tạo user promotions\n`);

  console.log('🎉 Seed database thành công!\n');
  console.log('📊 Tóm tắt dữ liệu:');
  console.log(`   - Users: ${4}`);
  console.log(`   - Room Types: ${4}`);
  console.log(`   - Rooms: ${rooms.length}`);
  console.log(`   - Services: ${5}`);
  console.log(`   - Promotions: ${4}`);
  console.log(`   - Orders: ${2}`);
  console.log(`   - Bookings: ${3}`);
  console.log(`   - Images: ${8}`);
  console.log('\n🔑 Tài khoản test:');
  console.log('   Admin: admin@hotel.com / 123456');
  console.log('   User1: nguyenvana@gmail.com / 123456');
  console.log('   User2: tranthib@gmail.com / 123456');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi seed database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
