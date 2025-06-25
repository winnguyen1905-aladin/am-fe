import { ActivityStatus, ActivityAction, ActivityCategory } from './constants';

export const formatDate = (dateString: string) => {
  if (!dateString) return "";
  // Consider using a more robust date formatting library if complex formatting is needed
  return new Date(dateString).toLocaleDateString();
};

export const getStatusColor = (status: string): 'warning' | 'info' | 'primary' | 'success' | 'error' | 'default' => {
  switch (status) {
    case ActivityStatus.PENDING:
      return "warning"; // MUI Chip color prop
    case ActivityStatus.PUBLISHED:
      return "info";
    case ActivityStatus.IN_PROGRESS:
      return "primary";
    case ActivityStatus.WAITING_TO_START:
      return "warning";
    case ActivityStatus.COMPLETED:
      return "success";
    case ActivityStatus.CANCELLED:
      return "error";
    default:
      return "default";
  }
};

export const getCategoryColor = (category: string): 'secondary' | 'primary' | 'info' | 'success' | 'default' => {
  switch (category) {
    case ActivityCategory.THIRD_PARTY:
      return "secondary";
    case ActivityCategory.UNIVERSITY:
      return "primary";
    case ActivityCategory.DEPARTMENT:
      return "info";
    case ActivityCategory.STUDENT_ORGANIZATION:
      return "success";
    default:
      return "default";
  }
};

export const getAvailableActions = (status: string) => {
  const actions = [];

  // Common actions
  if (status !== ActivityStatus.PENDING) {
    actions.push(ActivityAction.VIEW_DETAILS);
    actions.push(ActivityAction.VIEW_PARTICIPANTS);
    actions.push(ActivityAction.VIEW_STATISTICS);
  }

  switch (status) {
    case ActivityStatus.PENDING:
      actions.push(ActivityAction.EDIT);
      actions.push(ActivityAction.DELETE);
      actions.push(ActivityAction.PUBLISH);
      break;
    case ActivityStatus.PUBLISHED:
      actions.push(ActivityAction.EDIT); // Or a more limited 'Update Details' action
      actions.push(ActivityAction.CANCEL);
      break;
    case ActivityStatus.WAITING_TO_START:
      actions.push(ActivityAction.CANCEL);
      break;
    case ActivityStatus.IN_PROGRESS:
      // Usually no actions available during this state
      break;
    case ActivityStatus.COMPLETED:
      // View-only actions already added above
      break;
    case ActivityStatus.CANCELLED:
      actions.push(ActivityAction.DELETE);
      break;
    default:
      break;
  }

  return actions;
};

export const fetchWithAuth = async (url: string, options: any = {}) => {
  const token = localStorage.getItem("access_token");
  const defaultHeaders = {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    // Attempt to parse error, but provide a fallback if parsing fails or message is not present
    let errorMessage = "Something went wrong";
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch (e) {
      // If response is not JSON or error parsing fails
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }
  
  // Handle cases where response might be empty (e.g., 204 No Content)
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.indexOf("application/json") !== -1) {
    return response.json();
  }
  return response.text(); // Or handle as appropriate for non-JSON responses
};
