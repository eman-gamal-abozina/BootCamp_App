export const audit_target_enum = Object.freeze({
  USER: "user",
  STUDENT: "student",
  ENROLLMENT: "enrollment",
  TICKET: "ticket",
  ATTENDANCE: "attendance",
  EVENT: "event",
  HR_MEMBER: "hr_member",
  SYSTEM: "system",
});

export const audit_action_enum = Object.freeze({
  CHANGE_ROLE: "change_role",
  DISABLE_USER: "disable_user",
  ENABLE_USER: "enable_user",
  DELETE_USER: "delete_user",
  RESTORE_USER: "restore_user",
  DELETE_STUDENT: "delete_student",
  IMPORT_HR_SHEET: "import_hr_sheet",
  GENERATE_TICKET: "generate_ticket",
  REGENERATE_QR: "regenerate_qr",
  UPDATE_ATTENDANCE: "update_attendance",
  CLEANUP_ATTENDANCE: "cleanup_attendance",
  DELETE_ATTENDANCE :"delete_attendance",
  TOGGLE_MAINTENANCE: "toggle_maintenance",
});