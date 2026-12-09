const prisma = require("../../config/prisma.config");

const getAllPromotions = async (req, res) => {
  try {
    const promotions = await prisma.promotions.findMany({
      orderBy: {
        created_at: "desc",
      },
      include: {
        room_promotions: {
          include: {
            room_type: {
              select: {
                type_name: true,
              },
            },
          },
        },
        _count: {
          select: {
            user_promotions: true,
            bookings: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: promotions,
    });
  } catch (error) {
    console.error("Error getting promotions:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách khuyến mại",
    });
  }
};

// Lấy chi tiết một promotion
const getPromotionById = async (req, res) => {
  try {
    const { id } = req.params;

    const promotion = await prisma.promotions.findUnique({
      where: {
        promotion_id: parseInt(id),
      },
      include: {
        room_promotions: {
          include: {
            room_type: true,
          },
        },
        user_promotions: {
          include: {
            user: {
              select: {
                username: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khuyến mại",
      });
    }

    res.json({
      success: true,
      data: promotion,
    });
  } catch (error) {
    console.error("Error getting promotion:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy thông tin khuyến mại",
    });
  }
};

// Tạo promotion mới
const createPromotion = async (req, res) => {
  try {
    const {
      promotion_code,
      promotion_name,
      description,
      promotion_type,
      discount_value,
      start_date,
      end_date,
      is_active,
      room_type_ids,
    } = req.body;

    // Kiểm tra mã khuyến mại đã tồn tại chưa
    const existingPromotion = await prisma.promotions.findUnique({
      where: {
        promotion_code: promotion_code,
      },
    });

    if (existingPromotion) {
      return res.status(400).json({
        success: false,
        message: "Mã khuyến mại đã tồn tại",
      });
    }

    // Tạo promotion
    const promotion = await prisma.promotions.create({
      data: {
        promotion_code,
        promotion_name,
        description,
        promotion_type,
        discount_value: parseFloat(discount_value),
        start_date: new Date(start_date),
        end_date: new Date(end_date),
        is_active: is_active !== undefined ? is_active : true,
      },
    });

    // Nếu có room_type_ids, tạo room_promotions
    if (room_type_ids && room_type_ids.length > 0) {
      await prisma.room_promotions.createMany({
        data: room_type_ids.map(room_type_id => ({
          room_type_id: parseInt(room_type_id),
          promotion_id: promotion.promotion_id,
        })),
      });
    }

    res.status(201).json({
      success: true,
      message: "Tạo khuyến mại thành công",
      data: promotion,
    });
  } catch (error) {
    console.error("Error creating promotion:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo khuyến mại",
    });
  }
};

// Cập nhật promotion
const updatePromotion = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      promotion_code,
      promotion_name,
      description,
      promotion_type,
      discount_value,
      start_date,
      end_date,
      is_active,
      room_type_ids,
    } = req.body;

    // Kiểm tra promotion có tồn tại
    const existingPromotion = await prisma.promotions.findUnique({
      where: {
        promotion_id: parseInt(id),
      },
    });

    if (!existingPromotion) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khuyến mại",
      });
    }

    // Kiểm tra mã khuyến mại trùng (nếu thay đổi)
    if (promotion_code && promotion_code !== existingPromotion.promotion_code) {
      const duplicatePromotion = await prisma.promotions.findUnique({
        where: {
          promotion_code: promotion_code,
        },
      });

      if (duplicatePromotion) {
        return res.status(400).json({
          success: false,
          message: "Mã khuyến mại đã tồn tại",
        });
      }
    }

    // Cập nhật promotion
    const promotion = await prisma.promotions.update({
      where: {
        promotion_id: parseInt(id),
      },
      data: {
        ...(promotion_code && { promotion_code }),
        ...(promotion_name && { promotion_name }),
        ...(description !== undefined && { description }),
        ...(promotion_type && { promotion_type }),
        ...(discount_value && { discount_value: parseFloat(discount_value) }),
        ...(start_date && { start_date: new Date(start_date) }),
        ...(end_date && { end_date: new Date(end_date) }),
        ...(is_active !== undefined && { is_active }),
        updated_at: new Date(),
      },
    });

    // Cập nhật room_promotions nếu có
    if (room_type_ids !== undefined) {
      // Xóa các room_promotions cũ
      await prisma.room_promotions.deleteMany({
        where: {
          promotion_id: parseInt(id),
        },
      });

      // Tạo mới
      if (room_type_ids.length > 0) {
        await prisma.room_promotions.createMany({
          data: room_type_ids.map(room_type_id => ({
            room_type_id: parseInt(room_type_id),
            promotion_id: parseInt(id),
          })),
        });
      }
    }

    res.json({
      success: true,
      message: "Cập nhật khuyến mại thành công",
      data: promotion,
    });
  } catch (error) {
    console.error("Error updating promotion:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi cập nhật khuyến mại",
    });
  }
};

// Xóa promotion
const deletePromotion = async (req, res) => {
  try {
    const { id } = req.params;

    // Kiểm tra promotion có tồn tại
    const promotion = await prisma.promotions.findUnique({
      where: {
        promotion_id: parseInt(id),
      },
    });

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khuyến mại",
      });
    }

    // Xóa promotion (cascade sẽ xóa room_promotions và user_promotions)
    await prisma.promotions.delete({
      where: {
        promotion_id: parseInt(id),
      },
    });

    res.json({
      success: true,
      message: "Xóa khuyến mại thành công",
    });
  } catch (error) {
    console.error("Error deleting promotion:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi xóa khuyến mại",
    });
  }
};

// Toggle trạng thái active
const togglePromotionStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const promotion = await prisma.promotions.findUnique({
      where: {
        promotion_id: parseInt(id),
      },
    });

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khuyến mại",
      });
    }

    const updatedPromotion = await prisma.promotions.update({
      where: {
        promotion_id: parseInt(id),
      },
      data: {
        is_active: !promotion.is_active,
      },
    });

    res.json({
      success: true,
      message: `${updatedPromotion.is_active ? "Kích hoạt" : "Vô hiệu hóa"} khuyến mại thành công`,
      data: updatedPromotion,
    });
  } catch (error) {
    console.error("Error toggling promotion status:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi thay đổi trạng thái khuyến mại",
    });
  }
};

module.exports = {
  getAllPromotions,
  getPromotionById,
  createPromotion,
  updatePromotion,
  deletePromotion,
  togglePromotionStatus,
};
