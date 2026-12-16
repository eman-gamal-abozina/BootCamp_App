import { ACCESS_TOKEN_EXPIRES_IN, ACCESS_TOKEN_SECRET, REFRESH_TOKEN_EXPIRES_IN, REFRESH_TOKEN_SECRET } from "../../config/service.js"
import   User  from "../../DB/model/user.model.js"
import { sendEmail } from "../../utils/email/email.js"
import { createOTP } from "../../utils/OTP/otp.js"
import { conflict, notFound, unauthorized } from "../../utils/response/error.response.js"
import { compareHash, generateHash } from "../../utils/security/hash.js"
import { generateToken } from "../../utils/security/token.js"

export const signUp=async({name,email,password, phone, fieldOfStudy, gender})=>{
    const user=await User.findOne({email})
    if(user)
        throw conflict("user already exist!")
    const{otp,hashedOTP,expiresAt}= await createOTP()
    const hashedPassword=await generateHash(password)

    const newUser=await User.create({
        name,
        email,
        passwordHash:hashedPassword,
        emailVerificationTokenHash:hashedOTP,
        emailVerificationExpires:otpExpire,
        profile:{phone, fieldOfStudy, gender}
    })
   await sendEmail(
     newUser.email,
     "Verify your email",
    ` <h1>${otp}</h1>`
    );
    return {
    userId: newUser._id,
    email: newUser.email,
    isEmailVerified: newUser.isEmailVerified,
  };




}
export const verifyEmail=async({email,otp})=>{
    const user=await User.findOne({email}).select('+emailVerificationTokenHash +emailVerificationExpires')
    //هنا عندنا 4 كيسيز
    // 1. user not found
    // 2. user already verified
    // 3. otp invalid or expired
    // 4. otp valid and not expired
    if(!user)throw notFound('user not found')
    if(user.isEmailVerified) throw conflict('email already verified')

    const match=await compareHash(otp,user.emailVerificationTokenHash)
   if(!match ) throw unauthorized('otp invalid')
    if(user.emailVerificationExpires<Date.now()) throw unauthorized('otp expired request a new one')
    user.isEmailVerified=true
    user.emailVerificationTokenHash=null
    user.emailVerificationExpires=null
    await user.save()
 return { isEmailVerified: true };
}

export const resendVerificationEmail=async({email})=>{
    const user=await User.findOne({email})
    if(!user)throw notFound('user not found')
    if(user.isEmailVerified) throw conflict('email already verified')
    const{otp,hashedOTP,expiresAt}= await createOTP()
    user.emailVerificationTokenHash=hashedOTP
    user.emailVerificationExpires=expiresAt
    await user.save()
    await sendEmail( user.email, "Verify your email", `<h1>${otp}</h1>`);
    return { message: "Verification email sent successfully" };
}


export const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || user.isDeleted) throw unauthorized("Invalid email or password");

  const isMatch = await compareHash(password, user.passwordHash)
  if (!isMatch) throw unauthorized("Invalid email or password")

  if (user.isDisabled) throw forbidden("Your account has been disabled")
  if (!user.isEmailVerified) throw forbidden("Please verify your email first")
//generate el token
  const accessToken = generateToken(
    { sub: user._id.toString(), role: user.role, tokenVersion: user.tokenVersion },
    ACCESS_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRES_IN
    )
    const refreshToken = generateToken(
    { sub: user._id.toString(), tokenVersion: user.tokenVersion },
    REFRESH_TOKEN_SECRET,
    REFRESH_TOKEN_EXPIRES_IN
  )
    return {accessToken,refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profile: user.profile,
    },
  };
};