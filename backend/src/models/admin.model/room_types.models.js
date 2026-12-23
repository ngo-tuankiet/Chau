const prisma =require("../../config/prisma.config");

exports.findAllRoomType = async (skip = 0,limit = 10, search = "") => {
    const where ={
        OR: [
            {type_name: {contains : search }},
             {description: {contains : search }}
        ]
    };
    const [room_types, total] = await Promise.all([
    prisma.room_types.findMany({
      where,
      skip: Number(skip),
      take: Number(limit),
      orderBy: { room_type_id: "desc" },
      include: {
        room_type_images: true,
        room_services: {
          include: {
            service: true
          }
        }
      }
    }),
    prisma.room_types.count({ where })
  ]);

  return { room_types, total };
};

exports.create = async (data) => {
  const {
    type_name,
    description,
    base_price,
    floor_price,
    auto_discount_enabled,
    vacancy_threshold,
    auto_discount_percent,
    max_occupancy,
    max_adult,
    max_children,
    images,
    serviceIds = [], 
  } = data;
  return await prisma.room_types.create ({
    data:{
       type_name,
    description,
    base_price : Number (base_price),
    floor_price: floor_price !== undefined && floor_price !== null && floor_price !== "" ? Number(floor_price) : null,
    auto_discount_enabled: auto_discount_enabled !== undefined ? Boolean(auto_discount_enabled) : true,
    vacancy_threshold: vacancy_threshold !== undefined && vacancy_threshold !== "" ? Number(vacancy_threshold) : 70,
    auto_discount_percent: auto_discount_percent !== undefined && auto_discount_percent !== "" ? Number(auto_discount_percent) : 10,
    max_occupancy : Number (max_occupancy),
    max_adult :Number (max_adult),
    max_children : Number (max_children),
    is_active: true,
    room_type_images:{
      create: images.map((img)=> ({
        image_url: img.image_url,
        image_name: img.image_name,
        image_size: img.image_size,
        is_primary: img.is_primary|| false,
        display_order: img.display_order|| 0,
      })),
    },
   room_services: serviceIds.length
        ? {
            create: serviceIds.map((id) => ({
              service_id: id,
              is_included: false, 
            })),
          }
        : undefined,
    },
    include: {
      room_type_images: true,
      room_services: { include: { service: true } },
    },
  });
};
exports.findById = async ( room_type_id) => {
  return prisma.room_types.findUnique({
      where: {room_type_id: Number (room_type_id)},
      include: {
        room_type_images: { orderBy: {display_order : "asc"}},
        room_services: {include: {service: true }},
      },
  });
};
exports.findByName = async (name) => {
  return prisma.room_types.findFirst({
    where: { type_name: name },
    include: {
      room_type_images: { orderBy: { display_order: "asc" } },
      room_services: { include: { service: true } },
    },
  });
};
exports.updateByRoomType = async (room_type_id, payload ) => {
  const {textData = {}, newImages = []} = payload || {};
  const updateData = { ...textData };
  if (Array.isArray(newImages) && newImages.length > 0) {
    updateData.room_type_images = {
      create: newImages.map((img) => ({
        image_url: img.image_url,
        image_name: img.image_name,
        image_size: img.image_size ?? null,
        is_primary: !!img.is_primary,
        display_order: Number(img.display_order) || 0,
      })),
    };
  }

  return prisma.room_types.update({
    where: { room_type_id: Number(room_type_id) },
    data: updateData,
    include: {
      room_type_images: { orderBy: { display_order: "asc" } },
      room_services: { include: { service: true } }, 
    },
  });
};

exports.deactivate = async (room_type_id) => {
  const rooms = await prisma.rooms.findMany({
    where : {room_type_id : Number (room_type_id)},
    data: {is_active: false }, 
  });
};
exports.deleteRoomType = async (room_type_id) => {
  const id = Number(room_type_id);
  const roomType = await prisma.room_types.findUnique({
    where: { room_type_id: id },
    include: {
      rooms: {
        include: { bookings: true },
      },
    },
  });
  if (!roomType) {
    throw new Error("Không tìm thấy loại phòng");
  }
  const hasBooking = roomType.rooms.some((r) => r.bookings.length > 0);
  if (hasBooking) {
    throw new Error("Không thể xoá loại phòng vì có booking liên quan");
  }
  const roomIds = roomType.rooms.map((r) => r.room_id);
  return prisma.$transaction(async (tx) => {
    if (roomIds.length > 0) {
      await tx.room_hold.deleteMany({ where: { room_id: { in: roomIds } } });
      await tx.rooms.deleteMany({ where: { room_id: { in: roomIds } } });
    }
    await tx.room_type_images.deleteMany({ where: { room_type_id: id } });
    await tx.room_services.deleteMany({ where: { room_type_id: id } });
    await tx.room_promotions.deleteMany({ where: { room_type_id: id } });
    return tx.room_types.delete({ where: { room_type_id: id } });
  });
};