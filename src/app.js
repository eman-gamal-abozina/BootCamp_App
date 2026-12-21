import express from 'express';
import cors from 'cors'
import { globalErrorHandler } from './middleware/error.middleware.js';
import authRouter from './modules/auth/auth.route.js'
import studentRouter from "./modules/students/student.route.js";
import eventRouter from './modules/events/event.route.js'
import userRouter from './modules/user/user.route.js'
import hrMembersRouter from "./modules/hrMembers/hrMembers.routes.js";
import enrollmentRouter from './modules/enrollment/enrollment.route.js'
import auditLogRouter from "./modules/auditLogs/auditLogs.route.js";
import ticketRouter from "./modules/tickets/ticket.route.js";
import attendanceRouter from "./modules/attendance/attendance.route.js";
export const app=express()
app.use(express.json())
app.use(cors())
app.get('/',(req,res)=>{
    res.status(200).json({message:"WElcome to BootCamp App"})
})
app.use('/api/v1/auth',authRouter)
app.use("/api/v1/students", studentRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/hr-members", hrMembersRouter);
app.use("/api/v1/events", eventRouter);
app.use('/api/v1/enrollments',enrollmentRouter)
app.use("/api/v1/audit-logs", auditLogRouter);
app.use("/api/v1/attendance", attendanceRouter);
app.use("/api/v1/tickets", ticketRouter);
app.use(globalErrorHandler)
export default app