import Event from "../../DB/model/events.model.js";
import { deleteImage, uploadEventBanner } from "../../utils/cloudinary/cloudinary.js";
import { badRequest, notFound } from "../../utils/response/error.response.js";
export const createEvent = async (eventData, createdBy, banner) => {
    //this is the blue print 3shan nrfa3 any photo 
  // 1. لو فيه صورة، ارفعها الأول
  let uploadedBanner;
  if (banner) {
    uploadedBanner = await uploadEventBanner(banner.buffer);
  }

  // 2. normal event data
  const data = {...eventData,createdBy};
  
  if (uploadedBanner) {
    data.imageUrl = uploadedBanner.secure_url;
    data.imageKey = uploadedBanner.public_id;
  }

  // 3. save event in the db if 7sal moshkella 5las don't upload on cloudinary هو هتكون اتلرفعت من الخطوة اللي قبلها ف هنمسحها بق معلسش
  try {
    const event = await Event.create(data);
    return event;
  } catch (error) {
    if (uploadedBanner?.public_id) {
      await deleteImage(uploadedBanner.public_id).catch((err) =>
        console.error("Could not delete banner:", err)
      );
    }
    throw error;
  }
};


export const getEvents=async(query)=>{
    const{page=1,limit=10,upcoming=false}=query
    let filter={}
    if(upcoming){
        filter.startDate={$gte :new Date()}
    }
    const skip=(page-1)*limit
    const [events,total]=await Promise.all([( Event.find(filter)).sort({ startDate: 1 }).skip(skip).limit(limit),
         Event.countDocuments(filter)])
      return {events,
    meta: {page,limit,total,totalPages: Math.ceil(total / limit)},
  }


}
//زي م بنشوف كده الريفيو بتاع الناس ظاهر
export const getEventById = async (event_id) => {
  const event = await Event.findById(event_id)
  .populate("ratings.userId", "name profile.profileImageUrl");

  if (!event)
    throw notFound("Event not found");

  return event;
}



export const updateEvent = async (event_id, updateData = {}, banner) => {
  const event = await Event.findById(event_id).select("+imageKey");

  if (!event) {
    throw notFound("Event not found");
  }

  const allowedEventFields = [
    "title",
    "description",
    "introMessage",
    "locationLink",
    "startDate",
    "endDate",
  ];

  if (Object.keys(updateData).length === 0 && !banner) {
    throw badRequest("Provide event fields or a new banner");
  }

  const nextStartDate = updateData.startDate ?? event.startDate;
  const nextEndDate = updateData.endDate ?? event.endDate;

  if (new Date(nextEndDate) <= new Date(nextStartDate)) {
    throw badRequest("End date must be after start date");
  }

  let uploadedBanner;

  if (banner) {
    uploadedBanner = await uploadEventBanner(banner.buffer);
  }

  const oldImageKey = event.imageKey;

  try {
    for (const field of allowedEventFields) {
      if (updateData[field] !== undefined) {
        event[field] = updateData[field];
      }
    }
    if (uploadedBanner) {
      event.imageUrl = uploadedBanner.secure_url;
      event.imageKey = uploadedBanner.public_id;
    }

    await event.save();
  } catch (error) {
    if (uploadedBanner?.public_id) {
      try {
        await deleteImage(uploadedBanner.public_id);
      } catch (cleanupError) {
        console.error("Could not delete the new event banner:", cleanupError);
      }
    }
    throw error;
  }

  if (uploadedBanner && oldImageKey) {
    try {
      await deleteImage(oldImageKey);
    } catch (cleanupError) {
      console.error("Could not delete the old event banner:", cleanupError);
    }
  }

  return event;
}




export const deleteEvent = async (event_id) => {
  const event = await Event.findByIdAndDelete(event_id).select("+imageKey");
  if (!event)
    throw notFound("Event not found");

  if (event.imageKey) {
    try {
      await deleteImage(event.imageKey);
    } catch (error) {
      console.error("Could not delete the event banner:", error);
    }
  }
  return { id: String(event._id) };
}

//we are gonna make it أحتياطي  بس هس ملهاش اند بوينت ف الدوكك
export const deleteEventBanner = async (eventId) => {

    const event = await Event.findById(eventId).select("+imageKey");
  if (!event) {
    throw notFound("Event not found");
  }

  const oldImageKey = event.imageKey;
  event.imageUrl = "";
  event.imageKey = "";
  await event.save();
//if yes delete it from cloudinary
  if (oldImageKey) {
    await deleteImage(oldImageKey).catch((err) =>
      console.error("Could not delete banner:", err)
    );
  }

  return event;
};






//rating

export const rateEvent = async (event_Id, userId, ratingData) => {
  const event = await Event.findById(event_Id)

  if (!event)
    throw notFound("Event not found");
if (new Date() < event.startDate) {
  throw badRequest("You cannot rate an event before it starts");
}
  const { score, comment } = ratingData;

  const existingRating = event.ratings.find((rating) => String(rating.userId) === String(userId))
  if (existingRating) {
    existingRating.score = score;
  if (comment !== undefined) 
      existingRating.comment = comment;
  } else 
    event.ratings.push({userId,score,comment: comment ?? ""});
    await event.save();
    //ألريسبونس برده هنا مش واضح ارجعله الايفينت بكل تفاصيله وللا ارجعله الريت بتاعه ولللا اي 
  return event;
};