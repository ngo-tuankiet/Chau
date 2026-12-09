const prisma = require('../../config/prisma.config');

// Thêm dịch vụ phát sinh vào booking
const addServiceToBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_id, quantity, note } = req.body;

    if (!service_id || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp service_id và quantity'
      });
    }

    // Kiểm tra booking có tồn tại
    const booking = await prisma.bookings.findUnique({
      where: {
        booking_id: parseInt(id)
      }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    // Kiểm tra booking phải ở trạng thái confirmed
    if (booking.booking_status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể thêm dịch vụ cho booking đã xác nhận'
      });
    }

    // Lấy thông tin dịch vụ
    const service = await prisma.services.findUnique({
      where: {
        service_id: parseInt(service_id)
      }
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dịch vụ'
      });
    }

    // Thêm dịch vụ phát sinh vào booking
    const bookingService = await prisma.booking_services.create({
      data: {
        booking_id: parseInt(id),
        service_id: parseInt(service_id),
        quantity: parseInt(quantity),
        price: service.price,
        note: note || null
      }
    });

    // Cập nhật tổng tiền booking (cộng thêm tiền dịch vụ phát sinh)
    const serviceTotal = parseFloat(service.price) * parseInt(quantity);
    console.log(`Adding service to booking #${id}: service_id=${service_id}, quantity=${quantity}, price=${service.price}, total=${serviceTotal}`);
    
    const updatedBooking = await prisma.bookings.update({
      where: {
        booking_id: parseInt(id)
      },
      data: {
        total_price: {
          increment: serviceTotal
        },
        updated_at: new Date()
      }
    });

    console.log(`Updated booking #${id} - Old total: ${booking.total_price}, New total: ${updatedBooking.total_price}`);

    res.json({
      success: true,
      message: 'Thêm dịch vụ phát sinh thành công',
      data: {
        bookingService,
        updatedBooking: {
          booking_id: updatedBooking.booking_id,
          total_price: updatedBooking.total_price
        }
      }
    });
  } catch (error) {
    console.error('Error adding service to booking:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi thêm dịch vụ vào booking'
    });
  }
};

// Lấy danh sách dịch vụ phát sinh của booking
const getBookingServices = async (req, res) => {
  try {
    const { id } = req.params;

    const services = await prisma.booking_services.findMany({
      where: {
        booking_id: parseInt(id)
      },
      include: {
        service: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.json({
      success: true,
      data: services
    });
  } catch (error) {
    console.error('Error getting booking services:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách dịch vụ'
    });
  }
};

// Tính toán chi phí check-out
const calculateCheckout = async (req, res) => {
  try {
    const { id } = req.params;

    // Lấy thông tin booking
    const booking = await prisma.bookings.findUnique({
      where: {
        booking_id: parseInt(id)
      },
      include: {
        booking_services: {
          include: {
            service: true
          }
        },
        order: true
      }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    // Tính tổng tiền dịch vụ
    const totalServices = booking.booking_services.reduce((sum, bs) => {
      return sum + (parseFloat(bs.price) * bs.quantity);
    }, 0);

    // Tổng tiền booking (đã bao gồm cả dịch vụ phát sinh trong total_price)
    const totalAmount = parseFloat(booking.total_price);

    // Số tiền đã thanh toán
    const paidAmount = booking.order ? parseFloat(booking.order.amount) : 0;

    // Số tiền còn lại cần thanh toán
    const remainingAmount = totalAmount - paidAmount;

    res.json({
      success: true,
      data: {
        booking_id: booking.booking_id,
        total_price: totalAmount,
        paid_amount: paidAmount,
        remaining_amount: remainingAmount > 0 ? remainingAmount : 0,
        services: booking.booking_services,
        total_services: totalServices
      }
    });
  } catch (error) {
    console.error('Error calculating checkout:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tính toán check-out'
    });
  }
};

// Xác nhận check-out
const confirmCheckout = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_method, paid_remaining } = req.body;

    // Lấy thông tin booking
    const booking = await prisma.bookings.findUnique({
      where: {
        booking_id: parseInt(id)
      },
      include: {
        order: true
      }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    if (booking.booking_status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Booking đã được check-out'
      });
    }

    // Tính số tiền còn lại
    const totalAmount = parseFloat(booking.total_price);
    const paidAmount = booking.order ? parseFloat(booking.order.amount) : 0;
    const remainingAmount = totalAmount - paidAmount;

    // Nếu còn tiền cần thanh toán và khách đã thanh toán
    if (remainingAmount > 0 && paid_remaining) {
      // Cập nhật order với số tiền đã thanh toán thêm
      if (booking.order) {
        await prisma.orders.update({
          where: {
            order_id: booking.order_id
          },
          data: {
            amount: totalAmount,
            payment_status: 'paid',
            updated_by: new Date()
          }
        });
      }
    }

    // Cập nhật trạng thái booking thành completed
    await prisma.bookings.update({
      where: {
        booking_id: parseInt(id)
      },
      data: {
        booking_status: 'completed',
        updated_at: new Date()
      }
    });

    // Tạo lịch sử thay đổi trạng thái
    await prisma.booking_history.create({
      data: {
        booking_id: parseInt(id),
        old_status: booking.booking_status,
        new_status: 'completed',
        change_reason: `Check-out. Tổng tiền: ${totalAmount}, Đã thanh toán: ${totalAmount}, Còn lại: 0`
      }
    });

    res.json({
      success: true,
      message: 'Check-out thành công',
      data: {
        booking_id: booking.booking_id,
        total_amount: totalAmount,
        paid_amount: totalAmount
      }
    });
  } catch (error) {
    console.error('Error confirming checkout:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xác nhận check-out'
    });
  }
};

module.exports = {
  addServiceToBooking,
  getBookingServices,
  calculateCheckout,
  confirmCheckout
};
