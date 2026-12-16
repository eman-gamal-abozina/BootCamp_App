import { v2 as cloudinary } from "cloudinary";
import {  CLOUDINARY_API_KEY,CLOUDINARY_API_SECRET,CLOUDINARY_CLOUD_NAME,} from "../../config/service.js";

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

export const uploadAvatar= async(buffer)=>{
    const result=await new Promise((resolve,reject)=>{
        const uploadStream=cloudinary.uploader.upload_stream(
        {
        folder: "bootcamp/users",
        resource_type: "image",
      },(error,result)=>{
        if(error)return reject(error)
        resolve(result)
      }
        )
        uploadStream.end(buffer)
    })
    return result 
}
export const deleteAvatar = (publicId) => {
  return cloudinary.uploader.destroy(publicId, { resource_type: "image"})
}


export default cloudinary


