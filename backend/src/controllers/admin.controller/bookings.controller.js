const BookingModel = require("../../models/booking.model");
const RoomModel = require("../../models/room.model");
const UserModel = require("../../models/user.model");
const BookingServiceModel = require("../../models/bookingService.model");
const prisma = require("../../config/prisma.config");

exports.getAllBookings = async (req, res) => {
  try {
    const { status } = req.query;
    
    const bookings = await BookingModel.findAllWithDetails(status);

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    return res.status(200).json({
      statusCode: 200,
      message: "Lấy danh sách booking thành công",
      data: bookings,
    });
  } catch (error) {
    console.error("Lỗi khi lấy bookings:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null,
    });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const booking = await BookingModel.findByIdWithDetails(id);
    
    if (!booking) {
      return res.status(404).json({
        statusCode: 404,
        message: "Không tìm thấy booking",
        data: null,
      });
    }

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    return res.status(200).json({
      statusCode: 200,
      message: "Lấy thông tin booking thành công",
      data: booking,
    });
  } catch (error) {
    console.error("Lỗi khi lấy booking:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null,
    });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { booking_status } = req.body;

    if (!['pending', 'confirmed', 'checked_in', 'checked_out', 'completed', 'cancelled'].includes(booking_status)) {
      return res.status(400).json({
        statusCode: 400,
        message: "Trạng thái không hợp lệ",
        data: null,
      });
    }

    // Lấy thông tin booking để biết room_id
    const booking = await BookingModel.findByIdWithDetails(id);
    if (!booking) {
      return res.status(404).json({
        statusCode: 404,
        message: "Không tìm thấy booking",
        data: null,
      });
    }

    // Update booking status
    const updated = await BookingModel.updateStatus(id, booking_status);

    // Update room status based on booking status
    let roomStatus = null;
    
    switch(booking_status) {
      case 'confirmed':
        // Khi xác nhận đặt phòng, đánh dấu phòng là đã thuê
        roomStatus = 'occupied';
        break;
      case 'checked_in':
        // Khi khách nhận phòng
        roomStatus = 'occupied';
        break;
      case 'checked_out':
      case 'completed':
        // Khi khách trả phòng, phòng trống
        roomStatus = 'available';
        break;
      case 'cancelled':
        // Khi hủy booking, phòng trống lại
        roomStatus = 'available';
        break;
    }

    if (roomStatus && booking.room_id) {
      await prisma.rooms.update({
        where: { room_id: booking.room_id },
        data: { status: roomStatus }
      });
    }

    return res.status(200).json({
      statusCode: 200,
      message: "Cập nhật trạng thái thành công",
      data: updated,
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật trạng thái:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null,
    });
  }
};

exports.getBookingStats = async (req, res) => {
  try {
    const stats = await BookingModel.getStats();

    return res.status(200).json({
      statusCode: 200,
      message: "Lấy thống kê thành công",
      data: stats,
    });
  } catch (error) {
    console.error("Lỗi khi lấy stats:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null,
    });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;

    if (!['pending', 'paid', 'failed', 'partial'].includes(payment_status)) {
      return res.status(400).json({
        statusCode: 400,
        message: "Trạng thái thanh toán không hợp lệ",
        data: null,
      });
    }

    const booking = await prisma.bookings.findUnique({
      where: { booking_id: parseInt(id) },
      select: { booking_id: true, order_id: true },
    });

    if (!booking) {
      return res.status(404).json({
        statusCode: 404,
        message: "Không tìm thấy booking",
        data: null,
      });
    }

    if (!booking.order_id) {
      return res.status(400).json({
        statusCode: 400,
        message: "Booking chưa có đơn thanh toán",
        data: null,
      });
    }

    // Update payment status in orders table via booking.order_id
    const updated = await prisma.orders.updateMany({
      where: { order_id: booking.order_id },
      data: { payment_status, updated_by: new Date() },
    });

    return res.status(200).json({
      statusCode: 200,
      message: "Cập nhật trạng thái thanh toán thành công",
      data: { updated: updated.count },
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật trạng thái thanh toán:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null,
    });
  }
};
