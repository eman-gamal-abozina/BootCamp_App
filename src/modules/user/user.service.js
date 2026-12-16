import User from "../../DB/model/user.model.js";
import { notFound } from "../../utils/response/error.response.js";

export const getMe = (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profile: user.profile,
    isEmailVerified: user.isEmailVerified,
  };
};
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