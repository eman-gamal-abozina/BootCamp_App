// src/modules/hrMembers/hrMembers.controller.js
import HrPaidMember from "../../DB/model/HrPaidMember.model.js";
import { import_hr_sheet, sync_hr_members } from "./hrMembers.service.js";

const ok = (res, message, data, status = 200, meta = {}) =>
  res.status(status).json({ success: true, message, data, meta });

export const import_sheet = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "file is required", code: "FILE_REQUIRED" });
    const data = await import_hr_sheet(req.file, res.user ?? req.user);
    ok(res, "HR paid members sheet imported successfully.", data);
  } catch (e) { next(e); }
};

export const create_member = async (req, res, next) => {
  try {
const member = await HrPaidMember.create({ ...req.body, importedBy: res.user._id });
    ok(res, "Paid member added.", member, 201);
  } catch (e) {
    //---Duplicate Key Error---
    if (e.code === 11000)
      return res.status(409).json({ success: false, message: "Email already exists", code: "DUPLICATE_EMAIL" });
    next(e);
  }
};

export const list_members = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, track, claimed, search } = req.queryValidated || req.query;
    const filter = {};
    if (track) filter.track = track;
    if (claimed === "true") filter.claimedByUserId = { $ne: null };
    if (claimed === "false") filter.claimedByUserId = null;
    if (search) {
      const s = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // escape regex
      filter.$or = [{ email: new RegExp(s, "i") }, { name: new RegExp(s, "i") }];
    }
    const [items, total] = await Promise.all([
      HrPaidMember.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(+limit),
      HrPaidMember.countDocuments(filter),
    ]);
    ok(res, "Paid members fetched.", items, 200,
      { page: +page, limit: +limit, total, totalPages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
};

export const update_member = async (req, res, next) => {
  try {
    const member = await HrPaidMember.findById(req.params.id);
    if (!member) return res.status(404).json({ success: false, message: "Not found", code: "NOT_FOUND" });
    if (member.claimedByUserId && req.body.email && req.body.email !== member.email)
      return res.status(409).json({ success: false, message: "Cannot change email of a claimed member", code: "ALREADY_CLAIMED" });
    Object.assign(member, req.body);
    await member.save();
    ok(res, "Paid member updated.", member);
  } catch (e) {
    if (e.code === 11000)
      return res.status(409).json({ success: false, message: "Email already exists", code: "DUPLICATE_EMAIL" });
    next(e);
  }
};

export const delete_member = async (req, res, next) => {
  try {
    const member = await HrPaidMember.findById(req.params.id);
    if (!member) return res.status(404).json({ success: false, message: "Not found", code: "NOT_FOUND" });
    if (member.claimedByUserId)
      return res.status(409).json({ success: false, message: "Member already has a ticket; revoke it first", code: "ALREADY_CLAIMED" });
    await member.deleteOne();
    ok(res, "Paid member deleted.", null);
  } catch (e) { next(e); }
};

export const sync_members = async (req, res, next) => {
  try {
    const data = await sync_hr_members();
    ok(res, "Sync completed.", data);
  } catch (e) { next(e); }
};