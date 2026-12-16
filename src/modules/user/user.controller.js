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

export const getUsers=async(req,res)=>{
    const { users, meta } = await userService.getUsers(req.queryValidated);
    return successResponse(res,200,'users fetched successfully',users,meta)
}

export const getUserById=async(req,res)=>{
    const data=await userService.getUserById(req.params.id)
    return successResponse(res,200,'user fetched successfully!',data)
}