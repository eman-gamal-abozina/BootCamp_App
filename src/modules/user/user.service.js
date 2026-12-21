import HrPaidMemberModel from "../../DB/model/HrPaidMember.model.js";
import User from "../../DB/model/user.model.js";
import DeletedAccount from "../../DB/model/deletedAccount.model.js";
import { deleteAvatar, uploadAvatar } from "../../utils/cloudinary/cloudinary.js";
import { audit_action_enum, audit_target_enum } from "../../utils/enums/auditLogs.enum.js";
import { badRequest, notFound } from "../../utils/response/error.response.js";
import { logAudit } from "../auditLogs/audit.helper.js";

export const getMe = (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  profile: {
  bio: user.profile.bio,
  fieldOfStudy: user.profile.fieldOfStudy,
  phone: user.profile.phone,
  profileImageUrl: user.profile.profileImageUrl,
  gender: user.profile.gender},
  isEmailVerified: user.isEmailVerified}
}


export const getMyProfile = async (user) => {
  const paidMember = await HrPaidMemberModel.exists({email: user.email});

  return { ...getMe(user) ,isPaidMember: Boolean(paidMember)}
}


export const updateMe=async(user_id,userData)=>{
       const user=await User.findById(user_id)
       if(!user)
        throw notFound('user not found')
        const allowedUserFiels=['name']
        const allowedProfileFields=['bio','fieldOfStudy','phone','gender']

        for(const field of allowedUserFiels){
            if(userData[field]!==undefined)
                user[field]=userData[field]
        }
  for (const field of allowedProfileFields) {
    if (userData[field] !== undefined) {
      user.profile[field] = userData[field];
    }
  }
       await user.save()
       return getMe(user)

}

export const getUsers=async(query)=>{
    const filter={}
    const {role,isDisabled,isDeleted,search,page,limit}=query
        filter.isDeleted=isDeleted??false

    if(role!==undefined)
        filter.role=role
    if(isDisabled!==undefined)
        filter.isDisabled=isDisabled

    if (search) {
        //this line means to act with the special letters as it is foreample : if i write emma.dev act with the dot as it is لأان العادي انها بتتحول لحرف وحاجات
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  //i means no case sensive ahmed Ahmed
  filter.$or = [
    { name: { $regex: safeSearch, $options: 'i' } },
    { email: { $regex: safeSearch, $options: 'i' } },
  ]
}


const skip = (page - 1) * limit;
const [users, total] = await Promise.all([User.find(filter).select('name email role profile isEmailVerified isDisabled isDeleted createdAt')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit),
    User.countDocuments(filter),
])
const totalPages = Math.ceil(total / limit);
return { users,
  meta: {
     page,
    limit,
    total,
    totalPages,
  }
}

}

export const getUserById=async(user_id)=>{
  const user=await User.findById(user_id)
  if(!user)
    throw notFound('user not found')
    return {
  ...getMe(user),
  isDisabled: user.isDisabled,
  disabledAt: user.disabledAt,
  isDeleted: user.isDeleted,
  deletedAt: user.deletedAt,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
}
}



export const uploadMyAvatar = async (userId, file) => {
  if (!file) {
    throw badRequest("Avatar image is required");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw notFound("User not found");
  }

  const oldAvatarKey = user.profile.profileImageKey;
  const uploadedAvatar = await uploadAvatar(file.buffer);

  user.profile.profileImageUrl = uploadedAvatar.secure_url;
  user.profile.profileImageKey = uploadedAvatar.public_id;

  await user.save();

  if (oldAvatarKey) {
    try {
      await deleteAvatar(oldAvatarKey);
    } catch (error) {
      console.error("Could not delete the old avatar:", error);
    }
  }

  return getMe(user);
};
export const deleteMyAvatar = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw notFound("User not found");
  }

  const oldAvatarKey = user.profile.profileImageKey;

  user.profile.profileImageUrl = "";
  user.profile.profileImageKey = "";

  await user.save();

  if (oldAvatarKey) {
    try {
      await deleteAvatar(oldAvatarKey);
    } catch (error) {
      console.error("Could not delete the avatar from Cloudinary:", error);
    }
  }

  return getMe(user);
};

export const changeUserRole = async (targetUserId, newRole, performedBy) => {
  const targetUser = await User.findById(targetUserId);

  if (!targetUser) 
    throw notFound("User not found");
  const oldRole = targetUser.role;
  if (oldRole === newRole) 
    return getMe(targetUser);

  targetUser.role = newRole;
  await targetUser.save();

  await logAudit({
    action: audit_action_enum.CHANGE_ROLE,
    targetType: audit_target_enum.USER,
    targetId: String(targetUser._id),
    targetEmail: targetUser.email,
    targetName: targetUser.name,
    details: { oldRole, newRole },
    performedBy: performedBy._id,
    performedByEmail: performedBy.email,
  });

  return getMe(targetUser);
};




export const disableUser = async (targetUserId, performedBy) => {
  const user = await User.findById(targetUserId);

  if (!user) 
    throw notFound("User not found")
  

  if (user.isDisabled) 
    return getMe(user)

  user.isDisabled = true;
  user.disabledAt = new Date();
  user.tokenVersion += 1;

  await user.save();

  await logAudit({
    action: audit_action_enum.DISABLE_USER,
    targetType: audit_target_enum.USER,
    targetId: String(user._id),
    targetEmail: user.email,
    targetName: user.name,
    details: { disabledAt: user.disabledAt },
    performedBy: performedBy._id,
    performedByEmail: performedBy.email,
  });

  return getMe(user);
};
export const enableUser = async (targetUserId, performedBy) => {
  const user = await User.findById(targetUserId);

  if (!user) 
    throw notFound("User not found");
  if (!user.isDisabled) 
    return getMe(user);

  user.isDisabled = false;
  user.disabledAt = null;
  await user.save();

  await logAudit({
    action: audit_action_enum.ENABLE_USER,
    targetType: audit_target_enum.USER,
    targetId: String(user._id),
    targetEmail: user.email,
    targetName: user.name,
    performedBy: performedBy._id,
    performedByEmail: performedBy.email,
  });

  return getMe(user);
};

export const deleteUserByHead = async (targetUserId, reason, performedBy) => {
  const user = await User.findById(targetUserId);
  if (!user) throw notFound("User not found");
  if (user.isDeleted) return getMe(user);

  user.isDeleted = true;
  user.deletedAt = new Date();
  user.tokenVersion += 1;
  await user.save();

  await DeletedAccount.create({
    originalUserId: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    deletedBy: performedBy._id,
    deletionSource: "admin",
    reason: reason || "",
    deletedAt: user.deletedAt,
  });

  await logAudit({
    action: audit_action_enum.DELETE_USER,
    targetType: audit_target_enum.USER,
    targetId: String(user._id),
    targetEmail: user.email,
    targetName: user.name,
    details: { reason: reason || "", deletedAt: user.deletedAt },
    performedBy: performedBy._id,
    performedByEmail: performedBy.email,
  });

  return getMe(user);
};

export const restoreDeletedUser = async (targetUserId, performedBy) => {
  const user = await User.findById(targetUserId);
  if (!user) throw notFound("User not found");
  if (!user.isDeleted) return getMe(user);

  user.isDeleted = false;
  user.deletedAt = null;
  await user.save();

  await DeletedAccount.deleteMany({ originalUserId: user._id });

  await logAudit({
    action: audit_action_enum.RESTORE_USER,
    targetType: audit_target_enum.USER,
    targetId: String(user._id),
    targetEmail: user.email,
    targetName: user.name,
    performedBy: performedBy._id,
    performedByEmail: performedBy.email,
  });

  return getMe(user);
};



/*
 * TODO: Finish the remaining User module requirements:
 * - DELETE /api/v1/users/:id: soft-delete and archive in deleted_accounts.
 *   Waiting for the teammate's DeletedAccount model to be merged.
 * - POST /api/v1/users/:id/restore: restore from deleted_accounts.
 *   Depends on the same model.
 * - Add activeTicket summary to GET /api/v1/users/me when the Ticket model is available.
 */
//كده اليوزر خلصان شات قال الحاجات اللي فوق دي ناقصه عشان معتمده على موديولز تانيه 