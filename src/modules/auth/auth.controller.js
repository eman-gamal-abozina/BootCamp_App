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
   const data= await authService.resendVerificationEmail(req.body)
    return successResponse(res,200,'otp sent check your email!',data)
}

export const login=async(req,res)=>{
    const user=await authService.login(req.body)
    return successResponse(res,200,"login successfully!",user)
}

export const changePassword=async(req,res)=>{
    const data=await authService.changePassword(res.user._id,req.body)
    return successResponse(res,200,"password changed successfully!")
}


export const logout = async (req, res) => {
  const result = await authService.logout(res.user._id);
  return res.status(200).json({success: true,message: "Logged out successfully :(",data: result});
};
export const forgotPassword = async (req, res) => {
  const data=await authService.forgotPassword(req.body);
  return successResponse(res,200," OTP has been sent check the email.",data);
};

export const resetPassword = async (req, res) => {
  const data = await authService.resetPassword(req.body);
  return successResponse(res, 200, "Password reset successfully", data);
};

export const refreshTokens = async (req, res) => {
  const data = await authService.refreshTokens(req.body);
  return successResponse(res, 200, "Tokens refreshed successfully", data);
};

export const deleteMyAccount = async (req, res) => {
  const data = await authService.deleteMyAccount(res.user._id, req.body);
  return successResponse(res, 200, "Account deleted successfully", data);
};




