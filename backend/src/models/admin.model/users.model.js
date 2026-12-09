const prisma = require("../../config/prisma.config")
exports.findAll = async (skip = 0, limit = 10, search = "") => {
  const where = {
  OR: [
    { email: { contains: search} },
    { first_name: { contains: search } },
    { last_name: { contains: search} },
  ],
};

  const [users, total] = await Promise.all([
    prisma.users.findMany({
      where,
      skip: Number(skip),
      take: Number(limit),
      orderBy: { user_id: "desc" },
      select: {
        user_id: true,
        username: true,
        email: true,
        first_name: true,
        last_name: true,
        phone_number: true,
        address: true,
        date_of_birth: true,
        is_active: true,
        role: true,
        created_at: true,
        updated_at: true
      }
    }),
    prisma.users.count({ where }),
  ]);

  return { users, total };
};

exports.create = async (data) => {
    const baseUsername = data.email.split("@")[0];
    let username = baseUsername;
    let counter =1 ;

    while (await prisma.users.findUnique({where: {username}})) {
        username = `${baseUsername}${counter}`;
        counter ++ ;
    }
    return prisma.users.create({
        data :{
            ...data,
            username,
            is_active: true,
        },
        select:{
            user_id: true,
      username: true,
      email: true,
      first_name: true,
      last_name: true,
      phone_number: true,
    date_of_birth: new Date("1998-01-01"), 
      role: true,
      is_active: true,
      created_at: true,
      updated_at: true,
        },
    });
};
exports.update = async(user_id,data) => {
 return prisma.users.update({
    where: {user_id},
    data,
        
        select:{
            user_id: true,
      username: true,
      email: true,
      first_name: true,
      last_name: true,
      phone_number: true,
    date_of_birth: true ,
      role: true,
      is_active: true,
      created_at: true,
      updated_at: true,
        },
    });
};
exports.hasActiveBooking = async (user_id) => {
const activeOrders = await prisma.orders.findFirst ({
    where: {
      bookings_group : { 
        user_id,
      },
      payment_status: {
        notIn: ["paid", "cancelled"],
      },
    },
});
return !!activeOrders;
};

exports.findById = async (user_id) => {
  return prisma.users.findUnique({
    where: { user_id },
    select: {
      user_id: true,
      username: true,
      email: true,
      first_name: true,
      last_name: true,
      phone_number: true,
      address: true,
      date_of_birth: true,
      is_active: true,
      role: true,
      created_at: true,
      updated_at: true
    },
  });
};
exports.delete = async (user_id) => {
  return prisma.users.delete({
    where:{user_id},
  });
};