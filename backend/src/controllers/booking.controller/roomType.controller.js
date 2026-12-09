const RoomTypeModel = require("../../models/roomType.model");
const PromotionModel = require ("../../models/promotion.model");
const {deleteFile } = require ("../../middlewares/multer.middleware");
const RoomTypeImageModel = require("../../models/roomTypeImage.model");
exports.seach = async (req, res ) => {
     try {
        const {check_in_date , check_out_date, adult , children, quantity  }  = req.query;
        const userId = req.user?.userId;
        
        if (!check_in_date || !check_out_date) {
            const allRoomTypes = await RoomTypeModel.findAll();
            const RoomTypeRes = [];
            
            for (const roomType of allRoomTypes) {
                const promotions = await PromotionModel.findPromotionRoomTypeId(roomType.room_type_id);
                const images = await RoomTypeImageModel.findByRoomTypeIdOrderByDisplay(roomType.room_type_id);
                
                const services = roomType.room_services?.map(rs => ({
                    service_id: rs.service.service_id,
                    service_name: rs.service.service_name,
                    icon: rs.service.icon,
                })) || [];
                
                RoomTypeRes.push({
                    room_type_id: roomType.room_type_id,
                    type_name: roomType.type_name,
                    description: roomType.description,
                    base_price: Number(roomType.base_price),
                    max_adult: roomType.max_adult,
                    max_children: roomType.max_children,
                    max_occupancy: roomType.max_occupancy,
                    available_rooms: roomType.rooms?.length || 0, // Tổng số phòng active
                    images: images,
                    services: services,
                    promotions: promotions,
                });
            }
            
            res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
            res.set('Pragma', 'no-cache');
            res.set('Expires', '0');
            
            return res.status(200).json({
                statusCode: 200,
                message: "Danh sách tất cả loại phòng",
                data: RoomTypeRes,
            });
        }
        
       const isValidDate = dateString => {
        const date = new Date (dateString);
        return !isNaN(date.getTime());
       }
       if (!isValidDate(check_in_date) || !isValidDate(check_out_date)){
        return res.status(400).json({
                statusCode: 400,
                message : "Định dạng ngày không hợp lệ hoặc ngày không tồn tại ",
                data:null,
            });
       }
       const startDate = new Date(check_in_date);
       const endDate = new Date (check_out_date);
       if (startDate > endDate ) { 
         return res.status(400).json({
                statusCode: 400,
                message : "Ngày bắt đầu không được lớn hơn ngày kết thúc",
                data:null,
            });
       }
       if (!adult || adult <= 0 ) {
            return res.status(400).json({
                statusCode: 400,
                message : "Yêu cầu nhập số lượng người lớn ",
                data:null,
            });
       }
        if (!children && children < 0 ) {
            return res.status(400).json({
                statusCode: 400,
                message : "Số lượng trẻ em không phù hợp",
                data:null,
            });
       }
       if (!quantity || quantity <= 0) {
      return res.status(400).json({
        statusCode: 400,
        message: "Yêu cầu nhập số lượng phòng",
        data: null,
      });
    }
   

   const roomTypes = await RoomTypeModel.findAvailableRooms({
  startDate,
  endDate,
  adult: parseInt(adult) || 0,
  children: parseInt(children) || 0,
});

      const RoomTypeRes = [];
    for (const roomType of roomTypes  ){
        if (quantity && roomType.available_rooms < quantity ) continue;
    roomType.promotions = await PromotionModel.findPromotionRoomTypeId(roomType.room_type_id);
    roomType.images = await RoomTypeImageModel.findByRoomTypeIdOrderByDisplay(roomType.room_type_id);
    RoomTypeRes.push({
        ...roomType,
     available_rooms: parseInt(roomType.available_rooms),
        images: roomType.images,
         promotions: roomType.promotions  

      });
     }
     return res.status(200).json({
      statusCode: 200,
      message: "Danh sách loại phòng khả dụng",
      data: RoomTypeRes,
    });
    }
catch (error) {
    console.error("Lỗi lấy loại phòng khả dụng: ", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi máy chủ",       
      error: error.message,
    });
  }
    
};

exports.getById = async (req, res) => {
  try {
    const roomTypeId = parseInt(req.params.id);
    
    const roomType = await RoomTypeModel.findById(roomTypeId);
    
    if (!roomType || !roomType.is_active) {
      return res.status(404).json({
        statusCode: 404,
        message: "Loại phòng không tồn tại",
        data: null,
      });
    }

    // Lấy images
    const images = await RoomTypeImageModel.findByRoomTypeIdOrderByDisplay(roomTypeId);
    
    // Lấy services từ Prisma (vì findById không include)
    const prisma = require("../../config/prisma.config");
    const roomTypeWithServices = await prisma.room_types.findUnique({
      where: { room_type_id: roomTypeId },
      include: {
        room_services: {
          include: {
            service: true,
          },
        },
      },
    });

    // Format services
    const services = roomTypeWithServices?.room_services?.map(rs => ({
      service_id: rs.service.service_id,
      service_name: rs.service.service_name,
      icon: rs.service.icon,
    })) || [];

    // Lấy promotions
    const promotions = await PromotionModel.findPromotionRoomTypeId(roomTypeId);

    return res.status(200).json({
      statusCode: 200,
      message: "Lấy thông tin loại phòng thành công",
      data: {
        room_type_id: roomType.room_type_id,
        type_name: roomType.type_name,
        description: roomType.description,
        base_price: Number(roomType.base_price),
        max_adult: roomType.max_adult,
        max_children: roomType.max_children,
        max_occupancy: roomType.max_occupancy,
        images: images,
        services: services,
        promotions: promotions,
      },
    });
  } catch (error) {
    console.error("Lỗi lấy thông tin loại phòng:", error);
    return res.status(500).json({
      statusCode: 500,
      message: "Lỗi máy chủ",
      error: error.message,
    });
  }
};

exports.uploadImages = async ( req, res ) => { 
   try { 
    console.log('Upload images called, roomTypeId:', req.params.roomTypeId);
    console.log('Files received:', req.files ? req.files.length : 'none');
    console.log('User:', req.user);
    
    const roomTypeId = parseInt(req.params.roomTypeId);
    const roomType = await RoomTypeModel.findById(roomTypeId);
    if (!roomType) {
        if(req.files) req.files.forEach(file=>deleteFile(file.path));
        return res.status(404).json({
        statusCode: 404,
        message: "Loại phòng không tồn tại",
      });
    }
    if (!req.files || req.files.length === 0 ) {
        console.log('No files in request');
        return res.status(400).json({
        statusCode: 400,
        message: "Vui lòng chọn ít nhất một ảnh để upload",
      });
    }
    const lastImages = await RoomTypeImageModel.findLastImage(roomTypeId);
    let nextOrder = lastImages? lastImages.display_order +1 : 1;
    
    const imageRecords = req.files.map((file,index) => ({
        room_type_id: roomTypeId,
      image_url: `/api/uploads/room-types/${file.filename}`,
        image_name: file.originalname,
        image_size: file.size,
        display_order: nextOrder + index,
        is_primary: false,
    }));
   await RoomTypeImageModel.createMany(imageRecords);
    res.status(201).json({
      statusCode: 201,
      message: `Upload thành công ${req.files.length} ảnh`,
      data: null,
    });
  } catch (error) {
    if (req.files) {
      req.files.forEach(file => deleteFile(file.path));
    }

    console.error("Lỗi upload ảnh:", error);
    res.status(500).json({
      statusCode: 500,
      message: "Lỗi server khi upload ảnh",
    });
  }
};
exports.getImages = async (req, res) => {
  try {
    const roomTypeId = parseInt(req.params.roomTypeId);
    
    const roomType = await RoomTypeModel.findById(roomTypeId);
    if (!roomType) {
      return res.status(404).json({
        statusCode: 404,
        message: 'Loại phòng không tồn tại',
        data: null,
      });
    }

    const images = await RoomTypeImageModel.findByRoomTypeIdOrderByDisplay(roomTypeId);
    
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    
    return res.status(200).json({
      statusCode: 200,
      message: 'Lấy danh sách hình ảnh thành công',
      data: images,
    });
  } catch (error) {
    console.error('Lỗi lấy danh sách hình ảnh:', error);
    return res.status(500).json({
      statusCode: 500,
      message: 'Lỗi máy chủ',
      error: error.message,
    });
  }
};

exports.deleteImage = async (req, res) => {
  try {
    const imageId = parseInt(req.params.imageId);
    
    const image = await RoomTypeImageModel.findById(imageId);
    if (!image) {
      return res.status(404).json({
        statusCode: 404,
        message: 'Hình ảnh không tồn tại',
        data: null,
      });
    }

    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(__dirname, '../../../uploads/room-types', path.basename(image.image_url));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await RoomTypeImageModel.deleteById(imageId);
    
    return res.status(200).json({
      statusCode: 200,
      message: 'Xóa hình ảnh thành công',
      data: null,
    });
  } catch (error) {
    console.error('Lỗi xóa hình ảnh:', error);
    return res.status(500).json({
      statusCode: 500,
      message: 'Lỗi máy chủ',
      error: error.message,
    });
  }
};

exports.setPrimaryImage = async (req, res) => {
  try {
    const roomTypeId = parseInt(req.params.roomTypeId);
    const { imageId } = req.body;
    
    if (!imageId) {
      return res.status(400).json({
        statusCode: 400,
        message: 'Thiếu imageId',
        data: null,
      });
    }

    const image = await RoomTypeImageModel.findById(imageId);
    if (!image || image.room_type_id !== roomTypeId) {
      return res.status(404).json({
        statusCode: 404,
        message: 'Hình ảnh không tồn tại hoặc không thuộc loại phòng này',
        data: null,
      });
    }

    await RoomTypeImageModel.resetPrimary(roomTypeId);
    await RoomTypeImageModel.setPrimary(imageId);
    
    return res.status(200).json({
      statusCode: 200,
      message: 'Đặt ảnh chính thành công',
      data: null,
    });
  } catch (error) {
    console.error('Lỗi đặt ảnh chính:', error);
    return res.status(500).json({
      statusCode: 500,
      message: 'Lỗi máy chủ',
      error: error.message,
    });
  }
};
