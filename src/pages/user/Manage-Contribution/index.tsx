import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ActivityParticipantManagement from "../Participant-Management/ActivityParticipantManagement";
import CloseIcon from '@mui/icons-material/Close';

const ActivityStatus = {
  PUBLISHED: "PUBLISHED",
  WAITING_TO_START: "WAITING_TO_START",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

const ActivityCategory = {
  THIRD_PARTY: "THIRD_PARTY",
  UNIVERSITY: "UNIVERSITY",
  DEPARTMENT: "DEPARTMENT",
  STUDENT_ORGANIZATION: "STUDENT_ORGANIZATION",
};

const SortFields = {
  START_DATE: "startDate",
  ACTIVITY_NAME: "activityName",
  ACTIVITY_STATUS: "activityStatus",
  ACTIVITY_CATEGORY: "activityCategory",
};

// Custom Chip component
const Chip = ({ 
  label, 
  color = "default", 
  size = "small",
  variant = "filled",
  onClick,
  className = ""
}: {
  label: string;
  color?: "info" | "warning" | "primary" | "success" | "error" | "secondary" | "default";
  size?: "small" | "medium";
  variant?: "filled" | "outlined";
  onClick?: () => void;
  className?: string;
}) => {
  const sizeClasses = size === "small" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";
  
  const colorClasses = {
    info: variant === "outlined" ? "border border-blue-300 text-blue-700" : "bg-blue-100 text-blue-800",
    warning: variant === "outlined" ? "border border-yellow-300 text-yellow-700" : "bg-yellow-100 text-yellow-800",
    primary: variant === "outlined" ? "border border-indigo-300 text-indigo-700" : "bg-indigo-100 text-indigo-800",
    success: variant === "outlined" ? "border border-green-300 text-green-700" : "bg-green-100 text-green-800",
    error: variant === "outlined" ? "border border-red-300 text-red-700" : "bg-red-100 text-red-800",
    secondary: variant === "outlined" ? "border border-purple-300 text-purple-700" : "bg-purple-100 text-purple-800",
    default: variant === "outlined" ? "border border-gray-300 text-gray-700" : "bg-gray-100 text-gray-800"
  };

  return (
    <span 
      onClick={onClick}
      className={`inline-flex items-center rounded-full font-medium ${sizeClasses} ${colorClasses[color]} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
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

const MyContributorActivity: React.FC = () => {
  const navigate = useNavigate();
  const { activityId } = useParams();
  const [selectedActivityId, setSelectedActivityId] = useState<number | null>(null);
  const [showParticipantModal, setShowParticipantModal] = useState<boolean>(false);
  const [activities, setActivities] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    size: 10,
    totalPages: 0,
  });
  const pageSizeOptions = [5, 10, 15, 20];
  const [filters, setFilters] = useState({
    status: "",
    category: "",
  });
  const [sorting, setSorting] = useState({
    field: SortFields.START_DATE,
    direction: "desc",
  });

  const handleSortChange = (field: string) => {
    setSorting((prev) => ({
      field,
      direction: prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const fetchActivities = async () => {
    try {
      const token = localStorage.getItem("access_token");
      let queryString = `page=${pagination.page - 1}&size=${pagination.size}&sort=${sorting.field},${sorting.direction}`;

      if (filters.status) {
        queryString += `&activity_status=${filters.status}`;
      }
      if (filters.category) {
        queryString += `&activity_category=${filters.category}`;
      }

      const response = await fetch(
        `http://localhost:8080/activities/my-contributor?${queryString}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();
      if (data.status_code === 200) {
        setActivities(data.data.results);
        setPagination(prev => ({ ...prev, totalPages: data.data.total_pages }));
      }
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [pagination.page, pagination.size, filters, sorting]);

  const handlePageChange = (value: number) => {
    setPagination(prev => ({ ...prev, page: value }));
  };

  const handleFilterChange = (field: string) => (value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageSizeChange = (value: number) => {
    setPagination(prev => ({ 
      ...prev, 
      size: value, 
      page: 1
    })); 
  };

  const handleEdit = (activityId: number) => {
    navigate(`/admin/activities/${activityId}/edit`);
  };

  const handleRemove = async (activityId: number) => {
    if (window.confirm("Are you sure you want to remove this activity?")) {
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(
          `http://localhost:8080/activities/${activityId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response.ok) {
          setActivities(activities.filter((activity) => activity.id !== activityId));
        }
      } catch (error) {
        console.error("Error removing activity:", error);
      }
    }
  };

  const getStatusColor = (status: string): "info" | "warning" | "primary" | "success" | "error" | "default" => {
    switch (status) {
      case "PUBLISHED":
        return "info";
      case "WAITING_TO_START":
        return "warning";
      case "IN_PROGRESS":
        return "primary";
      case "COMPLETED":
        return "success";
      case "CANCELLED":
        return "error";
      default:
        return "default";
    }
  };

  const getCategoryColor = (category: string): "secondary" | "primary" | "info" | "success" | "default" => {
    switch (category) {
      case "THIRD_PARTY":
        return "secondary";
      case "UNIVERSITY":
        return "primary";
      case "DEPARTMENT":
        return "info";
      case "STUDENT_ORGANIZATION":
        return "success";
      default:
        return "default";
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleString();
  };

  const handleRowClick = (activityId: number) => {
    navigate(`/activity/${activityId}/verify`);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        My Contribution
      </h1>

      <div className="mb-6 flex gap-4 flex-wrap">
        <select
          value={filters.status}
          onChange={(e) => handleFilterChange("status")(e.target.value)}
          className="min-w-[200px] border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Status</option>
          {Object.values(ActivityStatus).map((status) => (
            <option key={status} value={status}>
              {status.replace(/_/g, " ")}
            </option>
          ))}
        </select>

        <select
          value={filters.category}
          onChange={(e) => handleFilterChange("category")(e.target.value)}
          className="min-w-[200px] border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Categories</option>
          {Object.values(ActivityCategory).map((category) => (
            <option key={category} value={category}>
              {category.replace(/_/g, " ")}
            </option>
          ))}
        </select>

        <select
          value={sorting.field}
          onChange={(e) => handleSortChange(e.target.value)}
          className="min-w-[200px] border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value={SortFields.START_DATE}>Sort by Date</option>
          <option value={SortFields.ACTIVITY_NAME}>Sort by Name</option>
          <option value={SortFields.ACTIVITY_STATUS}>Sort by Status</option>
          <option value={SortFields.ACTIVITY_CATEGORY}>Sort by Category</option>
        </select>

        <Chip
          label={sorting.direction === "asc" ? "↑ Ascending" : "↓ Descending"}
          color="default"
          size="small"
          onClick={() => handleSortChange(sorting.field)}
          className="cursor-pointer"
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Venue</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">End Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manage Participant</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {activities.map((activity) => (
              <tr 
                key={activity.id}
                onClick={() => handleRowClick(activity.id)}
                className="cursor-pointer hover:bg-gray-50"
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{activity.id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{activity.activity_name}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Chip
                    label={activity.activity_category.replace(/_/g, " ")}
                    color={getCategoryColor(activity.activity_category)}
                    size="small"
                    variant="outlined"
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{activity.activity_venue}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatDate(activity.start_date)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatDate(activity.end_date)}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Chip
                    label={activity.activity_status.replace(/_/g, " ")}
                    color={getStatusColor(activity.activity_status)}
                    size="small"
                    className={`${
                      ['IN_PROGRESS', 'PUBLISHED'].includes(activity.activity_status) 
                        ? 'font-bold text-sm shadow-sm' 
                        : ''
                    }`}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {activity.current_participants}/{activity.capacity_limit}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedActivityId(activity.id);
                      setShowParticipantModal(true);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
                  >
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex justify-between items-center">
        <div>
          <select
            value={pagination.size}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {pageSizeOptions.map((sizeOption) => (
              <option key={sizeOption} value={sizeOption}>
                {sizeOption} per page
              </option>
            ))}
          </select>
        </div>
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Participant Management Modal */}
      {showParticipantModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-[90%] max-w-[1200px] max-h-[90vh] overflow-auto shadow-2xl">
            <div className="sticky top-0 bg-white z-10 p-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold">Participant Management</h2>
              <button
                onClick={() => setShowParticipantModal(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="p-6">
              {selectedActivityId && (
                <ActivityParticipantManagement
                  activityId={selectedActivityId}
                  open={true}
                  onClose={() => setShowParticipantModal(false)}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyContributorActivity;
