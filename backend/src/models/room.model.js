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
         AND status != 'maintenance'
         and room_id NOT in (${Prisma.join(roomIds)})
         order by room_id ASC
        `;
    }
    return prisma.$queryRaw`
    SELECT * 
    From   rooms 
        where room_type_id = ${roomTypeid}
         AND is_active = true 
         AND status != 'maintenance'
         order by room_id ASC

    `;
};
exports.findFallbackRooms = (roomTypeId,roomQuantity,checkInDate,checkOutDate,userId,roomIds) => {
    const hasRoomId =  roomIds && Array.isArray(roomIds) && roomIds.length > 0 ;
    const now = new Date();
    const holdUserFilter = userId != null ? Prisma.sql`(rh.hold_by_id IS NULL OR rh.hold_by_id != ${userId})` : Prisma.sql`TRUE`;
 
        if (hasRoomId ) {
            return prisma.$queryRaw`
            SELECT r.room_id
            From rooms r 
            where r.room_type_id = ${roomTypeId}
            AND r.is_active = true 
            AND r.status != 'maintenance'
            And r.room_id Not in (
                SELECT b.room_id
                From bookings b 
                where (b.check_in_date < ${checkOutDate} And b.check_out_date > ${checkInDate} )
                and b.booking_status In ('pending','confirmed')
            ) 
            AND r.room_id Not in (
                SELECT rh.room_id
                From room_hold rh 
                where (rh.check_in_date < ${checkOutDate} And rh.check_out_date > ${checkInDate} )
                    and (rh.expired_at is null or rh.expired_at >= ${now})
                    and ${holdUserFilter}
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
            AND r.status != 'maintenance'
            And r.room_id Not in (
                SELECT b.room_id
                From bookings b 
                where (b.check_in_date < ${checkOutDate} And b.check_out_date > ${checkInDate} )
                and b.booking_status In ('pending','confirmed')
            ) 
            AND r.room_id Not in (
                SELECT rh.room_id
                From room_hold rh 
                where (rh.check_in_date < ${checkOutDate} And rh.check_out_date > ${checkInDate} )
                    and (rh.expired_at is null or rh.expired_at >= ${now})
                    and ${holdUserFilter}
            )
            order by r.floor,r.room_number
             LIMIT ${roomQuantity}
             `;
  };
exports.countAvailabilityByRoomType = async (roomTypeId, checkInDate, checkOutDate, userId = null) => {
    const now = new Date();
    const holdUserFilter = userId != null ? Prisma.sql`(rh.hold_by_id IS NULL OR rh.hold_by_id != ${userId})` : Prisma.sql`TRUE`;
    const [totalRow] = await prisma.$queryRaw`
        SELECT COUNT(*) AS cnt
        FROM rooms
        WHERE room_type_id = ${Number(roomTypeId)}
          AND is_active = true
          AND status != 'maintenance'
    `;
    const [availRow] = await prisma.$queryRaw`
        SELECT COUNT(*) AS cnt
        FROM rooms r
        WHERE r.room_type_id = ${Number(roomTypeId)}
          AND r.is_active = true
          AND r.status != 'maintenance'
          AND r.room_id NOT IN (
              SELECT b.room_id
              FROM bookings b
              WHERE b.check_in_date < ${checkOutDate}
                AND b.check_out_date > ${checkInDate}
                AND b.booking_status IN ('pending', 'confirmed')
          )
          AND r.room_id NOT IN (
              SELECT rh.room_id
              FROM room_hold rh
              WHERE rh.check_in_date < ${checkOutDate}
                AND rh.check_out_date > ${checkInDate}
                AND (rh.expired_at IS NULL OR rh.expired_at >= ${now})
                AND ${holdUserFilter}
          )
    `;
    const total = Number(totalRow?.cnt || 0);
    const available = Number(availRow?.cnt || 0);
    return { total, available, vacancyRate: total > 0 ? available / total : 0 };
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


