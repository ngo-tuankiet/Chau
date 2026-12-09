const prisma = require("../config/prisma.config");

exports.findAll = async () => {
  return prisma.room_types.findMany({
    where: {
      is_active: true,
    },
    include: {
      room_services: {
        include: {
          service: true,
        },
      },
      rooms: {
        where: {
          is_active: true,
        },
      },
    },
    orderBy: {
      room_type_id: 'asc',
    },
  });
};

exports.findAvailableRooms = async ({ startDate, endDate, adult,children   }) => {
  return prisma.$queryRaw`
    SELECT rt.room_type_id,
           rt.type_name,
           rt.description,
           rt.base_price,
           rt.max_adult,
           rt.max_children,
           rt.max_occupancy,
           COUNT(r.room_id) AS available_rooms,
           i.image_url
    FROM room_types rt
    JOIN rooms r ON rt.room_type_id = r.room_type_id
    LEFT JOIN room_type_images i ON i.room_type_id = rt.room_type_id AND i.is_primary = TRUE
    WHERE r.is_active = TRUE
      AND rt.max_adult >= ${adult}
      AND rt.max_children >= ${children}
      AND rt.max_occupancy >= (${adult} + ${children})
      AND r.room_id NOT IN (
        SELECT b.room_id
        FROM bookings b
        WHERE (b.check_in_date < ${endDate} AND b.check_out_date > ${startDate})
          AND b.booking_status IN ('pending', 'confirmed')
      )
      AND r.room_id NOT IN (
        SELECT rh.room_id
        FROM room_hold rh
        WHERE (rh.check_in_date < ${endDate} AND rh.check_out_date > ${startDate})
          AND (expired_at IS NULL OR expired_at > NOW())
      )
    GROUP BY rt.room_type_id, i.image_url
  `;
};

exports.findById = roomTypeId => {
    return  prisma.room_types.findUnique({
        where: {
            room_type_id: Number(roomTypeId),
        },
        include: {
            room_type_images: true,
            room_services: {
                include: {
                    service: true,
                },
            },
        },
    });
}
