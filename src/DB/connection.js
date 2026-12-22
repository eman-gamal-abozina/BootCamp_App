import mongoose from 'mongoose'
import { MONGODB_URI } from '../config/service.js'



export const connectDB=async()=>{
    try{
        await mongoose.connect(MONGODB_URI)
           console.log('connect to DB successfully!');
    }catch(error){
        console.log('falied to connect with DB',error);
        process.exit(1);
    }
}