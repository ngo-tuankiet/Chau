const OrderModel = require("../../models/order.model");
const BookingModel = require("../../models/booking.model");
const BookingServiceModel = require("../../models/bookingService.model");
const RoomTypeModel = require("../../models/roomType.model");
const RoomModel = require("../../models/room.model");
const RoomHoldModel = require("../../models/roomHold.model");
const ServiceModel = require("../../models/roomService.model");
const PromotionModel = require("../../models/promotion.model");
const UserModel = require("../../models/user.model");
const payOS= require ("../../config/payos.config");

exports.confirm = async (req , res ) =>  {
    try {
        const userId = req.user?.userId;
    const user = await UserModel.findById(userId);
    const {
      check_in_date,
      check_out_date,
      guest_first_name,
      guest_last_name,
      guest_email,
      guest_phone,
      payment_method,
      payment_percentage = 100, // Mặc định 100%, có thể là 30%
      cancel_url,
      return_url,
      rooms,
    } = req.body;

     
       
      if (!check_in_date || !check_out_date || !rooms || rooms.length == 0 ) {
      return res.status(400).json({
        statusCode: 400,
        message: "Thiếu thông tin đặt phòng  ",
        data: null,
      });
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(check_in_date) || !dateRegex.test(check_out_date)) {
      return res.status(400).json({
        statusCode: 400,
        message: "Định dạng ngày không hợp lệ, yêu cầu dạng YYYY-MM-DD",
        data: null,
      });
    }
    const startDate = new Date (check_in_date);
    const endDate = new Date (check_out_date);
    if (startDate > endDate ) {
        return res.status(400).json ({
            statusCode:400,
            message: "Ngày bắt đầu phải lớn hơn ngày kết thúc ",
            data: null,
        });
    }
    if (!["cash","bank_transfer"].includes(payment_method)){
         return res.status(400).json ({
            statusCode:400,
            message: "Phương thức thanh toán không hợp lệ ",
            data: null,
        });
    }
    const expiredAt = new Date();
    expiredAt.setMinutes(expiredAt.getMinutes() + 15);
    let order = await OrderModel.create({
        order_code:Number (String (Date.now()).slice(-6)),
        user_id: userId,
        payment_method,
        expired_at: expiredAt,
    });
    const initBooking = {
      user_id: userId,
      check_in_date : startDate,
      check_out_date: endDate,
      booking_status: "pending",
      guest_first_name: guest_first_name || user?.first_name,
      guest_last_name: guest_last_name || user?.last_name,
      guest_email: guest_email || user?.email,
      guest_phone: guest_phone || user?.phone_number,
      order_id : order.order_id,
    };
    const bookingIds = [];
    const bookingResults = [];
    const bookingServiceIds = [];
    let amount = 0;
    let roomHolds = [];
let roomIds = [];
    for (const roomRq of rooms ) {
      const {room_type_id, quantity, services = [], applied_promotion_ids = []} = roomRq;
      const roomType = await RoomTypeModel.findById(room_type_id);
      const { vacancyRate } = await RoomModel.countAvailabilityByRoomType(
        room_type_id,
        startDate,
        endDate,
        userId
      );
      const includedServiceIds = await ServiceModel.findIncludedServiceIds(room_type_id);

      for (let i = 0; i < quantity; i++) {
        let bestRoomId = await getBestRoomId(room_type_id, startDate , endDate,userId, roomIds);
        if (!bestRoomId) {
          const fallback = await RoomModel.findFallbackRooms(
            room_type_id,
            1,
            startDate,
            endDate,
            userId,
            roomIds,
          );
        if (fallback.length == 0) {
          if (bookingIds.length) await BookingModel.deleteByIdIn(bookingIds);
          if (bookingServiceIds.length ) await BookingServiceModel.deleteByIdIn(bookingServiceIds);
          await OrderModel.deleteById(order.order_id);
          return res.status(409).json({
              statusCode: 409,
              message: "Không còn phòng khả dụng để đặt",
              data: null,
            });
        }
          bestRoomId = fallback[0].room_id;

        }
        roomIds.push(bestRoomId);
        const nights = Math.ceil((endDate - startDate) / ( 1000* 60*60*24));
        const basePriceRow = await RoomModel.findRoomBasePrice(bestRoomId);
        const bestPrice = Number(basePriceRow[0].base_price);
        const floorPrice = Number(roomType?.floor_price || 0);
        const autoDiscountEnabled = roomType?.auto_discount_enabled !== false;
        const vacancyThreshold = Number(roomType?.vacancy_threshold ?? 70);
        const autoDiscountPercent = Number(roomType?.auto_discount_percent ?? 10);
        const shouldDiscount = autoDiscountEnabled && vacancyRate * 100 > vacancyThreshold;
        const discountedNightly = shouldDiscount
          ? Math.floor(bestPrice * (1 - autoDiscountPercent / 100))
          : bestPrice;
        const effectiveNightly = Math.max(floorPrice, discountedNightly);
        const roomCost = effectiveNightly * nights;

        let totalServicePrice = 0;
        const validServices = [];
        for (const {service_id, quantity: svcQty } of services ) {
          const [service] = await ServiceModel.findByIdAndActive(service_id);
          if (service) {
            const isIncluded = includedServiceIds.has(service.service_id);
            const unitPrice = isIncluded ? 0 : Number(service.price);
            totalServicePrice += svcQty * unitPrice;
            validServices.push({ service, quantity: svcQty, unitPrice });
          }
        }

        const totalBeforeDiscount = roomCost + totalServicePrice;
        const promotions = await PromotionModel.findPromotionRoomTypeId(room_type_id);
        const promoMap = new Map();
        for (const p of promotions) {
          promoMap.set(p.promotion_id, p);
        }
        for (const promo_id of applied_promotion_ids) {
          if (!promoMap.has(promo_id)) {
            const p = await PromotionModel.findById(promo_id);
            if (p && p.is_active) promoMap.set(p.promotion_id, p);
          }
        }

        let bestPromo = null;
        let bestDiscount = 0;
        for (const promo of promoMap.values()) {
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

        const appliedPromotions = bestPromo
          ? [{
              promotion_id: bestPromo.promotion_id,
              type: bestPromo.promotion_type || bestPromo.type_name,
              value: `${bestPromo.discount_value}`,
              discount_amount: bestDiscount,
            }]
          : [];

        const floorTotal = floorPrice * nights;
        const totalWithServices = Math.max(
          floorTotal,
          Math.floor(totalBeforeDiscount - bestDiscount)
        );
        
        const booking = { ... initBooking , room_id: bestRoomId, total_price : totalWithServices};
        const bookingResult = await BookingModel.create(booking);
        bookingIds.push(bookingResult.booking_id);
        
        const servicesResults = [];
        for (const { service, quantity: svcQty, unitPrice } of validServices ) {
          const bookingService = {
            booking_id: bookingResult.booking_id,
            service_id: service.service_id,
            quantity: svcQty,
            price: unitPrice,
          }
          const bsResult = await BookingServiceModel.create(bookingService);
          bookingServiceIds.push(bsResult.booking_service_id);
          servicesResults.push({
            service_id: service.service_id,
            service_name: service.service_name,
            quantity: bsResult.quantity,
            price: bsResult.price,
          });
        }
      amount += totalWithServices;
      bookingResult.services = servicesResults;
        bookingResult.applied_promotions = appliedPromotions;
        bookingResult.total_service_price = totalServicePrice;

      bookingResults.push(bookingResult);
    }
    }
    order.amount = amount;
    await OrderModel.update(order);
    const responseData = {
      booking_id: bookingResults[0]?.booking_id,
      order_code: order.order_code,
      total_amount: order.amount,
      total_room_count: bookingResults.length,
      bookings: bookingResults.map(b => ({
        booking_id: b.booking_id,
        room_id: b.room_id,
        total_price: b.total_price,
        total_service_price: b.total_service_price,
        applied_promotions: b.applied_promotions,
        services: b.services,
      })),
    };

    if (payment_method === "cash") {
      return res.status(200).json({
        statusCode: 200,
        message: "Đặt phòng thành công",
        data: responseData,
      });
    } else {
      try {
        // Tính số tiền cần thanh toán dựa vào payment_percentage
        const paymentAmount = Math.round(parseFloat(order.amount) * (payment_percentage / 100));
        
        console.log('Payment info:', {
          order_code: order.order_code,
          total_amount: order.amount,
          payment_percentage,
          paymentAmount,
          cancel_url,
          return_url,
        });

        // Validate URLs
        if (!cancel_url || !return_url) {
          return res.status(400).json({
            statusCode: 400,
            message: "Thiếu cancel_url hoặc return_url",
            data: null,
          });
        }
        
        const payOsBody = {
          orderCode: order.order_code,
          amount: paymentAmount,
          description: `DH${order.order_code}`,
          cancelUrl: cancel_url,
          returnUrl: return_url,
        };

        console.log('PayOS request body:', payOsBody);
        
        const paymentLinkRes = await payOS.createPaymentLink(payOsBody);

        console.log('PayOS response:', paymentLinkRes);

        await RoomHoldModel.updateExpiredAt({
          roomIds,
          checkInDate: startDate,
          checkOutDate: endDate,
          userId,
          expiredAt,
        });

        return res.status(200).json({
          statusCode: 200,
          message: "Tạo thanh toán thành công",
          data: {
            ...responseData,
            payment_url: paymentLinkRes.checkoutUrl,
            payment: paymentLinkRes,
          },
        });
      } catch (error) {
        console.error("Lỗi tạo link thanh toán:", error);
        console.error("Error details:", error.message);
        console.error("Error stack:", error.stack);
        
        return res.status(500).json({
          statusCode: 500,
          message: "Lỗi tạo link thanh toán",
          error: error.message,
          data: null,
        });
      }
    }
  } catch (error) {
    console.error("Lỗi confirm đặt phòng: ", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi máy chủ",
      data: null,
    });
  }
};


async function getBestRoomId(roomTypeId, startDate, endDate, userId, excludeRoomIds = []) {
  const roomActives  = await RoomModel.findRoomByRoomTypeIdAndIsActiveTrue(roomTypeId, excludeRoomIds);
  let bestScore = 0 ; 
  let bestRoomId = null ;
  for ( const room of roomActives ) { 
    const roomHolds=   await RoomHoldModel.findHold(room.room_id , startDate, endDate,userId);
    if (roomHolds.length > 0 ) continue;

    const checkDateBookings = await BookingModel.findCheckDateByRoomId(room.room_id);
    let isConflict  = false ; 
    let score = 0 ; 
    let bestGapStart = Infinity;
    let bestGapEnd = Infinity;

    for (const booking of checkDateBookings ) { 
      const bIn = new Date (booking.check_in_date);
      const bOut = new Date(booking.check_out_date);
      if (startDate < bOut && endDate > bIn ) {
        isConflict = true ;
        break;

      }
    const gapStart = Math.abs(startDate - bOut);
    const gapEnd = Math.abs(bIn - endDate);

    if (gapStart <= bestGapStart) {
      bestGapStart = gapStart ;
      score += 10;
    } 
    if (gapEnd <= bestGapEnd){
      bestGapEnd = gapEnd ;
      score += 10;
    }
    }
    if (!isConflict && score > bestScore) {
      bestScore = score ;
      bestRoomId = room.room_id;
    }
  }
  return bestRoomId;
}