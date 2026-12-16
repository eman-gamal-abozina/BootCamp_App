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
  return getMe(user)
}

