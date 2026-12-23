const RoomServiceModel = require("../../models/roomService.model");
const prisma = require("../../config/prisma.config");

exports.getAllServices = async (req, res) => {
  try {
    const { service_type, is_active } = req.query;

    let where = {};
    
    if (service_type) {
      where.service_type = service_type;
    }
    
    if (is_active !== undefined) {
      where.is_active = is_active === 'true';
    }

    const services = await prisma.services.findMany({
      where,
      orderBy: {
        service_id: 'desc',
      },
    });

    return res.status(200).json({
      statusCode: 200,
      message: "Lấy danh sách dịch vụ thành công",
      data: services,
    });
  } catch (error) {
    console.error("Lỗi khi lấy services:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null,
    });
  }
};

exports.createService = async (req, res) => {
  try {
    const { service_name, description, price, service_type, is_active } = req.body;

    if (!service_name || !price || !service_type) {
      return res.status(400).json({
        statusCode: 400,
        message: "Thiếu thông tin bắt buộc",
        data: null,
      });
    }

    const service = await prisma.services.create({
      data: {
        service_name,
        description,
        price: parseFloat(price),
        service_type,
        is_active: is_active !== undefined ? is_active : true,
      },
    });

    return res.status(201).json({
      statusCode: 201,
      message: "Tạo dịch vụ thành công",
      data: service,
    });
  } catch (error) {
    console.error("Lỗi khi tạo service:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null,
    });
  }
};

exports.updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_name, description, price, service_type, is_active } = req.body;

    const service = await prisma.services.update({
      where: {
        service_id: parseInt(id),
      },
      data: {
        service_name,
        description,
        price: parseFloat(price),
        service_type,
        is_active,
      },
    });

    return res.status(200).json({
      statusCode: 200,
      message: "Cập nhật dịch vụ thành công",
      data: service,
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật service:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null,
    });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const serviceId = parseInt(req.params.id);
    const usedInBooking = await prisma.booking_services.findFirst({
      where: { service_id: serviceId },
    });
    if (usedInBooking) {
      return res.status(400).json({
        statusCode: 400,
        message: "Không thể xóa dịch vụ đang được sử dụng trong đơn đặt phòng",
        data: null,
      });
    }

    await prisma.$transaction([
      prisma.room_services.deleteMany({ where: { service_id: serviceId } }),
      prisma.services.delete({ where: { service_id: serviceId } }),
    ]);

    return res.status(200).json({
      statusCode: 200,
      message: "Xóa dịch vụ thành công",
      data: null,
    });
  } catch (error) {
    console.error("Lỗi khi xóa service:", error);
    return res.status(500).json({
      statusCode: 500,
      message: error.message || "Lỗi hệ thống",
      data: null,
    });
  }
};

exports.toggleServiceStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await prisma.services.findUnique({
      where: { service_id: parseInt(id) },
    });

    if (!service) {
      return res.status(404).json({
        statusCode: 404,
        message: "Không tìm thấy dịch vụ",
        data: null,
      });
    }

    const updated = await prisma.services.update({
      where: { service_id: parseInt(id) },
      data: { is_active: !service.is_active },
    });

    return res.status(200).json({
      statusCode: 200,
      message: "Cập nhật trạng thái thành công",
      data: updated,
    });
  } catch (error) {
    console.error("Lỗi khi toggle status:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi hệ thống",
      data: null,
    });
  }
};
