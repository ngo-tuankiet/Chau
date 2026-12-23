const prisma = require("../../config/prisma.config");
const RoomTypeModel =require ("../../models/admin.model/room_types.models");
exports.getAllRoomTypes = async (req , res ) => {
    try{
        const {skip = 0 , limit = 10, search = ""} = req.query;
        const{ room_types, total } = await RoomTypeModel.findAllRoomType(skip,limit,search);
        return res.status(200).json({
            statusCode: 200,
            message: "Lấy danh sách loại phòng thành công ",
            data :{
                total, room_types
            }
        });

    }catch(error) {
        return res.status(500).json({
      statusCode: 500,
      message: error.message || "Lỗi server"
    });
    }
};
exports.createRoomType = async (req , res ) => {
    try {
        const { 
    type_name,
    description,
    base_price,
    floor_price,
    auto_discount_enabled,
    vacancy_threshold,
    auto_discount_percent,
    max_occupancy,
    max_adult,
    max_children,
    services,
} = req.body;
    const files = req.files || [];
     if (!type_name || typeof type_name !== "string") {
        return res.status(400).json({
      statusCode: 400,
      message: "Tên loại phòng không hợp lệ",
    });
     }

    const existed = await prisma.room_types.findFirst({
        where: {type_name},
    });
    if (existed) {
        return res.status(400).json({
      statusCode: 400,
      message: "Loại phòng không hợp lệ",
    });
    }
    if (!base_price || isNaN(base_price) || base_price <= 0 ) {
        return res.status(400).json({
      statusCode: 400,
      message: "Gía phòng không hợp lệ  không hợp lệ",
    });
    }
    const maxO = parseInt ( max_occupancy);
    const maxA = parseInt (max_adult || 0 );
    const maxC = parseInt (max_children|| 0);
     if (isNaN(maxO) || maxO <= 0 ) {
        return res.status(400).json({
      statusCode: 400,
      message: "Số người trong phòng  không hợp lệ",
    });
     }
     if ((maxA + maxC) < maxO  ) {
        return res.status(400).json({
      statusCode: 400,
      message: "Tồng số nguời hơn sức chứa",
    });
     }
    
    const images = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      images.push({
        image_url: `/api/uploads/room-types/${f.filename}`,
        image_name: f.originalname,
        image_size: f.size,
        is_primary: i === 0,
        display_order: i,
      });
    }
    
    let parsedServices = [];
    if (services) {
      if (typeof services === "string") {
        try {
          parsedServices = JSON.parse(services);

        } catch (error ) {
          return res.status(400).json({
            statusCode: 400,
            message: "Trường services phải là JSON hợp lệ, ví dụ: [1,2,3]",
          });
        }
      }else if (Array.isArray(services)) {
        parsedServices  = services;
      }else {
        return res.status(400).json({
          statusCode: 400,
          message: "Trường services phải là mảng ID",
        });
      }
    }
   let ids  = parsedServices.map((id) => Number(id));
    ids = ids.filter((n) => !isNaN(n) && n > 0);
    const serviceIds = [];
    ids.forEach((id) => {
      if (!serviceIds.includes(id)) {
        serviceIds.push(id);
      }
    });

    if (serviceIds.length > 0 ) {
      const existing = await prisma.services.findMany({
        where : {service_id: {in:serviceIds}},
        select: {service_id: true },
      });
    
    if (existing.length !== serviceIds.length) {
        return res.status(400).json({
          statusCode: 400,
          message: "Một hoặc nhiều dịch vụ không tồn tại",
        });
      }
    }

    const newRoomType = await RoomTypeModel.create({
      type_name,
      description,
      base_price: Number(base_price),
      floor_price,
      auto_discount_enabled: auto_discount_enabled === "false" ? false : Boolean(auto_discount_enabled ?? true),
      vacancy_threshold,
      auto_discount_percent,
      max_occupancy: maxO,
      max_adult: maxA,
      max_children: maxC,
      images,
      serviceIds,
    });

return res.status(201).json({
      statusCode: 201,
      message: "Tạo loại phòng thành công",
      data: newRoomType,
    });

    } catch (error){
console.error("Lỗi createRoomType:", error);
    return res.status(500).json({
      statusCode: 500,
      message: error.message || "Lỗi server",
    });
  }
};
exports.getAllRoomTypeById =  async (req , res ) => {
  try {
    const id = Number (req.params.id);
    if (!Number.isInteger(id) || id < 0 ) {
      return res.status(400).json({ statusCode: 400, message: "ID không hợp lệ" });
    }
    const roomtypeid = await RoomTypeModel.findById(id);
    if (!roomtypeid) {
      return res.status(404).json({ statusCode: 404, message: "Không tìm thấy loại phòng" });
    }
    return res.status(200).json({
      statusCode: 200,
      message:"Lấy chi tiết loại phòng thành công",
      data: roomtypeid,
    });
  }catch (error) {
    return res.status(500).json({
      statusCode: 500,
      message: error.message || "Lỗi server",
    });
  }
};
exports.getRoomTypeByName = async (req, res ) => {
  try {
    const {name } = req.params;
    if (!name || typeof name !== "string")
    {
      return res.status(400).json({ statusCode: 400, message: "Tên loại phòng  không hợp lệ" });

    }
    const roomTypename = await RoomTypeModel.findByName(name);
    if (!roomTypename) {
       return res.status(400).json({ statusCode: 400, message: "Không tìm thấy loại phòng " });
    }
    return res.status(200).json({
      statusCode: 200,
      message:"Lấy chi tiết loại phòng thành công",
      data: roomTypename,
    });
  }catch (error) {
    return res.status(500).json({
      statusCode: 500,
      message: error.message || "Lỗi server",
    });
  }
}

exports.updateRoomType = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ statusCode: 400, message: "ID không hợp lệ" });
    }

    const roomtype = await RoomTypeModel.findById(id);
    if (!roomtype) {
      return res.status(404).json({ statusCode: 404, message: "Không tìm thấy loại phòng" });
    }

    const {
      type_name,
      description,
      base_price,
      floor_price,
      auto_discount_enabled,
      vacancy_threshold,
      auto_discount_percent,
      is_active,
      max_occupancy,
      max_adult,
      max_children,
      services_add,
      services_remove,
      services_update,
      image_ids_to_delete,
      set_primary_image_id,
    } = req.body;

    const files = req.files || [];

    const textData = {};
    if (typeof type_name !== "undefined") textData.type_name = type_name;
    if (typeof description !== "undefined") textData.description = description;
    if (typeof base_price !== "undefined") textData.base_price = Number(base_price);
    if (typeof floor_price !== "undefined") textData.floor_price = floor_price === "" || floor_price === null ? null : Number(floor_price);
    if (typeof auto_discount_enabled !== "undefined") textData.auto_discount_enabled = auto_discount_enabled === "false" ? false : Boolean(auto_discount_enabled);
    if (typeof vacancy_threshold !== "undefined" && vacancy_threshold !== "") textData.vacancy_threshold = Number(vacancy_threshold);
    if (typeof auto_discount_percent !== "undefined" && auto_discount_percent !== "") textData.auto_discount_percent = Number(auto_discount_percent);
    if (typeof is_active !== "undefined") textData.is_active = is_active === "false" ? false : Boolean(is_active);
    if (typeof max_occupancy !== "undefined") textData.max_occupancy = Number(max_occupancy);
    if (typeof max_adult !== "undefined") textData.max_adult = Number(max_adult);
    if (typeof max_children !== "undefined") textData.max_children = Number(max_children);

    const newImages = files.map((f, i) => ({
      image_url: `/api/uploads/room-types/${f.filename}`,
      image_name: f.originalname,
      image_size: f.size,
      is_primary: false,
      display_order: (roomtype.room_type_images?.length || 0) + i,
    }));

    if (image_ids_to_delete) {
      const delIds = typeof image_ids_to_delete === "string"
        ? JSON.parse(image_ids_to_delete)
        : image_ids_to_delete;

      const deleting = roomtype.room_type_images.filter((im) => delIds.includes(im.image_id));
      for (const im of deleting) {
        const filename = im.image_url.split("/").pop();
        const absPath = path.join(__dirname, "../../uploads/room-types", filename);
        deleteFile(absPath);
      }

      await prisma.room_type_images.deleteMany({
        where: { room_type_id: id, image_id: { in: delIds } },
      });
    }

    await RoomTypeModel.updateByRoomType(id, { textData, newImages });

    if (services_add) {
      const arr = typeof services_add === "string" ? JSON.parse(services_add) : services_add;
      for (const sid of arr) {
        const sidNum = Number(sid);
        if (!Number.isInteger(sidNum) || sidNum <= 0) continue;
        const exist = await prisma.room_services.findFirst({ where: { room_type_id: id, service_id: sidNum } });
        if (!exist) {
          await prisma.room_services.create({ data: { room_type_id: id, service_id: sidNum, is_included: false } });
        }
      }
    }

    if (services_remove) {
      const arr = typeof services_remove === "string" ? JSON.parse(services_remove) : services_remove;
      await prisma.room_services.deleteMany({
        where: { room_type_id: id, service_id: { in: arr.map((x) => Number(x)) } },
      });
    }

    if (services_update) {
      const arr = typeof services_update === "string" ? JSON.parse(services_update) : services_update;
      for (const item of arr) {
        const sid = Number(item.service_id);
        const inc = item.is_included === true;
        if (!Number.isInteger(sid) || sid <= 0) continue;

        const link = await prisma.room_services.findFirst({ where: { room_type_id: id, service_id: sid } });
        if (link) {
          await prisma.room_services.update({
            where: { room_service_id: link.room_service_id },
            data: { is_included: inc },
          });
        }
      }
    }

    if (set_primary_image_id) {
      const pid = Number(set_primary_image_id);
      await prisma.room_type_images.updateMany({ where: { room_type_id: id }, data: { is_primary: false } });
      await prisma.room_type_images.update({ where: { image_id: pid }, data: { is_primary: true } });
    }

    const refreshed = await RoomTypeModel.updateByRoomType(id, {});
    return res.status(200).json({ statusCode: 200, message: "Cập nhật thành công", data: refreshed });
  } catch (error) {
    console.error("Lỗi updateRoomType:", error);
    return res.status(500).json({ statusCode: 500, message: error.message || "Lỗi server" });
  }
};
exports.deactivateRoomType = async (req , res ) => {
  try{
    const id = Number (req.params.id);
    if (!Number.isInteger(id) || id < 0 ) {
      return res.status(400).json({ statusCode: 400, message: "ID không hợp lệ" });
    }
    const updated = await RoomTypeModel.deactivate(id);
    return res.status(200).json({ statusCode: 200, message: "Khoa phong thành công", data: updated });
  }catch (error ) { 
     return res.status(500).json({ statusCode: 500, message: error.message || "Lỗi server" });
  }
};

exports.deleteRoomType = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ statusCode: 400, message: "ID không hợp lệ" });
    }
    const deleted = await RoomTypeModel.deleteRoomType(id);
    return res.status(200).json({ statusCode: 200, message: "Xoá loại phòng thành công", data: deleted });
  } catch (error) {
    const status = error.message?.includes("booking") ? 400 : error.message?.includes("Không tìm thấy") ? 404 : 500;
    return res.status(status).json({ statusCode: status, message: error.message || "Lỗi server" });
  }
};