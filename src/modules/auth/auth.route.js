import { Router } from "express";
import { changePassword, deleteMyAccount, forgotPassword, login, logout, refreshTokens, resendVerificationEmail, resetPassword, signUp, verifyEmail } from "./auth.controller.js";
import {changePasswordSchema, deleteMyAccountSchema, forgotPasswordSchema, loginSchema, logoutSchema, refreshTokenSchema, resendVerificationEmailSchema, resetPasswordSchema, signUpSchema, verifyEmailSchema} from "./auth.validation.js";
import { validate } from "../../middleware/validate.middleware.js";
import { authenticationMiddleware } from "../../middleware/auth.middleware.js";
const router=Router()
router.post('/signup',validate(signUpSchema),signUp)
router.post('/verify-email',validate(verifyEmailSchema),verifyEmail)
router.post('/resend-verification',validate(resendVerificationEmailSchema),resendVerificationEmail)
router.post('/login',validate(loginSchema),login)
router.post("/refresh", validate(refreshTokenSchema), refreshTokens);
router.post("/logout", authenticationMiddleware, validate(logoutSchema), logout);
router.patch("/change-password", authenticationMiddleware, validate(changePasswordSchema), changePassword);
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", validate(resetPasswordSchema), resetPassword);
router.delete("/delete-account", authenticationMiddleware, validate(deleteMyAccountSchema), deleteMyAccount);

export default router

  