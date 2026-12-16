import bcrypt from 'bcrypt'
import { SALT } from '../../config/service.js'
export const generateHash=async(data)=>{
     const hash=bcrypt.hash(data,Number(SALT))
     return hash
}

export const compareHash = (plainData, hashedData) => {
  return bcrypt.compare(plainData, hashedData);
};