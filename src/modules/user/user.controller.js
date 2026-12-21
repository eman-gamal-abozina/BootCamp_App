import { successResponse } from '../../utils/response/success.response.js'
import * as userService from './user.service.js'


export const getMe=async(req,res)=>{
    const data=await userService.getMyProfile(res.user)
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


export const uploadMyAvatar = async (req, res) => {
  const data = await userService.uploadMyAvatar(res.user._id, req.file);
  return successResponse(res,200,"Avatar uploaded successfully",data);
};

export const deleteMyAvatar = async (req, res) => {
  const data = await userService.deleteMyAvatar(res.user._id);
  return successResponse(res,200,"Avatar deleted successfully",data);
};

//صلاحيالت الهيد 

export const updateUserByHead = async (req, res) => {
  const data = await userService.updateMe(req.params.id, req.body);
  return successResponse(res,200,"User updated successfully",data  );
};

export const changeUserRole = async (req, res) => {
  const data = await userService.changeUserRole(req.params.id,req.body.role,res.user);
  return successResponse(res,200,"User role updated successfully",data);
};

export const disableUser = async (req, res) => {
  const data = await userService.disableUser(req.params.id, res.user);
  return successResponse( res,200,"User disabled successfully",data);
};

export const enableUser = async (req, res) => {
  const data = await userService.enableUser(req.params.id, res.user);
  return successResponse( res,200,"User enabled successfully",data);
};

export const deleteUserByHead = async (req, res) => {
  const data = await userService.deleteUserByHead(req.params.id, req.body?.reason, res.user);
  return successResponse(res, 200, "User deleted successfully", data);
};

export const restoreDeletedUser = async (req, res) => {
  const data = await userService.restoreDeletedUser(req.params.id, res.user);
  return successResponse(res, 200, "User restored successfully", data);
};