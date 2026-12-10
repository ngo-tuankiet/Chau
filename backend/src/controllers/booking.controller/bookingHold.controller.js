const RoomModel = require ("../../models/room.model");
const RoomHoldModel = require("../../models/roomHold.model");

exports.holdRooms= async  (req, res ) =>{
    try {
        const userId = req.user?.userId || null;
        const {check_in_date,check_out_date,rooms } = req.body;
       
        if (!check_in_date || !check_out_date || !rooms || rooms.length == 0 ) {
      return res.status(400).json({
        statusCode: 400,
        message: "Thiếu du lieu dau vao ",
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
    const nights =  (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
    const getBestRoomId = async (
  room_type_id,
  check_in_date,
  check_out_date,
  user_id,
  exclude_room_ids = []
) => {
  const availableRooms = await RoomModel.findRoomByRoomTypeIdAndIsActiveTrue(
    room_type_id,
    exclude_room_ids
  );

  for (const room of availableRooms) {
    const fallbacks = await RoomModel.findFallbackRooms(
      room_type_id,
      1,
      check_in_date,
      check_out_date,
      user_id,
      exclude_room_ids
    );

    if (fallbacks.length > 0) {
      return fallbacks[0].room_id;
    }
  }

  return null;
};

    const roomIdsToHold = [];
    const roomTypeSummary = [];
    for (const {room_type_id ,quantity } of rooms )
{
      for (let i = 0; i < quantity; i++) {
        let bestRoomId = await getBestRoomId(
          room_type_id,
          startDate,
          endDate,
          userId,
          roomIdsToHold
        );

        if (!bestRoomId) {
          const fallback = await RoomModel.findFallbackRooms(
            room_type_id,
            1,
            startDate,
            endDate,
            userId,
            roomIdsToHold
          );
          if (fallback.length === 0) {
            return res.status(409).json({
              statusCode: 409,
              message: "Không còn phòng khả dụng để giữ",
              data: null,
            });
          }
          bestRoomId = fallback[0].room_id;
        }

        roomIdsToHold.push(bestRoomId);
      }

      roomTypeSummary.push({
        room_type_id,
        quantity,
      });
    }

    const expiredAt = new Date();
    expiredAt.setMinutes(expiredAt.getMinutes() + 15);

    for (const roomId of roomIdsToHold) {
      await RoomHoldModel.create({
        room_id: roomId,
        check_in_date: startDate,
        check_out_date: endDate,
        expired_at: expiredAt,
        hold_by_id: userId,
      });
    }

    return res.status(200).json({
      statusCode: 200,
      message: "Giữ phòng thành công",
      data: {
        check_in_date,
        check_out_date,
        total_nights: nights,
        room_types: roomTypeSummary,
        room_ids: roomIdsToHold,
      },
    });
  } catch (error) {
    console.error("Lỗi giữ phòng: ", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi máy chủ khi giữ phòng",
      error: error.message,
    });
  } 
};