const cloudinary = require("../config/cloudinary.config");
const streamifier = require("streamifier");

const uploadProfilePic = async (buffer) => {
  if (!buffer) throw new Error("No file buffer provided");

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "beyond/profile_images" },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          id: result.public_id,
        });
      }
    );

    streamifier.createReadStream(buffer).pipe(stream);
  });
};

module.exports = uploadProfilePic;
