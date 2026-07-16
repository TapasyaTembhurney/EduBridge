const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const isImage = file.mimetype.startsWith("image/");
    
    return {
      folder: "edubridge/resources",
      resource_type: isImage ? "image" : "raw",
      allowed_formats: ["pdf", "doc", "docx", "ppt", "pptx", "jpg", "jpeg", "png"],
    };
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});
module.exports = upload;