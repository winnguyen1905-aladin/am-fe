import React from 'react';
import { Typography, IconButton, Grid, MenuItem } from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { StyledButton, ScheduleItem, ScheduleHeader } from '../styled';
import FormField from './FormField';
import { Box } from '../../ActivityStatisticsModal';

interface Schedule {
  start_time: Date | null;
  end_time: Date | null;
  activity_description: string;
  status: string;
  location: string;
}

interface ScheduleSectionProps {
  schedules: Schedule[];
  onScheduleChange: (index: number, field: string, value: any) => void;
  onAddSchedule: () => void;
  onRemoveSchedule: (index: number) => void;
  errors?: any;
}

const ScheduleSection: React.FC<ScheduleSectionProps> = ({
  schedules,
  onScheduleChange,
  onAddSchedule,
  onRemoveSchedule,
  errors = {},
}) => {
  const handleDateTimeChange = (index: number, field: string) => (date: Date | null) => {
    onScheduleChange(index, field, date);
  };

  const handleInputChange = (index: number, field: string) => (e: any) => {
    onScheduleChange(index, field, e.target.value);
  };

  return (
    <Box>
      <Typography variant="h6" className="mb-2">
        Activity Schedules
      </Typography>
      
      {schedules.map((schedule: Schedule, index: number) => (
        <ScheduleItem key={index}>
          <ScheduleHeader>
            <Typography variant="subtitle1">
              Schedule {index + 1}
            </Typography>
            {schedules.length > 1 && (
              <IconButton
                onClick={() => onRemoveSchedule(index)}
                color="error"
                size="small"
              >
                <DeleteIcon />
              </IconButton>
            )}
          </ScheduleHeader>
          
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <DateTimePicker
                  label="Start Time"
                  value={schedule.start_time}
                  onChange={handleDateTimeChange(index, 'start_time')}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      error: !!(errors && errors[`schedules[${index}].start_time`]),
                      helperText: errors && errors[`schedules[${index}].start_time`]
                    }
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DateTimePicker
                  label="End Time"
                  value={schedule.end_time}
                  onChange={handleDateTimeChange(index, 'end_time')}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      error: !!(errors && errors[`schedules[${index}].end_time`]),
                      helperText: errors && errors[`schedules[${index}].end_time`]
                    }
                  }}
                />
              </Grid>
            </Grid>
          </LocalizationProvider>
          
          <Box className="mt-2">
            <FormField
              name={`schedule-description-${index}`}
              label="Schedule Description"
              value={schedule.activity_description}
              onChange={handleInputChange(index, 'activity_description')}
              multiline
              rows={3}
              required
              error={!!(errors && errors[`schedules[${index}].activity_description`])}
              helperText={errors && errors[`schedules[${index}].activity_description`]}
            />
          </Box>
          
          <Box className="mt-2">
            <FormField
              name={`schedule-location-${index}`}
              label="Location"
              value={schedule.location}
              onChange={handleInputChange(index, 'location')}
              required
              error={!!(errors && errors[`schedules[${index}].location`])}
              helperText={errors && errors[`schedules[${index}].location`]}
            />
          </Box>
          
          <Box className="mt-2">
            <FormField
              name={`schedule-status-${index}`}
              select
              label="Status"
              value={schedule.status}
              onChange={handleInputChange(index, 'status')}
              required
            >
              <MenuItem value="WAITING_TO_START">Waiting to Start</MenuItem>
              <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
            </FormField>
          </Box>
        </ScheduleItem>
      ))}
      
      <Box className="mt-2">
        <StyledButton
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={onAddSchedule}
          fullWidth
        >
          Add Schedule
        </StyledButton>
      </Box>
    </Box>
  );
};

export default ScheduleSection;
