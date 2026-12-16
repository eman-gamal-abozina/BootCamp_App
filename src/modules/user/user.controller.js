import { successResponse } from '../../utils/response/success.response.js'
import * as userService from './user.service.js'


export const getMe=(req,res)=>{
    const data=userService.getMe(res.user)
    return successResponse(res,200,'user profile',data)
}



export const updateMe=async(req,res)=>{
    const data=await userService.updateMe(res.user._id,req.body)
    return successResponse(res,200,'Profile updated successfully',data)
}