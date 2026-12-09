const prisma = require("../../config/prisma.config");

exports.create = async (data) => {
  const {
    user_id,
    room_id,
    check_in_date,
    check_out_date,
    adults,
    children,
    total_price,
    booking_status = "pending",
    guest_first_name,
    guest_last_name,
    guest_email,
    guest_phone,
    special_requests,
    promotion_id,
    booking_group_id,
    order_id,
  } = data;

  return prisma.bookings.create({
    data: {
      user_id,
      room_id,
      check_in_date: new Date(check_in_date),
      check_out_date: new Date(check_out_date),
      adults: Number(adults) || 1,
      children: Number(children) || 0,
      total_price,
      booking_status,
      guest_first_name,
      guest_last_name,
      guest_email,
      guest_phone,
      special_requests,
      promotion_id,
      booking_group_id,
      order_id,
    },
    include: {
      room: { include: { room_type: true } },
      booking_services: { include: { service: true } },
      promotion: true,
      group: true,
      order: true,
    },
  });
};
exports.findById = async (booking_id) => {
  return prisma.bookings.findUnique({
    where: { booking_id: Number(booking_id) },
    include: {
      room: { include: { room_type: true } },
      booking_services: { include: { service: true } },
      promotion: true,
      group: true,
      order: true,
    },
  });
};
exports.findAll = async (skip = 0, limit = 10, search = "") => {
  const where = search
    ? {
        OR: [
          { guest_first_name: { contains: search } },
          { guest_last_name: { contains: search } },
          { guest_email: { contains: search } },
          { guest_phone: { contains: search } },
        ],
      }
    : {};

  const [bookings, total] = await Promise.all([
    prisma.bookings.findMany({
      where,
      skip: Number(skip),
      take: Number(limit),
      orderBy: { booking_id: "desc" },
      include: {
        room: { include: { room_type: true } },
        booking_services: { include: { service: true } },
        promotion: true,
        group: true,
        order: true,
      },
    }),
    prisma.bookings.count({ where }),
  ]);

  return { bookings, total };
};
