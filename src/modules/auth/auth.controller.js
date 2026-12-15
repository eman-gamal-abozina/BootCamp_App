import { successResponse } from "../../utils/response/success.response.js";
import * as authService from "./auth.service.js";
export const signUp=async(req,res)=>{
    const data=await authService.signUp(req.body)
    return successResponse(res,201,"please check your email to verify account",data)
}