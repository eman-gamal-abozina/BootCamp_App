import crypto from "crypto";

export const generateQrToken = () => crypto.randomBytes(32).toString("hex");

export const generateTicketCode = () =>
  `BC27-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;