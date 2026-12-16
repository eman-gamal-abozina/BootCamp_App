export const successResponse=(res,statusCode,message,data={},meta={})=>{
         return res.status(statusCode).json({success:true, message, data ,meta})
}

