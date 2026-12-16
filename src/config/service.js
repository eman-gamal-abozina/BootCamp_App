import dotenv from 'dotenv'
dotenv.config({path:'./config/dev.env'})
export const PORT=process.env.PORT
export const MONGODB_URI=process.env.MONGODB_URI || " "
export const SALT=process.env.SALT
export const USER_EMAIL=process.env.USER_EMAIL
export const USER_PASSWORD=process.env.USER_PASSWORD
export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
export const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
export const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN;
export const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN;
export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;   
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;
