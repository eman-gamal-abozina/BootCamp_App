
import studentModel from "../../DB/model/student.model.js";
import User from "../../DB/model/user.model.js";

import {
    conflict,
    notFound
} from "../../utils/response/error.response.js";


export const createStudent = async (studentData) => {
    const { name, email, phone, track } = studentData;

    const alreadyHaveEmail = await studentModel.findOne({ email });

    if (alreadyHaveEmail) {
        throw conflict("Student already exists");
    }

    const existingUser = await User.findOne({ email });

    const student = await studentModel.create({
        name,
        email,
        phone,
        track,
        userId: existingUser ? existingUser._id : null
    });

    return student;
};



export const getStudents = async (filters = {}) => {
    const { track, page = 1, limit = 20 } = filters;

    const query = {
        isDeleted: false
    };

    if (track) {
        query.track = track;
    }

    const students = await studentModel.find(query)
        .skip((page - 1) * limit)
        .limit(limit);

    const totalStudents = await studentModel.countDocuments(query);

    return {
        students,
        meta: {
            totalStudents,
            currentPage: Number(page),
            totalPages: Math.ceil(totalStudents / limit),
            limit: Number(limit)
        }
    };
};



export const getStudent = async (id) => {
    const student = await studentModel.findOne({
        _id: id,
        isDeleted: false
    });

    if (!student) {
        throw notFound("Student not found");
    }

    return student;
};


// 4. Search Student
export const searchStudent = async (q) => {
    const students = await studentModel.find({
        isDeleted: false,
        $or: [
            { name: { $regex: q, $options: "i" } },
            { email: { $regex: q, $options: "i" } }
        ]
    });

    return students;
};


export const updateStudent = async (id, studentData) => {
    const { name, phone, track } = studentData;

    const updatedStudent = await studentModel.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false
        },
        {
            $set: {
                ...(name !== undefined && { name }),
                ...(phone !== undefined && { phone }),
                ...(track !== undefined && { track })
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedStudent) {
        throw notFound("Student not found");
    }

    return updatedStudent;
};



export const deleteStudent = async (id) => {
    const deletedStudent = await studentModel.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false
        },
        {
            $set: {
                isDeleted: true,
                deletedAt: new Date()
            }
        },
        {
            new: true
        }
    );

    if (!deletedStudent) {
        throw notFound("Student not found");
    }

    return deletedStudent;
};
