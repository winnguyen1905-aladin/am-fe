import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  FormControl,
  Select,
  MenuItem,
  TextField,
  Button,
  Pagination,
  Chip,
  SelectChangeEvent,
} from "@mui/material";

// Add these constant objects for the sorting fields
const SortFields = {
  REGISTRATION_TIME: "registration_time",
  ID: "id",
  IDENTIFY_CODE: "identify_code",
};

const ParticipationStatus = {
  UNVERIFIED: "UNVERIFIED",
  VERIFIED: "VERIFIED",
  REJECTED: "REJECTED",
};

const ParticipationRole = {
  PARTICIPANT: "PARTICIPANT",
  CONTRIBUTOR: "CONTRIBUTOR",
};

const getStatusColor = (status: string): 'success' | 'warning' | 'error' | 'default' => {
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

const getRoleColor = (role: string): 'primary' | 'secondary' | 'default' => {
  switch (role) {
    case "PARTICIPANT":
      return "primary";
    case "CONTRIBUTOR":
      return "secondary";
    default:
      return "default";
  }
};

const AdminParticipantManage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [participants, setParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>(null);
  const [page, setPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [filters, setFilters] = useState({
    participationRole: "",
    participationStatus: "",
    search: "",
  });
  const [sorting, setSorting] = useState({
    field: SortFields.REGISTRATION_TIME,
    direction: "desc",
  });

  const handleSortChange = (field: string) => {
    setSorting((prev) => ({
      field,
      direction:
        prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    }));
    setPage(0);
  };

  const fetchParticipants = async () => {
    try {
      const token = localStorage.getItem("access_token");
      let queryString = `page=${page}&size=10&sort=${sorting.field},${sorting.direction}`;

      if (id) {
        queryString += `&activityId=${id}`;
      }

      if (filters.participationRole) {
        queryString += `&participationRole=${filters.participationRole}`;
      }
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
        setParticipants(data.data.results || []);
        setTotalPages(data.data.total_pages || 0);
      } else {
        setError("Failed to fetch participants");
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, [id, page, filters, sorting]);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value - 1);
  };

  const handleFilterChange = (field: string) => (event: SelectChangeEvent<string>) => {
    setFilters((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
    setPage(0);
  };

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
        // Refresh participants
        fetchParticipants();
      } else {
        const data = await response.json();
        setError(data.message || "Failed to verify participant");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  const handleRemove = async (participantId: number) => {
    if (window.confirm("Are you sure you want to remove this participant?")) {
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(
          `http://localhost:8080/participants/${participantId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          // Refresh participants
          fetchParticipants();
        } else {
          const data = await response.json();
          setError(data.message || "Failed to remove participant");
        }
      } catch (err) {
        setError("Network error");
      }
    }
  };

  // Add this action button cell component
  const ActionButtons = ({ 
    participant, 
    onVerify, 
    onRemove 
  }: { 
    participant: any; 
    onVerify: (id: number) => void; 
    onRemove: (id: number) => void; 
  }) => {
    switch (participant.participation_status) {
      case "UNVERIFIED":
        return (
          <div style={{ display: "flex", gap: 8 }}>
            <Button
              variant="contained"
              color="success"
              size="small"
              onClick={() => onVerify(participant.id)}
            >
              Verify
            </Button>
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => onRemove(participant.id)}
            >
              Remove
            </Button>
          </div>
        );
      case "VERIFIED":
        return (
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => onRemove(participant.id)}
          >
            Remove
          </Button>
        );
      case "REJECTED":
        return (
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => onRemove(participant.id)}
          >
            Remove
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <Typography variant="h4" gutterBottom>
        Participant Management
      </Typography>

      {error && (
        <Typography color="error" style={{ marginBottom: 16 }}>
          {error}
        </Typography>
      )}

      <div style={{ marginBottom: 24, display: "flex", gap: 16, flexWrap: "wrap" }}>
        <FormControl style={{ minWidth: 200 }}>
          <Select
            value={filters.participationRole}
            onChange={handleFilterChange("participationRole")}
            displayEmpty
          >
            <MenuItem value="">All Roles</MenuItem>
            {Object.values(ParticipationRole).map((role) => (
              <MenuItem key={role} value={role}>
                {role}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl style={{ minWidth: 200 }}>
          <Select
            value={filters.participationStatus}
            onChange={handleFilterChange("participationStatus")}
            displayEmpty
          >
            <MenuItem value="">All Status</MenuItem>
            {Object.values(ParticipationStatus).map((status) => (
              <MenuItem key={status} value={status}>
                {status.replace(/_/g, " ")}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          placeholder="Search by name or code..."
          value={filters.search}
          onChange={(e) =>
            setFilters({ ...filters, search: e.target.value })
          }
          style={{ minWidth: 200 }}
        />

        <FormControl style={{ minWidth: 200 }}>
          <Select
            value={sorting.field}
            onChange={(e) => handleSortChange(e.target.value as string)}
            displayEmpty
          >
            <MenuItem value={SortFields.REGISTRATION_TIME}>
              Sort by Registration Time
            </MenuItem>
            <MenuItem value={SortFields.ID}>Sort by ID</MenuItem>
            <MenuItem value={SortFields.IDENTIFY_CODE}>
              Sort by Student Code
            </MenuItem>
          </Select>
        </FormControl>
      </div>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Student Code</TableCell>
              <TableCell>Registration Time</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : participants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No participants found
                </TableCell>
              </TableRow>
            ) : (
              participants.map((participant) => (
                <TableRow key={participant.id}>
                  <TableCell>{participant.id}</TableCell>
                  <TableCell>{participant.participant_name}</TableCell>
                  <TableCell>{participant.identify_code}</TableCell>
                  <TableCell>
                    {new Date(
                      participant.registration_time
                    ).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={participant.participation_status}
                      color={getStatusColor(participant.participation_status)}
                      size="small"
                      style={{ fontWeight: "medium" }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={participant.participation_role}
                      color={getRoleColor(participant.participation_role)}
                      size="small"
                      variant="outlined"
                      style={{ fontWeight: "medium" }}
                    />
                  </TableCell>
                  <TableCell>
                    <ActionButtons
                      participant={participant}
                      onVerify={handleVerify}
                      onRemove={handleRemove}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
        <Pagination
          count={totalPages}
          page={page + 1}
          onChange={handlePageChange}
          color="primary"
        />
      </div>
    </div>
  );
};

export default AdminParticipantManage;
