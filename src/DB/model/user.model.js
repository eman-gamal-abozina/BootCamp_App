import mongoose from 'mongoose';
import { gender_enum, role_enum } from "../../utils/enums/user.enum.js"

//----------profile schema (part of user schema)----------
const profileSchema = new mongoose.Schema(
  {
    bio: {
      type: String,
      trim: true,
      maxlength: [300, 'Bio must not exceed 300 characters'],
      default: '',
    },

    fieldOfStudy: {
      type: String,
      trim: true,
      maxlength: [100, 'Field of study must not exceed 100 characters'],
      default: '',
    },

    phone: {
      type: String,
      trim: true,
      default: '',
      match: [
        /^$|^(\+201|01)[0125][0-9]{8}$/,
        'Please provide a valid Egyptian phone number',
      ],
    },

    profileImageUrl: {
      type: String,
      trim: true,
      default: '',
      match: [
        /^(https?:\/\/.+)?$/,
        'Profile image URL must be valid',
      ],
    },

    profileImageKey: {
      type: String,
      trim: true,
      default: '',
    },

    gender: {
      type: String,
      enum: {
        values: [...Object.values(gender_enum), ''],
        message: '{VALUE} is not a valid gender',
      },
      default: '',
    },
  },
  {
    _id: false, 
  }
);

//--------------user schema-----------------
const userSchema = new mongoose.Schema(
  {
   name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must not exceed 80 characters'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[\w.-]+@([\w-]+\.)+[\w-]{2,4}$/,
        'Please provide a valid email address',
      ],
    },

    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },

    role: {
      type: String,
      enum: {
        values: [...Object.values(role_enum)],
        message: '{VALUE} is not a valid role',
      },
      default: 'user',
    },

    profile: {
      type: profileSchema,
      default: () => ({}),
    },

    //-----------Email verification and password reset-----------
    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    emailVerificationTokenHash: {
      type: String,
      select: false,
      default: null,
    },

    emailVerificationExpires: {
      type: Date,
      select: false,
      default: null,
    },

    passwordResetTokenHash: {
      type: String,
      select: false,
      default: null,
    },

    passwordResetExpires: {
      type: Date,
      select: false,
      default: null,
    },

    //----------account status---------
    tokenVersion: {
      type: Number,
      default: 0,
      min: [0, 'tokenVersion cannot be negative'],
    },

    isDisabled: {
      type: Boolean,
      default: false,
    },

    disabledAt: {
      type: Date,
      default: null,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, 
  }
);

const User = mongoose.model('User', userSchema);

export default User;