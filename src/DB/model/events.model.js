import mongoose from "mongoose";


const eventsSchema= new mongoose.Schema({
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:'User'
    },
    title:{
        type:String,
        required:[true,"title is required"],
       trim: true,
    },
    description:{
        type:String,
        required:[true,"description is required"],
        
    },
    introMessage:{
        type:String,
        default:"" 
    },
    locationLink:{
        type:String,
        default:"" 
    },
    imageUrl:{
        type:String,
        default:"" 
    },
    imageKey:{
        type:String,
        default:"" ,
        select: false,

    },
    startDate:{
        type:Date,
        required:[true,"start Date is required"],
    },
    endDate:{
        type:Date,
        required:[true,"End Date is required"],
    },
    ratings:{
        type:[
              {
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            },
            score: {
                type: Number,
                required: true,
                min: 1,
                max: 5
            },
            comment: {
                type: String,
                default: ''
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
        ],
         default:[]
    },
},{
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      delete ret.imageKey;
      return ret;
    },
  },
})
    

const Event = mongoose.model('Event',eventsSchema)

export default Event;