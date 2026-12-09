const prima = require ("../config/prisma.config");
exports.findLastImage = roomTypeId => {
return prima.room_type_images.findFirst({
    where: {room_type_id: roomTypeId},
    orderBy: {display_order: "desc"},

});
};
exports.createMany = roomTypeImages => {
    return prima.room_type_images.createMany ({
        data : roomTypeImages,
    });
};

exports.findByRoomTypeIdOrderByDisplay = roomTypeId => {
    return prima.room_type_images.findMany ({
        where: {room_type_id: roomTypeId},
        orderBy: {display_order: "asc"},
    });
};
exports.findById = imageId => {
    return prima.room_type_images.findUnique({
        where: { image_id: imageId }
    });
};

exports.deleteById = imageId => {
    return prima.room_type_images.delete({
        where: { image_id: imageId }
    });
};

exports.resetPrimary = roomTypeId => {
    return prima.room_type_images.updateMany({
        where: { room_type_id: roomTypeId },
        data: { is_primary: false }
    });
};

exports.setPrimary = imageId => {
    return prima.room_type_images.update({
        where: { image_id: imageId },
        data: { is_primary: true }
    });
};
