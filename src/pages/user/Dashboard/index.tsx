import React, { useEffect, useState } from "react";
"use client";

import { useNavigate, useLocation } from "react-router-dom";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import {
  FaSignOutAlt,
  FaCalendar,
  FaCalendarTimes,
  FaClock,
  FaMapMarkerAlt,
  FaUsers,
  FaSearch,
  FaFilter,
  FaChartLine,
  FaBell,
  FaChevronDown,
} from "react-icons/fa";
import { DateTimePicker } from "@mui/x-date-pickers";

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

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>(null);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    size: 6,
  });

  const [sort, setSort] = useState({
    field: "startDate",
    direction: "desc",
  });

  const pageSizeOptions = [6, 10, 15, 20];
  const ACTIVITY_CATEGORIES = ["THIRD_PARTY", "UNIVERSITY", "STUDENT_ORGANIZATION"];

  const ACTIVITY_STATUSES = [
    "PENDING",
    "PUBLISHED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
  ];

  const [searchParams, setSearchParams] = useState<{
    activityName: string;
    activityCategory: string;
    activityStatus: string;
    organizationName: string;
    startDateFrom: Date | null;
    startDateTo: Date | null;
    endDateFrom: Date | null;
    endDateTo: Date | null;
    minAttendanceScoreUnit: string;
    maxAttendanceScoreUnit: string;
    minCapacityLimit: string;
    maxCapacityLimit: string;
    activityVenue: string;
  }>({
    activityName: "",
    activityCategory: "",
    activityStatus: "",
    organizationName: "",
    startDateFrom: null,
    startDateTo: null,
    endDateFrom: null,
    endDateTo: null,
    minAttendanceScoreUnit: "",
    maxAttendanceScoreUnit: "",
    minCapacityLimit: "",
    maxCapacityLimit: "",
    activityVenue: "",
  });

  const [showFilters, setShowFilters] = useState<boolean>(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/auth/login");
      return;
    }
    setUser(JSON.parse(userData));
    fetchActivities();
  }, [
    navigate,
    pagination.page,
    pagination.size,
    sort,
    searchParams,
  ]);

  const handleSearchParamChange = (param: string) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setSearchParams((prev) => ({
      ...prev,
      [param]: event.target.value,
    }));
  };

  const fetchActivities = async () => {
    try {
      const token = localStorage.getItem("access_token");

      // Build query parameters
      const queryParams = new URLSearchParams({
        page: (pagination.page - 1).toString(),
        size: pagination.size.toString(),
        sort: `${sort.field},${sort.direction}`,
      });

      // Add search parameters to query
      Object.entries(searchParams).forEach(([key, value]) => {
        if (value !== "" && value !== null) {
          if (value instanceof Date) {
            queryParams.append(key, value.toISOString());
          } else {
            queryParams.append(key, value.toString());
          }
        }
      });

      const response = await fetch(
        `http://localhost:8080/activities/search?${queryParams.toString()}&isApproved=true`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const data = await response.json();
      console.log('API Response:', data);
      
      if (data.status_code === 200 && data.data) {
        // Transform response data from snake_case to camelCase
        const transformedActivities = data.data.results?.map((activity: any) => ({
          id: activity.id,
          activityName: activity.activity_name,
          description: activity.description,
          startDate: activity.start_date,
          endDate: activity.end_date,
          activityVenue: activity.activity_venue,
          activityStatus: activity.activity_status,
          activityCategory: activity.activity_category,
          current_participants: activity.current_participants,
          capacity_limit: activity.capacity_limit,
        })) || [];
        
        setActivities(transformedActivities);
        setPagination(prev => ({
          ...prev,
          totalPages: data.data.total_pages || 1,
        }));
      } else {
        console.error('Error in response:', data);
        setError(data.message || "Failed to fetch activities");
        setActivities([]);
        setPagination(prev => ({ ...prev, totalPages: 1 }));
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/auth/login");
  };

  const handlePageChange = (value: number) => {
    setPagination((prev) => ({
      ...prev,
      page: value,
    }));
  };

  const handleSortChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const [field, direction] = event.target.value.split(",");
    setSort({ field, direction });
  };

  const handlePageSizeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = Number(event.target.value);
    setPagination((prev) => ({
      ...prev,
      size: newSize,
      page: 1,
    }));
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "border-orange-500 text-orange-500 bg-orange-50 dark:bg-orange-900 dark:text-orange-300";
      case "PUBLISHED":
        return "border-cyan-500 text-cyan-500 bg-cyan-50 dark:bg-cyan-900 dark:text-cyan-300";
      case "IN_PROGRESS":
        return "border-yellow-500 text-yellow-500 bg-yellow-50 dark:bg-yellow-900 dark:text-yellow-300";
      case "COMPLETED":
        return "border-green-500 text-green-500 bg-green-50 dark:bg-green-900 dark:text-green-300";
      case "CANCELLED":
        return "border-red-500 text-red-500 bg-red-50 dark:bg-red-900 dark:text-red-300";
      default:
        return "border-gray-500 text-gray-500 bg-gray-50 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  const getCategoryStyle = (category: string) => {
    switch (category) {
      case "THIRD_PARTY":
        return "bg-purple-100 text-purple-800 border-purple-300";
      case "UNIVERSITY":
        return "bg-cyan-100 text-cyan-800 border-cyan-300";
      case "STUDENT_ORGANIZATION":
        return "bg-pink-100 text-pink-800 border-pink-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const handleActivityClick = (id: number) => {
    navigate(`/activities/${id}`);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <div className="p-6 md:p-10">
        <header className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Student Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                Welcome to your dashboard, {user?.name || "My Friend !"}
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-r from-violet-500 to-purple-500 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Active Activities</h3>
              <div className="bg-white/20 p-3 rounded-full">
                <FaCalendar className="text-white text-xl" />
              </div>
            </div>
            <p className="text-4xl font-bold">5</p>
            <p className="text-white/70 text-sm mt-2">+2 from last week</p>
          </div>

          <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Completed</h3>
              <div className="bg-white/20 p-3 rounded-full">
                <FaCalendarTimes className="text-white text-xl" />
              </div>
            </div>
            <p className="text-4xl font-bold">12</p>
            <p className="text-white/70 text-sm mt-2">+5 from last month</p>
          </div>

          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Achievements</h3>
              <div className="bg-white/20 p-3 rounded-full">
                <FaChartLine className="text-white text-xl" />
              </div>
            </div>
            <p className="text-4xl font-bold">8</p>
            <p className="text-white/70 text-sm mt-2">+3 from last month</p>
          </div>
        </div>

        <div className="mb-6 p-4 bg-gray-50 dark:bg-slate-700 shadow-sm rounded-lg">
          <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
            <div className="w-full md:w-1/2">
              <div className="bg-gradient-to-r from-green-500 via-teal-500 to-cyan-500 rounded-lg hover:scale-[1.01] transition-transform p-0.5">
                <div className="relative bg-white dark:bg-slate-700 rounded-lg">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaSearch className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search Activity Name"
                    value={searchParams.activityName}
                    onChange={handleSearchParamChange("activityName")}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                  />
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:border-slate-600 dark:hover:bg-slate-600 transition-colors w-full md:w-auto"
            >
              <FaFilter />
              {showFilters ? "Hide Filters" : "Show Filters"}
              <FaChevronDown className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <div className={`filter-form overflow-hidden transition-all duration-300 ${showFilters ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                <select
                  value={searchParams.activityCategory}
                  onChange={handleSearchParamChange("activityCategory")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                >
                  <option value="">All</option>
                  {ACTIVITY_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select
                  value={searchParams.activityStatus}
                  onChange={handleSearchParamChange("activityStatus")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                >
                  <option value="">All Statuses</option>
                  {["PUBLISHED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((status) => (
                    <option key={status} value={status}>
                      {status.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Organization</label>
                <input
                  type="text"
                  placeholder="Organization"
                  value={searchParams.organizationName}
                  onChange={handleSearchParamChange("organizationName")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Venue</label>
                <input
                  type="text"
                  placeholder="Venue"
                  value={searchParams.activityVenue}
                  onChange={handleSearchParamChange("activityVenue")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date From</label>
                <DateTimePicker
                  value={searchParams.startDateFrom}
                  onChange={(date) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      startDateFrom: date,
                    }))
                  }
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date To</label>
                <DateTimePicker
                  value={searchParams.startDateTo}
                  onChange={(date) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      startDateTo: date,
                    }))
                  }
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Min Capacity</label>
                <input
                  type="number"
                  placeholder="Min Capacity"
                  value={searchParams.minCapacityLimit}
                  onChange={handleSearchParamChange("minCapacityLimit")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Capacity</label>
                <input
                  type="number"
                  placeholder="Max Capacity"
                  value={searchParams.maxCapacityLimit}
                  onChange={handleSearchParamChange("maxCapacityLimit")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
            {error}
          </div>
        )}

        {!loading && !error && activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
            <FaCalendarTimes className="text-5xl mb-4" />
            <p className="text-xl">No activities found</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  onClick={() => handleActivityClick(activity.id)}
                  className="activity-card bg-white dark:bg-slate-700 rounded-xl shadow-md overflow-hidden cursor-pointer transform transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-gray-50 dark:hover:bg-slate-600 border border-gray-100 dark:border-slate-600"
                >
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-1">
                      {activity.activityName}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                      {activity.description}
                    </p>

                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <FaMapMarkerAlt className="text-gray-400 mt-1 flex-shrink-0" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {activity.activityVenue}
                        </span>
                      </div>

                      <div className="flex items-start gap-2">
                        <FaClock className="text-gray-400 mt-1 flex-shrink-0" />
                        <div className="text-sm text-gray-700 dark:text-gray-300">
                          <div>
                            <span className="font-medium">Start:</span>{" "}
                            {formatDate(activity.startDate)}
                          </div>
                          <div>
                            <span className="font-medium">End:</span>{" "}
                            {formatDate(activity.endDate)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap justify-between items-center">
                      <div className="flex flex-wrap gap-2 mb-2">
                        <span
                          className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(
                            activity.activityStatus
                          )}`}
                        >
                          {activity.activityStatus.replace(/_/g, " ")}
                        </span>
                        <span
                          className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getCategoryStyle(
                            activity.activityCategory
                          )}`}
                        >
                          {activity.activityCategory.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-600 px-2 py-1 rounded-full">
                        <FaUsers className="text-gray-500 dark:text-gray-300" />
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                          {activity.current_participants}/{activity.capacity_limit}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {activities.length > 0 && (
              <div className="pagination-container">
                <div className="flex justify-between items-center mt-6">
                  <div>
                    <select
                      value={pagination.size}
                      onChange={handlePageSizeChange}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white min-w-[120px]"
                    >
                      {pageSizeOptions.map((size) => (
                        <option key={size} value={size}>
                          {size} per page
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
              </div>
            )}
          </>
        )}
      </div>
    </LocalizationProvider>
  );
};

export default Dashboard;
