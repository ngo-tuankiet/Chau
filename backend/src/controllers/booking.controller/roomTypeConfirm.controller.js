const OrderModel = require("../../models/order.model");
const BookingModel = require("../../models/booking.model");
const BookingServiceModel = require("../../models/bookingService.model");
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
    expiredAt.setMinutes(expiredAt.getMinutes() + 10);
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
      const {room_type_id, quantity, services = []} = roomRq;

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
        const bestPrice  = basePriceRow[0].base_price;
        let totalPricee = bestPrice * nights;
        const promotions = await PromotionModel.findPromotionRoomTypeId(room_type_id);
        const appliedPromotions = [];
        
        for (const {discount_value,type_name } of promotions ) {
          if (type_name === "Giảm giá phần trăm" ) {
            const discount = Math.ceil((discount_value* totalPricee) / 100);
            totalPricee -= discount;
            appliedPromotions.push({type: type_name, value :`${discount_value}%` });
          }else if (type_name === " Giam gia co dinh ") {
            totalPricee -= discount_value;
            appliedPromotions.push({type: type_name, value :`${discount_value}VNĐ` });
          }
        }
        totalPricee = Math.max(0,totalPricee);
        
        // Tính tổng giá dịch vụ trước khi tạo booking
        let totalServicePrice = 0;
        for (const {service_id, quantity } of services ) {
          const [service] = await ServiceModel.findByIdAndActive(service_id);
          if (service) {
            totalServicePrice += quantity * service.price;
          }
        }
        
        // Tổng tiền = tiền phòng + tiền dịch vụ
        const totalWithServices = totalPricee + totalServicePrice;
        
        const booking = { ... initBooking , room_id: bestRoomId, total_price : totalWithServices};
        const bookingResult = await BookingModel.create(booking);
        bookingIds.push(bookingResult.booking_id);
        
        // Tạo các booking service
        const servicesResults = [];
        for (const {service_id, quantity } of services ) {
          const [service] = await ServiceModel.findByIdAndActive(service_id);
          if (!service) continue;

          const bookingService = {
            booking_id: bookingResult.booking_id,
            service_id: service.service_id,
            quantity,
            price: service.price,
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