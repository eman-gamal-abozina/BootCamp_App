import   User  from "../../DB/model/user.model.js"
import { generateOTP } from "../../utils/OTP/otp.js"
import { conflict } from "../../utils/response/error.response.js"
import { generateHash } from "../../utils/security/hash.js"

export const signUp=async({name,email,password, phone, fieldOfStudy, gender})=>{
    const user=await User.findOne({email})
    if(user)
        throw conflict("user already exist!")
    const hashedPassword=await generateHash(password)
    const otp=generateOTP()
    console.log(otp);
    
    const hashOTP=await generateHash(otp)
    const otpExpire=new Date(Date.now()+10 *60 * 1000)

    const newUser=await User.create({
        name,
        email,
        passwordHash:hashedPassword,
        emailVerificationTokenHash:hashOTP,
        emailVerificationExpires:otpExpire,
        profile:{phone, fieldOfStudy, gender}
    })
    return {
    userId: newUser._id,
    email: newUser.email,
    isEmailVerified: newUser.isEmailVerified,
  };

}