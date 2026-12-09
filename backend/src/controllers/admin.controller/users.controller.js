const UserModel = require("../../models/admin.model/users.model");
const prisma = require("../../config/prisma.config");
const bcrypt = require("bcrypt");
exports.getAllUser = async (req,res) => {
    const {page = 1, limit = 10, search = ""} = req.query;
    const skip = (page -1 ) * limit;
    try {
        const {users,total} = await UserModel.findAll(skip,limit,search);
        res.status(200).json ({
            statusCode: 200,
            message: "Lấy danh sách người dùng thành công",
            data: {total,users},
        });
    }catch (error) {
    res.status(500).json({ statusCode: 500, message: error.message });
    }
};
exports.createUser = async(req, res) => {
   try{
const { email, first_name, last_name, phone_number, role, address, date_of_birth,password } = req.body;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 
    if (!email || !emailRegex.test(email) ) {
        return res.status(400).json({
        statusCode: 400,
        message: "Thiếu gmail hoặc nhập không đúng định dạng",
        data: null,
      });
    }
    if (!first_name || !last_name ) {
        return res.status(400).json({
        statusCode: 400,
        message: "Thiếu họ và tên người dùng",
        data: null,
      });
    }
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({
          statusCode: 400,
          message: "Mật khẩu phải có ít nhất 6 ký tự",
        });
    }}

    const phoneRengex = /^[0-9]{9,12}$/;
    if (!phone_number || !phoneRengex.test(phone_number)) {
        return res.status(400).json({
        statusCode: 400,
        message: "Số điện thoại không hợp lệ ",
        data: null,
      });
    }
    const emailExit = await prisma.users.findUnique({
  where: { email: email }
});

    if (emailExit) {
        return res.status(400).json({
        statusCode: 400,
        message: "Email đã tồn tại",
        });
    }
    const phoneExit = await prisma.users.findFirst({
        where :{ phone_number}
    });
    if (phoneExit) {
        return res.status(400).json({
        statusCode: 400,
        message: "Số điện thoại đã tồn tại",
        });
    }
    const allowedRoles = ["user", "admin"];
if (role && !allowedRoles.includes(role)) {
  return res.status(400).json({
    statusCode: 400,
    message: "Vai trò không hợp lệ. Chỉ cho phép 'user' hoặc 'admin'.",
  });
}
const hashedPass = await bcrypt.hash(password, 10);

const user = await UserModel.create({
  email,
 password : hashedPass,
  first_name,
  last_name,
  phone_number,
  role: role || "user", 
  address,
date_of_birth: new Date (date_of_birth),
    is_active: true,

});    res.status(200).json ({
            statusCode: 200,
            message: "Tạo thông tin người dùng thành công ",
            data: {user},
        });
}catch (error){
    res.status(500).json ({
            statusCode: 500,
            message: error.message,
        });
}
};
exports.updateUser = async(req, res) => {
try {
const user_id = parseInt(req.params.id);
    if (!user_id) {
      return res.status(400).json({
        statusCode: 400,
        message: "Thiếu user_id trong URL",
      });
    }
    const {
        email,
      password,
      first_name,
      last_name,
      phone_number,
      role,
      address,
      date_of_birth,
      is_active
    } = req.body;
    const user = await prisma.users.findUnique({where: {user_id: user_id}});
    if (!user ) {
         return res.status(404).json({
        statusCode: 404,
        message: "Không tìm thấy người dùng",
      });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        statusCode: 400,
        message: "Email không đúng định dạng",
      });
    }

    if (phone_number && !/^[0-9]{9,12}$/.test(phone_number)) {
      return res.status(400).json({
        statusCode: 400,
        message: "Số điện thoại không hợp lệ",
      });
    }
    if (email) {
    const emailExit = await prisma.users.findUnique({
  where: { email: email }
});

    if (emailExit && emailExit.user_id !== user_id) {
        return res.status(400).json({
        statusCode: 400,
        message: "Email đã tồn tại",
        });
    }
}   
if (phone_number) {
    const phoneExit = await prisma.users.findFirst({
        where :{ phone_number}
    });
    if (phoneExit && phoneExit.user_id !== user_id) {
        return res.status(400).json({
        statusCode: 400,
        message: "Số điện thoại đã tồn tại",
        });
    }
}
    const updateData = {
        email,
      first_name,
      last_name,
      phone_number,
      role,
      address,
      is_active,
    }
    if (date_of_birth) {
      updateData.date_of_birth = new Date(date_of_birth);
    }
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({
          statusCode: 400,
          message: "Mật khẩu phải có ít nhất 6 ký tự",
        });
      }
      updateData.password = await bcrypt.hash(password, 10);
    }
    const updatedUser = await UserModel.update(user_id, updateData);
res.status(200).json({
      statusCode: 200,
      message: "Cập nhật người dùng thành công",
      data: { user: updatedUser },
    });
  } catch (error) {
    res.status(500).json({
      statusCode: 500,
      message: error.message,
    });
  }

};

exports.getUserById = async (req, res ) => {
  try {
    const user_id = parseInt (req.params.id);
    const user = await UserModel.findById (user_id);
    if (!user) {
      return res.status(404).json({
        statusCode: 404,
        message: "Không tìm thấy người dùng",
      });
    }
    res.status(200).json ({
      statusCode: 200,
      message: "Lấy thông tin người dùng thành công ",
      data: {user},
    });
  } catch (error ) {
    res.status(500).json({
      statusCode: 500,
      message: error.message,
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user_id = parseInt (req.params.id);
    const user = await UserModel.findById (user_id);
    if (!user) {
      return res.status(404).json ({
        statusCode: 404,
        message: "Không tìm thấy người dùng",
      });
    }
    const hasActive = await UserModel.hasActiveBooking(user_id);
    if (hasActive) {
      return res.status(400).json({
        statusCode: 400,
        message: "Không thể xoá người dùng đang có đơn đặt phòng chưa hoàn tất",
      });
    }
    await UserModel.delete(user_id);
    res.status(200).json({
      statusCode: 200,
      message: "Xoá người dùng thành công",
    });

  } catch (error ) {
    res.status(500).json({
      statusCode: 500,
      message: error.message,
    });
  }
}
