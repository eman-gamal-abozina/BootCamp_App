
import { ACCESS_TOKEN_SECRET } from "../config/service.js";
import User from "../DB/model/user.model.js";
import { forbidden, unauthorized ,notFound } from "../utils/response/error.response.js"
import { verifyToken } from "../utils/security/token.js";

export const authenticationMiddleware = async (req, res, next) => {
    const [bearer,token]=req.headers.authorization?.split(' ') || []
    if(bearer!="Bearer" || !token)
        throw unauthorized('Access token is required')
    //nfok eltoken
    let decoded;
  try {
     decoded = verifyToken(token, ACCESS_TOKEN_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError")
         throw unauthorized("Access token expired");
    throw unauthorized("Invalid access token");
  }
  const user= await User.findById(decoded.sub)

  if(!user || !user.isEmailVerified || user.isDeleted) 
    throw notFound('user not found')

  if (user.tokenVersion !== decoded.tokenVersion)
    throw unauthorized("Session expired, please login again");
  if (user.isDisabled) 
    throw forbidden("Your account has been disabled");


  // عندي هنا سؤال اي لازمه الفرجن بتاعت التوكن منا عندي اكسباير تايم 


  res.user=user
  next()

}