  const prisma = require("../config/prisma.config");

  exports.findPromotionRoomTypeId = roomTypeId => {
    return prisma.$queryRaw`
      SELECT 
        p.promotion_id,
        p.promotion_code,
        p.promotion_name,
        p.promotion_type,
        p.discount_value,
        p.description,
        p.start_date,
        p.end_date
      FROM room_promotions rp
        JOIN room_types rt ON rp.room_type_id = rt.room_type_id
        JOIN promotions p ON rp.promotion_id = p.promotion_id
      WHERE rt.room_type_id = ${roomTypeId}
        AND p.is_active = TRUE
        AND p.start_date <= NOW()
        AND p.end_date >= NOW()
    `;
  };

  exports.findPromotionByUser = userId => {
    return prisma.$queryRaw`
      SELECT 
        p.promotion_id,
        p.promotion_code,
        p.promotion_name,
        p.promotion_type,
        p.discount_value,
        p.description
      FROM user_promotions up 
        JOIN promotions p ON up.promotion_id = p.promotion_id
      WHERE up.user_id = ${userId}
        AND p.is_active = TRUE
        AND p.start_date <= NOW()
        AND p.end_date >= NOW()
    `;
  };

  exports.findUserPromotionWithCondition = (userId) => {
    return prisma.$queryRaw`
      SELECT  
        p.promotion_id,
        p.promotion_code,
        p.promotion_name,
        p.promotion_type,
        p.discount_value,
        p.description,
        uc.condition_id, 
        uc.condition_name, 
        uc.min_bookings,
        uc.min_total_spent,
        uc.user_type
      FROM user_promotions up
        JOIN promotions p ON up.promotion_id = p.promotion_id
        LEFT JOIN user_conditions uc ON up.condition_id = uc.condition_id
      WHERE up.user_id = ${userId}
        AND p.is_active = TRUE
        AND p.start_date <= NOW()
        AND p.end_date >= NOW()
    `;
  };

  exports.findById = async (promotion_id) => {
    const result = await prisma.$queryRaw`
      SELECT p.*
      FROM promotions p
      WHERE p.promotion_id = ${promotion_id}
      LIMIT 1
    `;
    return result?.[0] || null; 
  };

  exports.findAvailablePromotions = async (room_type_id, user_id = null) => {
    return await prisma.$queryRaw`
      SELECT 
        p.promotion_id,
        p.promotion_code,
        p.promotion_name,
        p.promotion_type,
        p.discount_value,
        p.description,
        p.start_date,
        p.end_date,
        p.is_active,
        'public' as scope
      FROM room_promotions rp 
        JOIN promotions p ON rp.promotion_id = p.promotion_id
      WHERE rp.room_type_id = ${room_type_id}
        AND p.is_active = TRUE 
        AND p.start_date <= NOW()
        AND p.end_date >= NOW()
    `;
  };