const prisma = require("../config/prisma.config");

exports.create = async (data) => {
  return prisma.booking_services.create({
    data: {
      booking_id: data.booking_id,
      service_id: data.service_id,
      quantity: data.quantity,
      price: data.price,
    },
  });
};

exports.deleteByIdIn = async (ids) => {
  return prisma.booking_services.deleteMany({
    where: {
      booking_service_id: {
        in: ids,
      },
    },
  });
};

exports.findByBookingId = async (bookingId) => {
  return prisma.booking_services.findMany({
    where: {
      booking_id: bookingId,
    },
    include: {
      service: true,
    },
  });
};
