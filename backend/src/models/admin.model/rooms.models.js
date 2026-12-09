const { skip } = require("@prisma/client/runtime/library");
const prisma = require("../../config/prisma.config");

exports.create = async (data ) => {
    const {
        room_number,
        room_type_id,
        floor,
        status = "available",
        is_active = true,
    }= data ;
return await prisma.rooms.create({
    data: {
        room_number,
        room_type_id: Number(room_type_id),
        floor: Number(floor),
        status,
        is_active,
    },
    include: {
        room_type: true,
    },
});
};
exports.findAll = async (skip = 0, limit = 10, search = " ") => {
const where ={
        OR: [
            {room_number: {contains : search }},
          { room_type: { type_name: { contains: search } } },
        ]
    };
const [rooms, total] = await Promise.all ([
    prisma.rooms.findMany({
        where,
        skip:Number(skip),
        take:Number(limit),
        orderBy: {room_id: "desc"},
        include: { room_type: true},
    }),
    prisma.rooms.count({where}),
]);
return {rooms,total};
};

exports.findById = async (room_id) => {
    return prisma.rooms.findUnique({
        where: {room_id: Number(room_id )},
        include:{room_type: true,},
    });
};
exports.findByNumber = async (room_number) => {
    return prisma.rooms.findUnique({
        where: {room_number},
        include:{room_type: true,},
    });
};
exports.update = async(room_id,data ) => {
    return prisma.rooms.update({
        where: {room_id: Number (room_id)},
        data,
        include: {
            room_type: true,
            bookings: true,
        },
    });
};
exports.findByIdBookings = async(room_id) => {
   return prisma.rooms.findUnique({
        where: {room_id},
        include:{room_type: true,
            bookings: true,
        },
    });
};
exports.findByIdRoomTypes = async(room_type_id) => {
   return prisma.rooms.findMany({
        where: {room_type_id: Number (room_type_id)},
    });
};
exports.deactivate = async (room_id) => {
  return prisma.rooms.update({
    where: { room_id: Number(room_id) },
    data: { is_active: false },
  });
};

exports.delete = async (room_id) => {
  const room = await prisma.rooms.findUnique({
    where: { room_id: Number(room_id) },
    include: { bookings: true },
  });

  if (!room) return null;
  if (room.bookings.length > 0) {
    throw new Error("Phòng đã có booking, không thể xóa");
  }

  return prisma.rooms.delete({
    where: { room_id: Number(room_id) },
  });
};