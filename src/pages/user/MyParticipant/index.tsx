import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AccessTime as AccessTimeIcon,
  LocationOn as LocationOnIcon,
  Event as EventIcon,
  ErrorOutline as ErrorOutlineIcon,
  EventBusy as EventBusyIcon,
} from "@mui/icons-material";

// Custom Chip component
const Chip = ({ 
  label, 
  color = "default", 
  size = "medium",
  className = ""
}: {
  label: string;
  color?: "success" | "warning" | "error" | "default" | "primary";
  size?: "small" | "medium";
  className?: string;
}) => {
  const sizeClasses = size === "small" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm";
  
  const colorClasses = {
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    error: "bg-red-100 text-red-800",
    primary: "bg-blue-100 text-blue-800",
    default: "bg-gray-100 text-gray-800"
  };

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClasses} ${colorClasses[color]} ${className}`}>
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

const MyParticipant: React.FC = () => {
  const [participants, setParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>(null);

  const [filters, setFilters] = useState({
    page: 1,
    size: 6,
    participantRole: "PARTICIPANT",
    participantStatus: "",
    registeredBefore: "",
    sort: "registeredAt,desc",
    registeredAfter: "",
  });

  const [totalPages, setTotalPages] = useState<number>(1);
  const pageSizeOptions = [5, 10, 15, 20];
  const navigate = useNavigate();

  useEffect(() => {
    fetchParticipants();
  }, [filters]);

  const fetchParticipants = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("access_token");
      const queryParams = new URLSearchParams({
        page: String(filters.page),
        size: String(filters.size),
        participantRole: filters.participantRole,
        participantStatus: filters.participantStatus,
        sort: filters.sort,
        registeredAfter: filters.registeredAfter
          ? new Date(filters.registeredAfter).toISOString()
          : "",
        registeredBefore: filters.registeredBefore
          ? new Date(filters.registeredBefore).toISOString()
          : "",
      }).toString();
      
      const response = await fetch(
        `http://localhost:8080/participants?${queryParams}`,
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
        const transformedResults = data.data.results.map((item: any) => ({
          id: item.id,
          activityName: item.activity_name,
          activityCategory: item.activity_category,
          activityVenue: item.activity_venue,
          startDate: item.start_date,
          endDate: item.end_date,
          registrationTime: item.registration_time,
          activityStatus: item.activity_status,
          participationStatus: item.participation_status,
          participationRole: item.participation_role,
          activity_id: item.activity_id,
        }));
        setParticipants(transformedResults);
        setTotalPages(data.data.total_pages);
      } else {
        setError(data.message || "Failed to fetch participants");
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  const handlePageSizeChange = (newSize: number) => {
    setFilters((prev) => ({ ...prev, size: newSize, page: 1 }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatRegistrationDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Registered today";
    if (diffDays === 1) return "Registered yesterday";
    if (diffDays < 7) return `Registered ${diffDays} days ago`;
    return `Registered on ${new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "WAITING_TO_START":
        return "bg-amber-100 text-amber-800";
      case "IN_PROGRESS":
        return "bg-emerald-100 text-emerald-800";
      case "COMPLETED":
        return "bg-sky-100 text-sky-800";
      case "CANCELLED":
        return "bg-rose-100 text-rose-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  const getParticipationStatusColor = (status: string) => {
    switch (status) {
      case "VERIFIED":
        return "bg-green-100 text-green-800";
      case "UNVERIFIED":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "PARTICIPANT":
        return "bg-blue-100 text-blue-800";
      case "CONTRIBUTOR":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getCategoryStyle = (category: string) => {
    switch (category) {
      case "THIRD_PARTY":
        return "bg-purple-100 text-purple-800";
      case "UNIVERSITY":
        return "bg-cyan-100 text-cyan-800";
      case "DEPARTMENT":
        return "bg-emerald-100 text-emerald-800";
      case "STUDENT_ORGANIZATION":
        return "bg-pink-100 text-pink-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleActivityClick = (activityId: number) => {
    navigate(`/activities/${activityId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <header className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
            My Participant
          </h1>
          <p className="mt-2 text-lg text-slate-600">
            View and manage your participation in activities
          </p>
        </header>

        {/* Happening Activities Section */}
        <div className="bg-white rounded-xl shadow-md border border-slate-100 p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              My Active Activities
            </h2>
            <button
              onClick={() => navigate('/activities')}
              className="px-4 py-2 text-sm border border-blue-600 text-blue-600 rounded-md hover:bg-blue-50 transition-colors"
            >
              View All Activities
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {participants
              .filter(participant => participant.activityStatus === 'IN_PROGRESS')
              .slice(0, 3)
              .map((participant) => (
                <div
                  key={participant.id}
                  onClick={() => handleActivityClick(participant.activity_id)}
                  className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 cursor-pointer hover:shadow-md transition-all duration-300"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 line-clamp-1">
                        {participant.activityName}
                      </h3>
                      <div className="mt-2 flex items-center text-sm text-slate-600">
                        <AccessTimeIcon className="h-4 w-4 mr-1" />
                        <span>{formatRegistrationDate(participant.registrationTime)}</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-800">
                      In Progress
                    </span>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center text-sm text-slate-600">
                      <LocationOnIcon className="h-4 w-4 mr-1" />
                      <span className="line-clamp-1">{participant.activityVenue}</span>
                    </div>
                    <div className="flex items-center text-sm text-slate-600">
                      <EventIcon className="h-4 w-4 mr-1" />
                      <span>Ends {formatDate(participant.endDate)}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getParticipationStatusColor(participant.participationStatus)}`}>
                      {participant.participationStatus.replace(/_/g, " ")}
                    </span>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getCategoryStyle(participant.activityCategory)}`}>
                      {participant.activityCategory.replace(/_/g, " ")}
                    </span>
                  </div>
                  {participant.participationRole === "CONTRIBUTOR" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/admin/activities/${participant.activity_id}/participants`);
                      }}
                      className="mt-2 w-full px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Manage Participants
                    </button>
                  )}
                </div>
              ))}
            {participants.filter(participant => participant.activityStatus === 'IN_PROGRESS').length === 0 && (
              <div className="col-span-full text-center py-8">
                <EventBusyIcon className="mx-auto h-12 w-12 text-slate-400" />
                <h3 className="mt-2 text-sm font-medium text-slate-900">No active activities</h3>
                <p className="mt-1 text-sm text-slate-500">
                  You are not currently participating in any active activities.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Existing filter form */}
        <div className="bg-white rounded-xl shadow-md border border-slate-100 p-6 mb-6">
          <div className="flex flex-wrap gap-4">
            <div className="min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
              <select
                name="sort"
                value={filters.sort}
                onChange={(e) => handleFilterChange("sort", e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="registeredAt,desc">Latest Registration</option>
                <option value="registeredAt,asc">Earliest Registration</option>
                <option value="activityName,asc">Activity Name A-Z</option>
                <option value="activityName,desc">Activity Name Z-A</option>
              </select>
            </div>
            
            <div className="min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select
                name="participantRole"
                value={filters.participantRole}
                onChange={(e) => handleFilterChange("participantRole", e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="PARTICIPANT">Participant</option>
                <option value="CONTRIBUTOR">Contributor</option>
              </select>
            </div>
            
            <div className="min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                name="participantStatus"
                value={filters.participantStatus}
                onChange={(e) => handleFilterChange("participantStatus", e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="VERIFIED">Verified</option>
                <option value="UNVERIFIED">Unverified</option>
              </select>
            </div>
            
            <div className="min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">Registered After</label>
              <input
                type="datetime-local"
                name="registeredAfter"
                value={filters.registeredAfter}
                onChange={(e) => handleFilterChange("registeredAfter", e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div className="min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">Registered Before</label>
              <input
                type="datetime-local"
                name="registeredBefore"
                value={filters.registeredBefore}
                onChange={(e) => handleFilterChange("registeredBefore", e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-slate-600 text-lg">Loading participants...</p>
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <ErrorOutlineIcon fontSize="large" className="text-rose-600" />
            <p className="text-rose-600 text-lg font-medium">{error}</p>
            <p className="mt-2 text-slate-500">
              Please try again later or contact support.
            </p>
          </div>
        ) : participants.length === 0 ? (
          <div className="p-12 text-center">
            <EventBusyIcon fontSize="large" className="text-slate-400" />
            <p className="text-slate-600 text-lg font-medium">
              No participants found
            </p>
            <p className="mt-2 text-slate-500">
              Try adjusting your filters or check back later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {participants.map((participant) => (
              <div
                key={participant.id}
                className="group relative bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden hover:shadow-md hover:border-violet-200 transition-all duration-300 cursor-pointer"
                onClick={() => handleActivityClick(participant.activity_id)}
              >
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-slate-800 group-hover:text-violet-700 transition-colors duration-200 line-clamp-1">
                    {participant.activityName}
                  </h3>
                  <div className="mt-2 flex items-center text-sm text-slate-600">
                    <AccessTimeIcon className="h-4 w-4 mr-1" />
                    <span>{formatRegistrationDate(participant.registrationTime)}</span>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center text-sm text-slate-600">
                      <LocationOnIcon className="h-4 w-4 mr-1" />
                      <span>{participant.activityVenue}</span>
                    </div>
                    <div className="flex items-center text-sm text-slate-600">
                      <EventIcon className="h-4 w-4 mr-1" />
                      <span>
                        {formatDate(participant.startDate)} - {formatDate(participant.endDate)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(participant.activityStatus)}`}>
                      {participant.activityStatus.replace(/_/g, " ")}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getParticipationStatusColor(participant.participationStatus)}`}>
                      {participant.participationStatus.replace(/_/g, " ")}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(participant.participationRole)}`}>
                      {participant.participationRole}
                    </span>
                  </div>
                  {participant.participationRole === "CONTRIBUTOR" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/admin/activities/${participant.activity_id}/participants`);
                      }}
                      className="mt-2 px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Manage Participants
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {totalPages > 1 && (
          <div className="mt-6 flex justify-center">
            <Pagination
              currentPage={filters.page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default MyParticipant;
