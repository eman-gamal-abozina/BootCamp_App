import dotenv from 'dotenv'
dotenv.config({path:'./config/dev.env'})
export const PORT=process.env.PORT
export const MONGODB_URI=process.env.MONGODB_URI || " "
export const SALT=process.env.SALT