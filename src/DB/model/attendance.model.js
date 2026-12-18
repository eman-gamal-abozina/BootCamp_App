import mongoose from "mongoose";

const checkInSchema = new mongoose.Schema(
  {
    recordedAt: { type: Date, required: true },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { _id: false }
)

const checkOutSchema = new mongoose.Schema(
  {
    recordedAt: { type: Date, required: true },
    isExceptional: { type: Boolean, default: false },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { _id: false }
)

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enrollment",
      required: true,
    },
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      default: null,
    },
    dateKey: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, "dateKey must be in YYYY-MM-DD format"],
    },
    checkIn: {
      type: checkInSchema,
      default: null,
    },
    checkOut: {
      type: checkOutSchema,
      default: null,
    },
  },
  { timestamps: true }
);

//دي ف حاله لو اتنين كورتيم مثلا عملوا اسكان او حتى ف نفس الوقت ميرضاش 
attendanceSchema.index({ studentId: 1, dateKey: 1 }, { unique: true });
// اقدر اجيب سجل الحضور ليوم معين كنت عاملاها date
//  بس شات قال لا استرينج !!!!
//لان ديت بيخزن تاريخ ووقت مع بعض احنا مهتمين باليوم 
attendanceSchema.index({ dateKey: 1 });

const Attendance = mongoose.model("Attendance", attendanceSchema);

export default Attendance;