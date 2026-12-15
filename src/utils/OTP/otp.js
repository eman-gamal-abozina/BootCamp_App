import { generateHash } from "../security/hash.js";


const OTP_EXPIRES_IN_MS = 10 * 60 * 1000; //10 mins

export const generateOTP = () => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  return otp;
};

export const createOTP = async () => {
  const otp = generateOTP();
  const hashedOTP = await generateHash(otp);
  const expiresAt = new Date(Date.now() + OTP_EXPIRES_IN_MS);
  return { otp, hashedOTP, expiresAt };
};