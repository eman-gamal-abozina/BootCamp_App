import { v2 as cloudinary } from "cloudinary";
import {  CLOUDINARY_API_KEY,CLOUDINARY_API_SECRET,CLOUDINARY_CLOUD_NAME,} from "../../config/service.js";

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

export const uploadImage = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream({folder,resource_type: "image"},(error, result) => {
        if (error) return reject(error);
        resolve(result)
          })

    uploadStream.end(buffer);
  });
};

export const deleteImage = (publicId) => {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });
};

export const uploadAvatar = (buffer) =>uploadImage(buffer, "bootcamp/users");
export const deleteAvatar = (publicId) =>deleteImage(publicId);


export const uploadEventBanner = (buffer) =>uploadImage(buffer, "bootcamp/events_banners");

export default cloudinary


