const prisma = require("../config/prisma.config");
const { users_role } = require("@prisma/client");

exports.findById = userId => {
  return prisma.users.findUnique({
    where: {
      user_id: userId,
    },
  });
};
exports.findOrCreateGuest = async(guestInfo) => {
    const {email, frist_name, last_name,phone_number} = guestInfo;
    if (!email || !frist_name || !last_name||!phone_number ) throw new Error ("Thiếu thông tin người dùng ");

    const existingUser = await prisma.users.findFirst ({
        where : {email: email,
      role: users_role.guest, 
         },
    });
    if (existingUser) return existingUser;
    const newUser = await prisma.users.create({
    data: {
      username: email.split("@")[0] + "-" + Date.now(),
      email,
      password: "", 
      first_name,
      last_name,
      phone_number,
      role: users_role.guest, 
      is_active: true,
    },
  });

  return newUser;
};
exports.findGuestByEmail = async (email) => {
  return prisma.users.findFirst({
    where: {
      email: email,
      role: users_role.guest, 
    },
  });
};

exports.upgradeGuestToUser = async ({ email, password, first_name, last_name, phone_number }) => {
  const guest = await prisma.users.findFirst({
    where: { email : email ,
      role: users_role.guest, 
      },
  });

  if (!guest) return null;

  const bookingCount = await prisma.bookings.count({
    where: { user_id: guest.user_id },
  });

  if (bookingCount === 0) return "require_otp";

  return prisma.users.update({
    where: { user_id: guest.user_id },
    data: {
      password,
      first_name,
      last_name,
      phone_number,
      role: users_role.user, 
      is_active: true,
    },
  });
};