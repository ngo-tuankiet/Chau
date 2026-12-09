const prisma = require("../../config/prisma.config");

// Get revenue reports with date range filter
exports.getRevenueReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    const where = {
      booking_status: { not: "cancelled" },
    };

    if (start_date && end_date) {
      where.check_in_date = {
        gte: new Date(start_date),
        lte: new Date(end_date),
      };
    }

    // Get all bookings with details
    const bookings = await prisma.bookings.findMany({
      where,
      include: {
        room: { include: { room_type: true } },
        user: true,
        booking_services: { include: { service: true } },
      },
      orderBy: { check_in_date: "desc" },
    });

    // Calculate statistics
    const totalRevenue = bookings.reduce((sum, b) => sum + Number(b.total_price), 0);
    
    // Calculate room revenue and service revenue properly
    let roomRevenue = 0;
    let serviceRevenue = 0;
    
    bookings.forEach(b => {
      // Room price calculation
      const basePrice = Number(b.room?.room_type?.base_price || 0);
      const checkIn = new Date(b.check_in_date);
      const checkOut = new Date(b.check_out_date);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      const roomPrice = basePrice * nights;
      roomRevenue += roomPrice;
      
      // Service price calculation
      const servicesPrice = (b.booking_services || []).reduce((sum, bs) => {
        return sum + (Number(bs.service?.price || 0) * Number(bs.quantity || 1));
      }, 0);
      serviceRevenue += servicesPrice;
    });
    
    const avgBookingValue = bookings.length > 0 ? totalRevenue / bookings.length : 0;

    // Revenue by day
    const revenueByDay = {};
    bookings.forEach(b => {
      const date = new Date(b.check_in_date).toISOString().split('T')[0];
      revenueByDay[date] = (revenueByDay[date] || 0) + Number(b.total_price);
    });

    // Revenue by room type
    const revenueByRoomType = {};
    bookings.forEach(b => {
      const roomType = b.room?.room_type?.type_name || 'N/A';
      revenueByRoomType[roomType] = (revenueByRoomType[roomType] || 0) + Number(b.total_price);
    });

    // Top services
    const serviceStats = {};
    bookings.forEach(b => {
      b.booking_services.forEach(bs => {
        const serviceName = bs.service?.service_name || 'N/A';
        if (!serviceStats[serviceName]) {
          serviceStats[serviceName] = { count: 0, revenue: 0 };
        }
        serviceStats[serviceName].count += 1;
        serviceStats[serviceName].revenue += Number(bs.service?.price || 0);
      });
    });

    const topServices = Object.entries(serviceStats)
      .map(([name, stats]) => ({ service_name: name, ...stats }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // Booking status breakdown
    const statusBreakdown = {
      pending: bookings.filter(b => b.booking_status === 'pending').length,
      confirmed: bookings.filter(b => b.booking_status === 'confirmed').length,
      checked_in: bookings.filter(b => b.booking_status === 'checked_in').length,
      checked_out: bookings.filter(b => b.booking_status === 'checked_out').length,
    };

    return res.status(200).json({
      statusCode: 200,
      message: "Lấy báo cáo doanh thu thành công",
      data: {
        summary: {
          total_revenue: totalRevenue,
          room_revenue: roomRevenue,
          service_revenue: serviceRevenue,
          avg_booking_value: avgBookingValue,
          total_bookings: bookings.length,
        },
        revenue_by_day: revenueByDay,
        revenue_by_room_type: revenueByRoomType,
        top_services: topServices,
        status_breakdown: statusBreakdown,
        bookings: bookings.map(b => ({
          booking_id: b.booking_id,
          guest_name: `${b.user?.first_name || ''} ${b.user?.last_name || ''}`.trim() || 'N/A',
          room_type: b.room?.room_type?.type_name || 'N/A',
          check_in_date: b.check_in_date,
          check_out_date: b.check_out_date,
          total_price: b.total_price,
          booking_status: b.booking_status,
          room_price: (() => {
            const basePrice = Number(b.room?.room_type?.base_price || 0);
            const checkIn = new Date(b.check_in_date);
            const checkOut = new Date(b.check_out_date);
            const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
            return basePrice * nights;
          })(),
          service_price: (b.booking_services || []).reduce((sum, bs) => {
            return sum + (Number(bs.service?.price || 0) * Number(bs.quantity || 1));
          }, 0),
        })),
      },
    });
  } catch (error) {
    console.error("Error getting revenue report:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi server khi lấy báo cáo",
      error: error.message,
    });
  }
};
