import jwt from "jsonwebtoken";

export const generateToken = (payload, secret, expiresIn) => {
  return jwt.sign(payload, secret, { expiresIn });
};

export const verifyToken = (token, secret) => {
  return jwt.verify(token, secret);
};

//÷و ف الطبيعي عادي اليوزر يعمل لوجن من غير م يكون مفعل الايميل بتاعه ؟