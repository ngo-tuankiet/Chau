const RoomTypeModel = require("../../models/roomType.model");
const PromotionModel = require("../../models/promotion.model");
const RoomServiceModel = require("../../models/roomService.model");

exports.previewRoomType = async (req, res) => {
  try {
    const { check_in_date, check_out_date, check_in, check_out, user_id, rooms: rawRooms } = req.body;
    
    // Support cả 2 format: check_in_date hoặc check_in
    const checkInDate = check_in_date || check_in;
    const checkOutDate = check_out_date || check_out;

    if (!checkInDate || !checkOutDate || !Array.isArray(rawRooms)) {
      return res.status(400).json({
        statusCode: 400,
        message: "Thiếu ngày nhận/trả hoặc danh sách phòng",
        data: null,
      });
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(checkInDate) || !dateRegex.test(checkOutDate)) {
      return res.status(400).json({
        statusCode: 400,
        message: "Định dạng ngày không hợp lệ, yêu cầu dạng YYYY-MM-DD",
        data: null,
      });
    }

    const startDate = new Date(checkInDate);
    const endDate = new Date(checkOutDate);
    if (startDate > endDate) {
      return res.status(400).json({
        statusCode: 400,
        message: "Ngày nhận phòng phải trước ngày trả phòng",
        data: null,
      });
    }

    const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const responseRooms = [];

    // Lấy tất cả dịch vụ khách sạn (additional services) - chung cho tất cả room types
    const hotelServices = await RoomServiceModel.findAllAdditional();
    const hotel_services = hotelServices.map(s => ({
      service_id: s.service_id,
      service_name: s.service_name,
      description: s.description,
      price: s.price,
      service_type: s.service_type,
      is_active: s.is_active,
    }));

    for (const room of rawRooms) {
      const {
        room_type_id,
        quantity,
        services = [],
        applied_promotion_ids = []
      } = room;

      const roomType = await RoomTypeModel.findById(room_type_id);
      if (!roomType) continue;

      const base_price = roomType.base_price;
      const totalRoomPrice = base_price * quantity * nights;

      // Tính dịch vụ đã chọn
      let serviceDetails = [];
      let serviceTotal = 0;
      for (const s of services) {
        const { service_id, quantity: qty } = s;
        const [service] = await RoomServiceModel.findByIdAndActive(service_id);
        if (service) {
          const total = service.price * qty;
          serviceDetails.push({
            service_id: service.service_id,
            service_name: service.service_name,
            price: service.price,
            quantity: qty,
            total,
          });
          serviceTotal += total;
        }
      }

      // Lấy dịch vụ có thể chọn
      const rawAvailableServices = await RoomServiceModel.findAdditionalByRoomTypeId(room_type_id);
      const available_services = rawAvailableServices.map(i => ({
        service_id: i.service.service_id,
        service_name: i.service.service_name,
        price: i.service.price,
        service_type: i.service.service_type,
        is_active: i.service.is_active,
      }));

      // Tính khuyến mãi đã chọn
      const applied_promotions = [];
      let discountTotal = 0;

      for (const promo_id of applied_promotion_ids) {
        const promo = await PromotionModel.findById(promo_id);
        if (!promo) continue;

        applied_promotions.push({
          promotion_id: promo.promotion_id,
          type: promo.type,
          type_name: promo.type_name,
          value: promo.discount_value
        });

        if (promo.type_name === "Giảm theo %" || promo.type_name.includes("%")) {
          discountTotal += ((totalRoomPrice + serviceTotal - discountTotal) * promo.discount_value) / 100;
        } else if (promo.type_name === "Giảm cố định") {
          discountTotal += promo.discount_value;
        }
      }

      const available_promotions = await PromotionModel.findAvailablePromotions(room_type_id, user_id);

      const totalBeforeDiscount = totalRoomPrice + serviceTotal;
      const totalAfterDiscount = Math.max(0, Math.floor(totalBeforeDiscount - discountTotal));
      
      responseRooms.push({
        room_type_id,
        type_name: roomType.type_name,
        description: roomType.description,
        base_price,
        images: roomType.room_type_images || [],
        quantity,
        nights,
        total_room_price: totalRoomPrice,
        services: serviceDetails,
        available_services,
        service_price: serviceTotal,
        applied_promotions,
        available_promotions,
        total_price_after_discount: totalAfterDiscount
      });
    }
    let grand_total = 0;
      for (const room of responseRooms) {
       grand_total += room.total_price_after_discount;
        } 

    return res.status(200).json({
      statusCode: 200,
      message: "Xem trước giá phòng thành công",
      data: {
        is_logged_in: !!user_id,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        nights,
        rooms: responseRooms,
        hotel_services,
        total_amount: grand_total
      }
    });
  } catch (error) {
    console.error("Lỗi preview:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null
    });
  }
};
