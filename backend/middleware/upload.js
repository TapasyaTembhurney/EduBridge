
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,

  params: async (req, file) => {
    const isPDF = file.mimetype === "application/pdf";
    const isImage = file.mimetype.startsWith("image/");

    return {
      folder: "edubridge/resources",

      resource_type: isPDF || isImage ? "image" : "raw",

      use_filename: true,
      unique_filename: true,
    };
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

module.exports = upload;
