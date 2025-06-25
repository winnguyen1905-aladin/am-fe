import React, { useState, useEffect } from "react";
import "./activityDetail.css";

const ParticipationStatus = {
  UNVERIFIED: "UNVERIFIED",
  VERIFIED: "VERIFIED",
  REJECTED: "REJECTED",
};

interface ActivitySchedule {
  id: number;
  activity_description: string;
  location: string;
  start_time: string;
  end_time: string;
}

interface Activity {
  id: number;
  activity_name: string;
  description: string;
  activity_category: string;
  start_date: string;
  end_date: string;
  activity_venue: string;
  activity_status: string;
  current_participants: number;
  capacity_limit: number;
  activity_schedules: ActivitySchedule[];
}

interface Participant {
  id: number;
  participant_name: string;
  identify_code: string;
  participation_role: string;
  participation_status: string;
}

// Custom Icons
const CloseIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const ScheduleIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const LocationIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

// Custom Chip component
const Chip = ({ 
  label, 
  variant = "filled", 
  color = "default", 
  size = "medium",
  className = ""
}: {
  label: string;
  variant?: "filled" | "outlined";
  color?: "success" | "warning" | "error" | "default" | "primary";
  size?: "small" | "medium";
  className?: string;
}) => {
  const baseClasses = "inline-flex items-center rounded-full font-medium";
  const sizeClasses = size === "small" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm";
  
  const colorClasses = {
    success: variant === "outlined" 
      ? "border border-green-500 text-green-700 bg-green-50" 
      : "bg-green-100 text-green-800",
    warning: variant === "outlined"
      ? "border border-yellow-500 text-yellow-700 bg-yellow-50"
      : "bg-yellow-100 text-yellow-800",
    error: variant === "outlined"
      ? "border border-red-500 text-red-700 bg-red-50"
      : "bg-red-100 text-red-800",
    primary: variant === "outlined"
      ? "border border-blue-500 text-blue-700 bg-blue-50"
      : "bg-blue-100 text-blue-800",
    default: variant === "outlined"
      ? "border border-gray-300 text-gray-700 bg-gray-50"
      : "bg-gray-100 text-gray-800"
  };

  return (
    <span className={`${baseClasses} ${sizeClasses} ${colorClasses[color]} ${className}`}>
      {label}
    </span>
  );
};

// Custom Pagination component
const Pagination = ({ 
  currentPage, 
  totalPages, 
  onPageChange 
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) => {
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    if (totalPages <= 5) return i + 1;
    if (currentPage <= 3) return i + 1;
    if (currentPage >= totalPages - 2) return totalPages - 4 + i;
    return currentPage - 2 + i;
  });
  
  return (
    <div className="flex items-center space-x-1">
      <button
        onClick={() => onPageChange(1)}
        disabled={currentPage === 1}
        className="px-3 py-1.5 text-sm rounded-md bg-gray-200 text-gray-900 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        First
      </button>
      
      {pages.map(page => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`px-3 py-1.5 text-sm rounded-md ${
            page === currentPage 
              ? "bg-blue-600 text-white" 
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          {page}
        </button>
      ))}
      
      <button
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 text-sm rounded-md bg-gray-200 text-gray-900 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Last
      </button>
    </div>
  );
};

const ActivityParticipantManagement = ({
  activityId,
  open = true,
  onClose,
}: {
  activityId: number;
  open: boolean;
  onClose: () => void;
}) => {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [page, setPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [filters, setFilters] = useState({
    participationStatus: "",
    search: "",
  });

  const fetchActivity = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(
        `http://localhost:8080/activities/${activityId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      if (data.status_code === 200) {
        setActivity(data.data);
      }
    } catch (error) {
      console.error("Error fetching activity:", error);
    }
  };

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("access_token");
      let queryString = `activityId=${activityId}&page=${page}&size=10`;

      if (filters.participationStatus) {
        queryString += `&participationStatus=${filters.participationStatus}`;
      }
      if (filters.search) {
        queryString += `&search=${encodeURIComponent(filters.search)}`;
      }

      const response = await fetch(
        `http://localhost:8080/participants?${queryString}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setParticipants(data.data.results);
        setTotalPages(data.data.total_pages);
      }
    } catch (error) {
      console.error("Error fetching participants:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activityId) {
      fetchActivity();
      fetchParticipants();
    }
  }, [activityId, page, filters]);

  const handleVerify = async (participantId: number) => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(
        `http://localhost:8080/participants/${participantId}/verify`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchParticipants();
      }
    } catch (error) {
      console.error("Error verifying participant:", error);
    }
  };

  const handleReject = async (participantId: number) => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(
        `http://localhost:8080/participants/${participantId}/reject`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchParticipants();
      }
    } catch (error) {
      console.error("Error rejecting participant:", error);
    }
  };

  const getStatusColor = (status: string): "success" | "warning" | "error" | "default" => {
    switch (status) {
      case "VERIFIED":
        return "success";
      case "UNVERIFIED":
        return "warning";
      case "REJECTED":
        return "error";
      default:
        return "default";
    }
  };

  const getActivityStatusClass = (status: string) => {
    switch (status) {
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800";
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "PUBLISHED":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getScheduleStatus = (schedule: ActivitySchedule) => {
    const now = new Date();
    const start = new Date(schedule.start_time);
    const end = new Date(schedule.end_time);

    if (now < start) return "UPCOMING";
    if (now >= start && now <= end) return "IN_PROGRESS";
    return "FINISHED";
  };

  const getScheduleStatusColor = (status: string) => {
    switch (status) {
      case "IN_PROGRESS":
        return "text-blue-600";
      case "FINISHED":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  if (!open) return null;

  if (!activity) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="flex justify-center items-center min-h-[200px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 pt-16">
      <div className="bg-white rounded-lg w-full max-w-6xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">
              {activity?.activity_name || "Participant Management"}
            </h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="activity-detail">
            {/* Activity Header */}
            <div className="detail-header mb-6">
              <div className="header-content">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  {activity.activity_name}
                </h1>
                <div className="status-wrapper">
                  <Chip
                    label={
                      activity.activity_status
                        ? activity.activity_status.replace(/_/g, " ")
                        : "UNKNOWN"
                    }
                    className={`text-sm px-4 py-2 ${getActivityStatusClass(
                      activity.activity_status || ""
                    )}`}
                  />
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="w-full mb-6">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                  <button
                    onClick={() => setActiveTab(0)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 0
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Activity Details
                  </button>
                  <button
                    onClick={() => setActiveTab(1)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 1
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Participants ({participants.length})
                  </button>
                </nav>
              </div>
            </div>

            {/* Tab Content */}
            <div className="tab-content mt-4">
              {activeTab === 0 ? (
                <div className="main-info">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Activity Information
                  </h3>
                  <div className="border-b border-gray-200 mb-6"></div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-6">
                    <div className="col-span-1 sm:col-span-2 md:col-span-3">
                      <div className="info-item">
                        <h4 className="text-sm font-medium text-gray-500 mb-2">
                          Description:
                        </h4>
                        <p className="text-base text-gray-900">
                          {activity.description || "No description provided"}
                        </p>
                      </div>
                    </div>

                    <div className="info-item">
                      <h4 className="text-sm font-medium text-gray-500 mb-2">
                        Category:
                      </h4>
                      <Chip
                        label={
                          activity.activity_category
                            ? activity.activity_category.replace(/_/g, " ")
                            : "UNKNOWN"
                        }
                        variant="outlined"
                        color="primary"
                        size="small"
                      />
                    </div>

                    <div className="info-item">
                      <h4 className="text-sm font-medium text-gray-500 mb-2">
                        Start Date:
                      </h4>
                      <p className="text-base text-gray-900">
                        {new Date(activity.start_date).toLocaleString()}
                      </p>
                    </div>

                    <div className="info-item">
                      <h4 className="text-sm font-medium text-gray-500 mb-2">
                        End Date:
                      </h4>
                      <p className="text-base text-gray-900">
                        {new Date(activity.end_date).toLocaleString()}
                      </p>
                    </div>

                    <div className="info-item">
                      <h4 className="text-sm font-medium text-gray-500 mb-2">
                        Venue:
                      </h4>
                      <p className="text-base text-gray-900">
                        {activity.activity_venue || "Not specified"}
                      </p>
                    </div>

                    <div className="info-item">
                      <h4 className="text-sm font-medium text-gray-500 mb-2">
                        Capacity:
                      </h4>
                      <div className="flex items-center space-x-2">
                        <span className="text-base text-gray-900">
                          {activity.current_participants} / {activity.capacity_limit}
                        </span>
                        <div className="flex-1">
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600"
                              style={{
                                width: `${
                                  (activity.current_participants / activity.capacity_limit) * 100
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Schedule Section */}
                  {activity.activity_schedules?.length > 0 && (
                    <div className="col-span-1 sm:col-span-2 md:col-span-3 mt-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Schedule
                      </h3>
                      <div className="border-b border-gray-200 mb-4"></div>
                      <div className="space-y-4">
                        {activity.activity_schedules.map((schedule, index) => {
                          const status = getScheduleStatus(schedule);
                          const isCurrent = status === "IN_PROGRESS";

                          return (
                            <div
                              key={schedule.id || index}
                              className={`bg-white rounded-lg border ${
                                isCurrent ? "border-blue-200 shadow-md" : "border-gray-200"
                              } p-4 ${
                                isCurrent ? "bg-blue-50" : ""
                              }`}
                              style={{
                                borderLeft: isCurrent
                                  ? "4px solid rgb(37, 99, 235)"
                                  : "4px solid transparent",
                              }}
                            >
                              <div className="flex items-start space-x-4">
                                <div className={`mt-1 ${getScheduleStatusColor(status)}`}>
                                  <ScheduleIcon />
                                </div>
                                <div className="flex-1">
                                  <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-medium text-gray-900">
                                      {schedule.activity_description || "Session"}
                                    </h4>
                                    <Chip
                                      label={status.replace("_", " ")}
                                      size="small"
                                      color={isCurrent ? "primary" : "default"}
                                      className="font-medium"
                                    />
                                  </div>

                                  <div className="flex items-center space-x-2 mb-2 text-gray-600">
                                    <LocationIcon />
                                    <span className="text-sm">
                                      {schedule.location || "Location not specified"}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap gap-4 mt-3">
                                    <div>
                                      <p className="text-xs text-gray-500 uppercase tracking-wide">
                                        Start Time
                                      </p>
                                      <p className="text-sm text-gray-900">
                                        {new Date(schedule.start_time).toLocaleString()}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-gray-500 uppercase tracking-wide">
                                        End Time
                                      </p>
                                      <p className="text-sm text-gray-900">
                                        {new Date(schedule.end_time).toLocaleString()}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="participants-section mt-4">
                  <div className="flex justify-between mb-4">
                    <select
                      value={filters.participationStatus}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          participationStatus: e.target.value,
                        })
                      }
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[200px]"
                    >
                      <option value="">All Status</option>
                      {Object.values(ParticipationStatus).map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0) + status.slice(1).toLowerCase()}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={filters.search}
                      onChange={(e) =>
                        setFilters({ ...filters, search: e.target.value })
                      }
                      placeholder="Search participants..."
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[200px]"
                    />
                  </div>

                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Student Code
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Role
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                          <tr>
                            <td colSpan={4} className="px-6 py-4 text-center">
                              <div className="flex justify-center">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                              </div>
                            </td>
                          </tr>
                        ) : participants.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                              No participants found
                            </td>
                          </tr>
                        ) : (
                          participants.map((participant) => (
                            <tr key={participant.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {participant.participant_name}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {participant.identify_code}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {participant.participation_role}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <Chip
                                  label={participant.participation_status}
                                  color={getStatusColor(participant.participation_status)}
                                  size="small"
                                />
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-center mt-4">
                    <Pagination
                      currentPage={page + 1}
                      totalPages={totalPages}
                      onPageChange={(newPage) => setPage(newPage - 1)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityParticipantManagement;
