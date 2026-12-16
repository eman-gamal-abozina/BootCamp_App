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
