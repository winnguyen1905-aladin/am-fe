export const ActivityStatus = {
  PENDING: "PENDING",
  PUBLISHED: "PUBLISHED",
  WAITING_TO_START: "WAITING_TO_START",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

export const ActivityCategory = {
  THIRD_PARTY: "THIRD_PARTY",
  UNIVERSITY: "UNIVERSITY",
  DEPARTMENT: "DEPARTMENT",
  STUDENT_ORGANIZATION: "STUDENT_ORGANIZATION",
};

export const ActivityAction = {
  VIEW_DETAILS: "VIEW_DETAILS",
  VIEW_PARTICIPANTS: "VIEW_PARTICIPANTS",
  VIEW_STATISTICS: "VIEW_STATISTICS",
  EDIT: "EDIT",
  DELETE: "DELETE",
  PUBLISH: "PUBLISH",
  CANCEL: "CANCEL",
};

export const SortFields = {
  START_DATE: "startDate",
  END_DATE: "endDate",
  ACTIVITY_NAME: "activityName",
  ACTIVITY_STATUS: "activityStatus",
  ACTIVITY_CATEGORY: "activityCategory",
};

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
