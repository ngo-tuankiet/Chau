const prisma = require ("../config/prisma.config");

exports.findAdditionalByRoomTypeId = async (room_type_id) => {
    return prisma.room_services.findMany ({
        where: {
            room_type_id: Number(room_type_id),
            service: {
                service_type: "additional",
                is_active : true,
            },
        },
        include: {
            service: true,
        },
    });
};
exports.findByIdAndActive = async (service_id) => {
  return prisma.services.findMany({
    where: {
      service_id: Number(service_id),
      is_active: true,
    },
    take: 1,
  });
};

exports.findAllAdditional = async () => {
  return prisma.services.findMany({
    where: {
      service_type: "additional",
      is_active: true,
    },
  });
};

exports.findIncludedServiceIds = async (room_type_id) => {
  const rows = await prisma.room_services.findMany({
    where: {
      room_type_id: Number(room_type_id),
      is_included: true,
    },
    select: {
      service_id: true,
    },
  });
  return new Set(rows.map((r) => r.service_id));
};
