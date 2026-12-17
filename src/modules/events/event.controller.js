import { successResponse } from '../../utils/response/success.response.js'
import *as eventService from './event.service.js'

export const createEvent=async(req,res)=>{
    const event =await eventService.createEvent(req.body,res.user._id,req.file)
    return successResponse(res,201,"event created successfully!",event)
}

export const getEvents = async (req, res) => {
  const result = await eventService.getEvents(req.queryValidated);
  return successResponse(res,200,"Events fetched successfully",result.events,result.meta)
};

export const getEventById=async(req,res)=>{
    const event=await eventService.getEventById(req.params.id)
    return successResponse(res,200,"Event fetched successfully",event)
}


export const updateEvent = async (req, res) => {
  const event = await eventService.updateEvent(req.params.id,req.body,req.file);
  return successResponse(res,200,"Event updated successfully",event);
}

export const deleteEvent = async (req, res) => {
  const result = await eventService.deleteEvent(req.params.id);
 return successResponse( res,200,"Event deleted successfully", result);
}

export const deleteEventBanner = async (req, res) => {
  const result = await eventService.deleteEventBanner(req.params.id);
  return successResponse(res, 200, "Event banner deleted successfully", result);
}

//rating
export const rateEvent = async (req, res) => {
  const event = await eventService.rateEvent(req.params.id,res.user._id,req.body)
  return successResponse(res,200,"Event rated successfully",event);
};