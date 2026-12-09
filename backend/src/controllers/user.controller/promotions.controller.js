const prisma = require("../../config/prisma.config");

// Lấy danh sách promotions đang active và còn hạn
const getAvailablePromotions = async (req, res) => {
  try {
    const now = new Date();

    const promotions = await prisma.promotions.findMany({
      where: {
        is_active: true,
        start_date: {
          lte: now,
        },
        end_date: {
          gte: now,
        },
      },
      orderBy: {
        created_at: "desc",
      },
      include: {
        room_promotions: {
          include: {
            room_type: {
              select: {
                room_type_id: true,
                type_name: true,
              },
            },
          },
        },
      },
    });

    res.json({
      success: true,
      data: promotions,
    });
  } catch (error) {
    console.error("Error getting available promotions:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách khuyến mại",
    });
  }
};

// Kiểm tra và validate promotion code
const validatePromotionCode = async (req, res) => {
  try {
    const { promotion_code, room_type_id, total_amount } = req.body;

    if (!promotion_code) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập mã khuyến mại",
      });
    }

    const now = new Date();

    // Tìm promotion theo code
    const promotion = await prisma.promotions.findUnique({
      where: {
        promotion_code: promotion_code.toUpperCase(),
      },
      include: {
        room_promotions: {
          include: {
            room_type: true,
          },
        },
      },
    });

    // Kiểm tra promotion có tồn tại
    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: "Mã khuyến mại không tồn tại",
      });
    }

    // Kiểm tra promotion có active không
    if (!promotion.is_active) {
      return res.status(400).json({
        success: false,
        message: "Mã khuyến mại không còn hiệu lực",
      });
    }

    // Kiểm tra thời gian
    if (now < promotion.start_date) {
      return res.status(400).json({
        success: false,
        message: "Mã khuyến mại chưa có hiệu lực",
      });
    }

    if (now > promotion.end_date) {
      return res.status(400).json({
        success: false,
        message: "Mã khuyến mại đã hết hạn",
      });
    }

    // Bỏ qua việc check room_type - áp dụng cho tất cả
    // Nếu promotion có room_promotions (length > 0) thì chỉ áp dụng cho những loại phòng đó
    // Nếu promotion không có room_promotions (length = 0) thì áp dụng cho tất cả loại phòng

    // Tính discount
    let discount_amount = 0;
    if (total_amount) {
      if (promotion.promotion_type === "percentage") {
        discount_amount =
          (parseFloat(total_amount) * parseFloat(promotion.discount_value)) /
          100;
      } else if (promotion.promotion_type === "fixed_amount") {
        discount_amount = parseFloat(promotion.discount_value);
      }
    }

    res.json({
      success: true,
      message: "Mã khuyến mại hợp lệ",
      data: {
        promotion,
        discount_amount,
        final_amount: total_amount
          ? parseFloat(total_amount) - discount_amount
          : null,
      },
    });
  } catch (error) {
    console.error("Error validating promotion code:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi kiểm tra mã khuyến mại",
    });
  }
};

// Lấy promotions theo room type
const getPromotionsByRoomType = async (req, res) => {
  try {
    const { room_type_id } = req.params;
    const now = new Date();

    const promotions = await prisma.promotions.findMany({
      where: {
        is_active: true,
        start_date: {
          lte: now,
        },
        end_date: {
          gte: now,
        },
        OR: [
          {
            room_promotions: {
              some: {
                room_type_id: parseInt(room_type_id),
              },
            },
          },
          {
            room_promotions: {
              none: {},
            },
          },
        ],
      },
      orderBy: {
        created_at: "desc",
      },
    });

    res.json({
      success: true,
      data: promotions,
    });
  } catch (error) {
    console.error("Error getting promotions by room type:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy khuyến mại cho loại phòng",
    });
  }
};

module.exports = {
  getAvailablePromotions,
  validatePromotionCode,
  getPromotionsByRoomType,
};
