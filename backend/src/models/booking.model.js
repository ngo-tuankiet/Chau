const prisma = require("../config/prisma.config");

exports.countByUserId = async (userId) => {
  return await prisma.bookings.count({
    where: { user_id: userId },
  });
};
exports.create = async (data ) => {
  return await prisma.bookings.create({data});
};

exports.deleteByIdIn = async(ids) => {
  return await prisma.bookings.deleteMany({
    where : {booking_id:{ in: ids } },
  });
};
exports.findCheckDateByRoomId = async ( room_id) => {
  return await prisma.bookings.findMany ({
    where :{
      room_id,
      booking_status: {in :["pending", "confirmed", "checked_in"]},
    },
    select: {
      check_in_date: true,
      check_out_date: true,

    },
  });
};
exports.updateCancelByOrderIds = orderIds => {
  return prisma.bookings.updateMany({
    where: {
      order_id: {
        in: orderIds,
      },
    },
    data: {
      booking_status: "cancelled",
      updated_at: new Date(),
    },
  });
};
exports.findAllWithDetails = async (status) => {
  const where = {};
  if (status) {
    where.booking_status = status;
  }
  return await prisma.bookings.findMany({
    where,
    include: {
      room: { include: { room_type: true } },
      user: true,
      order: true,
      booking_services: { include: { service: true } },
    },
    orderBy: { created_at: "desc" },
  });
};

exports.findByUserId = async (userId) => {
  return await prisma.bookings.findMany({
    where: { user_id: userId },
    include: {
      room: { include: { room_type: true } },
      order: true,
      booking_services: { include: { service: true } },
    },
    orderBy: { created_at: "desc" },
  });
};

exports.findByIdWithDetails = async (id) => {
  return await prisma.bookings.findUnique({
    where: { booking_id: parseInt(id) },
    include: {
      room: { include: { room_type: true } },
      user: true,
      order: true,
      booking_services: { include: { service: true } },
    },
  });
};

exports.updateStatus = async (id, status) => {
  return await prisma.bookings.update({
    where: { booking_id: parseInt(id) },
    data: { booking_status: status, updated_at: new Date() },
  });
};

exports.getStats = async () => {
  const bookings = await prisma.bookings.findMany({
    select: { booking_status: true, total_price: true },
  });
  const stats = { pending: 0, confirmed: 0, checked_in: 0, checked_out: 0, cancelled: 0, total_revenue: 0 };
  bookings.forEach((b) => {
    stats[b.booking_status] = (stats[b.booking_status] || 0) + 1;
    if (b.booking_status !== "cancelled") stats.total_revenue += Number(b.total_price);
  });
  return stats;
};
