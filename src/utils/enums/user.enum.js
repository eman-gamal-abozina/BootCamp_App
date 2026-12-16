const role_enum = Object.freeze({
  HEAD: "head",
  CORE: "core",
  USER: "user",
});

const gender_enum = Object.freeze({
  MALE: "male",
  FEMALE: "female",
  NONE: "",
});

const track_enum = {
  frontend: "frontend",
  backend: "backend",
  flutter: "flutter",
  uiux: "UI/UX",
  datascience: "datascience",
  cybersecurity: "cybersecurity",
};

const enrollment_type_enum = {
  first_week: "first_week",
  second_week: "second_week",
  both_weeks: "both_weeks",
};

export default {
  role_enum,
  gender_enum,
  track_enum,
  enrollment_type_enum
};