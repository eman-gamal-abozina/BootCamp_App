import { successResponse } from "../../utils/response/success.response.js";

import * as ticketService from "./ticket.service.js";
import * as attendanceService from "../attendance/attendance.service.js";
export const generateTicket = async (req, res) => {
  const ticket = await ticketService.generateTicket(req.body, res.user);
  return successResponse(res, 201, "Ticket generated successfully", ticket);
};

export const getMyTickets = async (req, res) => {
  const tickets = await ticketService.getMyTickets(res.user._id);
  return successResponse(res, 200, "Your tickets fetched successfully", tickets);
};

export const getTicketById = async (req, res) => {
  const ticket = await ticketService.getTicketById(req.params.id, res.user);
  return successResponse(res, 200, "Ticket retrieved successfully", ticket);
};

export const regenerateQR = async (req, res) => {
  const ticket = await ticketService.regenerateQR(req.params.id, res.user);
  return successResponse(res, 200, "QR token regenerated successfully", ticket);
};

export const scanTicket = async (req, res) => {
  const data = await attendanceService.scanAttendance(req.body);
  return successResponse(res, 200, "Valid ticket verified.", data);
};