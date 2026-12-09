const prisma = require ("../config/prisma.config");
const {Prisma} = require("@prisma/client");

exports.create =  async (data ) => {
    return prisma.room_hold.create({data});
};
exports.findRoomByRoomTypeIdAndIsActiveTrue = (roomTypeid,roomIds = []) => {
    const hasRoomId = roomIds && Array.isArray(roomIds) && roomIds.length > 0 ;
    if (hasRoomId) {
        return prisma.$queryRaw`
        SELECT * 
        From rooms 
        where room_type_id = ${roomTypeid}
         AND is_active = true 
         and room_id NOT in (${Prisma.join(roomIds)})
         order by room_id ASC
        `;
    }
    return prisma.$queryRaw`
    SELECT * 
    From   rooms 
        where room_type_id = ${roomTypeid}
         AND is_active = true 
         order by room_id ASC

    `;
};
exports.findFallbackRooms = (roomTypeId,roomQuantity,checkInDate,checkOutDate,userId,roomIds) => {
    const hasRoomId =  roomIds && Array.isArray(roomIds) && roomIds.length > 0 ;
    const now = new Date();
 
        if (hasRoomId ) {
            return prisma.$queryRaw`
            SELECT r.room_id
            From rooms r 
            where r.room_type_id = ${roomTypeId}
            AND r.is_active = true 
            And r.room_id Not in (
                SELECT b.room_id
                From bookings b 
                where (b.check_in_date < ${checkInDate} And b.check_out_date > ${checkOutDate} )
                and b.booking_status In ('pending','confirmed')
            ) 
            AND r.room_id Not in (
                SELECT rh.room_id
                From room_hold rh 
                where (rh.check_in_date < ${checkInDate} And rh.check_out_date > ${checkOutDate} )
                    and not (hold_by_id = ${userId})
                    or (expired_at is not null and expired_at < ${now})
            )
            AND r.room_id Not in (${Prisma.join(roomIds)})
            order by r.floor,r.room_number
             LIMIT ${roomQuantity}
            `
        }
        return prisma.$queryRaw`
            SELECT r.room_id
            From rooms r 
            where r.room_type_id = ${roomTypeId}
            AND r.is_active = true 
            And r.room_id Not in (
                SELECT b.room_id
                From bookings b 
                where (b.check_in_date < ${checkInDate} And b.check_out_date > ${checkOutDate} )
                and b.booking_status In ('pending','confirmed')
            ) 
            AND r.room_id Not in (
                SELECT rh.room_id
                From room_hold rh 
                where (rh.check_in_date < ${checkInDate} And rh.check_out_date > ${checkOutDate} )
                    and not (hold_by_id = ${userId}
                    or (expired_at is not null and expired_at < ${now})
    ))
            order by r.floor,r.room_number
             LIMIT ${roomQuantity}
             `;
  };
  exports.findRoomBasePrice = (roomId) => {
  return prisma.$queryRaw`
    SELECT rt.base_price
    FROM rooms r
    JOIN room_types rt ON r.room_type_id = rt.room_type_id
    WHERE r.room_id = ${roomId}
  `;
}; 
    exports.clearExpiredHold = () => {
  return prisma.room_hold.deleteMany({
    where: {
      expired_at: {
        lt: new Date(),
      },
    },
  });
};


