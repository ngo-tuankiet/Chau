const RoomTypeModel = require("../../models/roomType.model");
const RoomModel = require("../../models/room.model");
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

      const base_price = Number(roomType.base_price);
      const floor_price = Number(roomType.floor_price || 0);
      const autoDiscountEnabled = roomType.auto_discount_enabled !== false;
      const vacancyThreshold = Number(roomType.vacancy_threshold ?? 70);
      const autoDiscountPercent = Number(roomType.auto_discount_percent ?? 10);
      const { vacancyRate } = await RoomModel.countAvailabilityByRoomType(
        room_type_id,
        startDate,
        endDate,
        user_id
      );
      const shouldDiscount = autoDiscountEnabled && vacancyRate * 100 > vacancyThreshold;
      const discountedNightly = shouldDiscount
        ? Math.floor(base_price * (1 - autoDiscountPercent / 100))
        : base_price;
      const effective_price = Math.max(floor_price, discountedNightly);
      const totalRoomPrice = effective_price * quantity * nights;

      const includedServiceIds = await RoomServiceModel.findIncludedServiceIds(room_type_id);
      let serviceDetails = [];
      let serviceTotal = 0;
      for (const s of services) {
        const { service_id, quantity: qty } = s;
        const [service] = await RoomServiceModel.findByIdAndActive(service_id);
        if (service) {
          const isIncluded = includedServiceIds.has(service.service_id);
          const unitPrice = isIncluded ? 0 : Number(service.price);
          const total = unitPrice * qty;
          serviceDetails.push({
            service_id: service.service_id,
            service_name: service.service_name,
            price: unitPrice,
            is_included: isIncluded,
            quantity: qty,
            total,
          });
          serviceTotal += total;
        }
      }

      const rawAvailableServices = await RoomServiceModel.findAdditionalByRoomTypeId(room_type_id);
      const available_services = rawAvailableServices.map(i => ({
        service_id: i.service.service_id,
        service_name: i.service.service_name,
        price: i.is_included ? 0 : i.service.price,
        is_included: Boolean(i.is_included),
        service_type: i.service.service_type,
        is_active: i.service.is_active,
      }));

      const available_promotions = await PromotionModel.findAvailablePromotions(room_type_id, user_id);
      const candidateMap = new Map();
      for (const p of available_promotions) {
        candidateMap.set(p.promotion_id, p);
      }
      for (const promo_id of applied_promotion_ids) {
        if (!candidateMap.has(promo_id)) {
          const promo = await PromotionModel.findById(promo_id);
          if (promo && promo.is_active) {
            candidateMap.set(promo.promotion_id, promo);
          }
        }
      }

      const totalBeforeDiscount = totalRoomPrice + serviceTotal;
      let bestPromo = null;
      let bestDiscount = 0;
      for (const promo of candidateMap.values()) {
        const promoType = (promo.promotion_type || promo.type_name || "").toLowerCase();
        const val = Number(promo.discount_value || 0);
        let discount = 0;
        if (promoType === "percentage" || promoType.includes("%") || promoType.includes("phần trăm")) {
          discount = Math.floor((totalBeforeDiscount * val) / 100);
        } else if (promoType === "fixed_amount" || promoType.includes("cố định")) {
          discount = val;
        }
        if (discount > bestDiscount) {
          bestDiscount = discount;
          bestPromo = promo;
        }
      }

      const applied_promotions = bestPromo
        ? [
            {
              promotion_id: bestPromo.promotion_id,
              type: bestPromo.promotion_type || bestPromo.type,
              type_name: bestPromo.promotion_name || bestPromo.type_name,
              value: Number(bestPromo.discount_value),
              discount_amount: bestDiscount,
            },
          ]
        : [];

      const floorTotal = floor_price * quantity * nights;
      const totalAfterDiscount = Math.max(
        floorTotal,
        Math.floor(totalBeforeDiscount - bestDiscount)
      );
      
      responseRooms.push({
        room_type_id,
        type_name: roomType.type_name,
        description: roomType.description,
        base_price,
        effective_price,
        floor_price,
        vacancy_rate: Number(vacancyRate.toFixed(2)),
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
