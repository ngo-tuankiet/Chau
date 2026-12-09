const { orders_payment_method, orders_payment_status } = require("@prisma/client");
const prisma = require("../config/prisma.config");
const { raw } = require("@prisma/client/runtime/library");


exports.createBooking = async (data) =>  {
const { user_id, room_id, check_in_date, check_out_date, guest_first_name, guest_last_name, guest_email, guest_phone, services = [] } = data;
return prisma.$transaction(async(tx) => {
 const conflictBooking = await tx.bookings.findFirst({
      where: {
        room_id,
        booking_status: { in: ["pending", "confirmed"] },
        AND: [
          { check_in_date: { lt: new Date(check_out_date) } },
          { check_out_date: { gt: new Date(check_in_date) } },
        ],
      },
    });
       if (conflictBooking) throw new Error("ROOM_ALREADY_BOOKED");

  });
};
  





