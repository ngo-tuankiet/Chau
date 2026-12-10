const signatureUtils  = require ("../../utils/signature.util");
const OrderModel  = require("../../models/order.model");
const payOS = require("../../config/payos.config");
const prisma = require("../../config/prisma.config");

exports.payOSWebhook = async (req, res ) => {
try {
    const {data,signature} = req.body;
const { orderCode, code } = data; 
    if (!signatureUtils.isValidData(data,signature)) {
        throw new Error("Chữ ký không hợp lệ ");
    }if (code !== "00") {
        throw new Error("Giao dịch không thành công");
    }
    if(signature !== "878a47327b36b0b8fb84dcf1ed6639921428041695cf48a155b5fb660bf920ae") 
    {
        const order = await OrderModel.updateByCode(orderCode, {
        status: "confirmed",
        payment_status: "paid",
      });
        await prisma.bookings.updateMany({
          where: { order_id: order.order_id },
          data: { booking_status: "confirmed" },
        });
        const orderBookings = await prisma.bookings.findMany({
          where: { order_id: order.order_id },
          select: { room_id: true, check_in_date: true, check_out_date: true, user_id: true },
        });
        for (const b of orderBookings) {
          await prisma.room_hold.deleteMany({
            where: {
              room_id: b.room_id,
              check_in_date: b.check_in_date,
              check_out_date: b.check_out_date,
            },
          });
        }
    }
    return res.status(200).json({success:true,});
}catch (error) {
    console.error("Lỗi payOS Webhook", error);
    return res.status(200).json({
      success: true,
    });
  }

};

exports.confirmWebhook= async(req,res) => {
    try{
        const {webhook_url} = req.body;
        await payOS.confirmWebhook(webhook_url);
        return res.status(200).json({
            statusCode: 200,
            message: "Xác nhận webhook thành công",
        });
    }catch(error) {
        console.error("Lỗi xác nhận webhook ", error);
        return res.status(500).json({
      statusCode: 500,
      message: "Lỗi xác nhận webhook",error,
    });
  }       
    };

