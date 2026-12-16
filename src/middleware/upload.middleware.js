import multer from "multer";

const ALLOWED_MIME = [
  "text/csv",
  "application/vnd.ms-excel", //csv
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", //xlsx
];

export const upload_sheet = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok =
      ALLOWED_MIME.includes(file.mimetype) &&
      /\.(csv|xlsx)$/i.test(file.originalname);
    cb(
      ok
        ? null
        : Object.assign(new Error("Only .xlsx or .csv files are allowed"), {
            status: 400,
          }),
      ok,
    );
  },
});


const avatarMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const upload_avatar = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },

  fileFilter: (req, file, valid) => {
    const validMimeType = avatarMimeTypes.has(file.mimetype);
    const validExtension = /\.(jpe?g|png|webp)$/i.test(file.originalname);

    if (!validMimeType || !validExtension) {
      const error = new Error("Avatar must be a JPG, PNG, or WEBP image");
      error.statusCode = 400;
      error.code = "INVALID_IMAGE_TYPE";
      return valid(error);
    }

    valid(null, true);
  },
});