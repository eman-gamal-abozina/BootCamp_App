import express from 'express';
import cors from 'cors'
import { globalErrorHandler } from './middleware/error.middleware.js';
import authRouter from './modules/auth/auth.route.js'
export const app=express()
import hrMembersRouter from "./modules/hrMembers/hrMembers.routes.js";
app.use(express.json())
app.use(cors())
app.get('/',(req,res)=>{
    res.status(200).json({message:"WElcome to BootCamp App"})
})
app.use('/api/v1/auth',authRouter)
app.use("/api/v1/hr-members", hrMembersRouter);

app.use(globalErrorHandler)
export default app