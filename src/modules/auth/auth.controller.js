import { successResponse } from "../../utils/response/success.response.js";
import * as authService from "./auth.service.js";
export const signUp=async(req,res)=>{
    const data=await authService.signUp(req.body)
    return successResponse(res,201,"please check your email to verify account",data)
}
export const verifyEmail=async(req,res)=>{
    const data=await authService.verifyEmail(req.body)
    return successResponse(res,200,'email verified successfully!',data)


}

export const resendVerificationEmail=async(req,res)=>{
    const data=await authService.resendVerificationEmail(req.body)
    return successResponse(res,200,'email sent successfully!',data)
}

export const login=async(req,res)=>{
    const user=await authService.login(req.body)
    return successResponse(res,200,"login successfully!",user)
}