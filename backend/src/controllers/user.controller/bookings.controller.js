const BookingModel = require("../../models/booking.model");

// GET /api/user/bookings - Lấy tất cả booking của user đang đăng nhập
exports.getMyBookings = async (req, res) => {
  try {
    // Nếu không có auth, trả về mảng rỗng
    const userId = req.user?.userId || null;
    
    if (!userId) {
      return res.status(200).json({
        statusCode: 200,
        message: "Lấy danh sách đặt phòng thành công",
        data: [],
      });
    }

    const bookings = await BookingModel.findByUserId(userId);
    
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    
    res.status(200).json({
      statusCode: 200,
      message: "Lấy danh sách đặt phòng thành công",
      data: bookings,
    });
  } catch (error) {
    console.error("Error fetching user bookings:", error);
    res.status(500).json({
      statusCode: 500,
      message: "Lỗi khi lấy danh sách đặt phòng",
      error: error.message,
    });
  }
};

// GET /api/user/bookings/:id - Lấy chi tiết 1 booking (chỉ của user đang đăng nhập)
exports.getMyBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId || null;

    const booking = await BookingModel.findByIdWithDetails(id);

    if (!booking) {
      return res.status(404).json({
        statusCode: 404,
        message: "Không tìm thấy đặt phòng",
      });
    }

    // Kiểm tra booking có thuộc về user không (nếu có auth)
    if (userId && booking.user_id !== userId) {
      return res.status(403).json({
        statusCode: 403,
        message: "Bạn không có quyền xem đặt phòng này",
      });
    }

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    res.status(200).json({
      statusCode: 200,
      message: "Lấy thông tin đặt phòng thành công",
      data: booking,
    });
  } catch (error) {
    console.error("Error fetching booking detail:", error);
    res.status(500).json({
      statusCode: 500,
      message: "Lỗi khi lấy thông tin đặt phòng",
      error: error.message,
    });
  }
};

// PATCH /api/user/bookings/:id/cancel - Hủy đặt phòng (chỉ pending)
exports.cancelMyBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId || null;

    if (!userId) {
      return res.status(401).json({
        statusCode: 401,
        message: "Vui lòng đăng nhập để hủy đặt phòng",
      });
    }

    const booking = await BookingModel.findByIdWithDetails(id);

    if (!booking) {
      return res.status(404).json({
        statusCode: 404,
        message: "Không tìm thấy đặt phòng",
      });
    }

    // Kiểm tra quyền sở hữu
    if (booking.user_id !== userId) {
      return res.status(403).json({
        statusCode: 403,
        message: "Bạn không có quyền hủy đặt phòng này",
      });
    }

    // Chỉ cho phép hủy nếu status là pending
    if (booking.booking_status !== "pending") {
      return res.status(400).json({
        statusCode: 400,
        message: `Không thể hủy đặt phòng có trạng thái '${booking.booking_status}'`,
      });
    }

    // Cập nhật status thành cancelled
    const updated = await BookingModel.updateStatus(id, "cancelled");

    res.status(200).json({
      statusCode: 200,
      message: "Hủy đặt phòng thành công",
      data: updated,
    });
  } catch (error) {
    console.error("Error cancelling booking:", error);
    res.status(500).json({
      statusCode: 500,
      message: "Lỗi khi hủy đặt phòng",
      error: error.message,
    });
  }
};
