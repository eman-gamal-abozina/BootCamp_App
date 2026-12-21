import { ACCESS_TOKEN_EXPIRES_IN, ACCESS_TOKEN_SECRET, REFRESH_TOKEN_EXPIRES_IN, REFRESH_TOKEN_SECRET } from "../../config/service.js"
import HrPaidMemberModel from "../../DB/model/HrPaidMember.model.js"
import { claimHrMember } from "../hrMembers/hrMembers.service.js"
import User from "../../DB/model/user.model.js"
import DeletedAccount from "../../DB/model/deletedAccount.model.js"
import { deleteAvatar } from "../../utils/cloudinary/cloudinary.js"
import { sendEmail } from "../../utils/email/email.js"
import { createOTP } from "../../utils/OTP/otp.js"
import { badRequest, conflict, forbidden, notFound, unauthorized } from "../../utils/response/error.response.js";
import { compareHash, generateHash } from "../../utils/security/hash.js"
import { generateToken, verifyToken } from "../../utils/security/token.js"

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
        emailVerificationExpires:expiresAt,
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
    //هنا عندنا 4 كيسيز بصوا
    // 1. user not found
    // 2. user already verified
    // 3. otp invalid or expired
    // 4. otp valid and not expired
    if(!user)throw notFound('user not found')
    if(user.isEmailVerified) throw conflict('email already verified')

if (!user.emailVerificationTokenHash || !user.emailVerificationExpires) {
  throw unauthorized("No verification OTP found, please request a new one");
}
if (user.emailVerificationExpires < Date.now()) {
  throw unauthorized("otp expired request a new one");
}

    const match=await compareHash(otp,user.emailVerificationTokenHash)
   if(!match ) throw unauthorized('otp invalid')
    user.isEmailVerified=true
    user.emailVerificationTokenHash=null
    user.emailVerificationExpires=null
    await user.save()

//÷ن ا في ربط بالhrpaidMembers 
//!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  const hrMember = await HrPaidMemberModel.findOne({ email: user.email });
  if (hrMember) {
    const { isPaidMember, ticket } = await claimHrMember(user, hrMember);
    return { isEmailVerified: true, isPaidMember, ticket };
  }

  return { isEmailVerified: true, isPaidMember: false, ticket: null };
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
    return   { sent: true };
  }


export const login = async ({ email, password}) => {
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




//change password 
export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user || user.isDeleted) throw notFound("User not found");

  const isMatch = await compareHash(currentPassword, user.passwordHash);
  if (!isMatch) throw unauthorized("Current password is incorrect");

  if (currentPassword === newPassword) {
    throw badRequest("New password must be different from current password");
  }

  user.passwordHash = await generateHash(newPassword);
  user.tokenVersion += 1; // i think this is why we use it
  await user.save();

  return { passwordChanged: true };
};


export const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user || user.isDeleted) return { sent: true };
  if (user.isDisabled) throw forbidden("Your account has been disabled");
  if (!user.isEmailVerified) throw forbidden("Please verify your email first");

  const { otp, hashedOTP, expiresAt } = await createOTP();
  user.passwordResetTokenHash = hashedOTP;
  user.passwordResetExpires = expiresAt;
  await user.save();

  await sendEmail(user.email, "Reset your password", `<h1>${otp}</h1>`);
  return { sent: true };
};
//TODO: we don;t make the part of device token it is related to firebase and notification
export const logout = async (userId) => {
  const user = await User.findByIdAndUpdate(
    userId,{ $inc: { tokenVersion: 1 } });

  if (!user) {
    throw unauthorized("User not found");
  }
  return { loggedOut: true };
};


export const resetPassword = async ({ email, otp, newPassword }) => {
  const user = await User.findOne({ email }).select(
    "+passwordResetTokenHash +passwordResetExpires +passwordHash"
  );

  if (!user || user.isDeleted) throw notFound("User not found");
  if (user.isDisabled) throw forbidden("Your account has been disabled");

  if (!user.passwordResetTokenHash || !user.passwordResetExpires) {
    throw unauthorized("No password reset OTP found, please request a new one");
  }
  if (user.passwordResetExpires < Date.now()) {
    throw unauthorized("Reset OTP expired, please request a new one");
  }

  const isMatch = await compareHash(otp, user.passwordResetTokenHash);
  if (!isMatch) throw unauthorized("Invalid reset OTP");

  const isSamePassword = await compareHash(newPassword, user.passwordHash);
  if (isSamePassword) {
    throw badRequest("New password must be different from your current password");
  }

  user.passwordHash = await generateHash(newPassword);
  user.passwordResetTokenHash = null;
  user.passwordResetExpires = null;
  user.tokenVersion += 1; // إhere we are gonna use it yess
  await user.save();

  return { passwordReset: true };
};



export const refreshTokens = async ({ refreshToken }) => {
  let decoded;
  try {
    decoded = verifyToken(refreshToken, REFRESH_TOKEN_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw unauthorized("Refresh token expired, please login again");
    }
    throw unauthorized("Invalid refresh token");
  }

  const user = await User.findById(decoded.sub);
  if (!user || user.isDeleted) throw unauthorized("Invalid refresh token");
  if (user.isDisabled) throw forbidden("Your account has been disabled");
  if (!user.isEmailVerified) throw forbidden("Please verify your email first");
  if (user.tokenVersion !== decoded.tokenVersion) {
    throw unauthorized("Session expired, please login again");
  }
  const accessToken = generateToken(
    { sub: user._id.toString(), role: user.role, tokenVersion: user.tokenVersion },
    ACCESS_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRES_IN
  );

  // TODO (Flutter Sync): لو التيم اتفق نرجّع refreshToken جديد مع كل refresh (زي Doc 7.1)، نبقى نرجع { accessToken, refreshToken } هنا
  return { accessToken }
};

export const deleteMyAccount = async (userId, { currentPassword, reason = "" }) => {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user || user.isDeleted) throw notFound("User not found");

  const isMatch = await compareHash(currentPassword, user.passwordHash);
  if (!isMatch) throw unauthorized("Current password is incorrect");

  const oldAvatarKey = user.profile?.profileImageKey;

  user.isDeleted = true;
  user.deletedAt = new Date();
  user.tokenVersion += 1;
  user.profile.profileImageUrl = "";
  user.profile.profileImageKey = "";
  await user.save();

  await DeletedAccount.create({
    originalUserId: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    deletedBy: user._id,
    deletionSource: "self",
    reason,
    deletedAt: user.deletedAt,
  });

  if (oldAvatarKey) {
    await deleteAvatar(oldAvatarKey).catch((err) =>
      console.error("Could not delete avatar on account deletion:", err)
    );
  }

  return { deleted: true };
};