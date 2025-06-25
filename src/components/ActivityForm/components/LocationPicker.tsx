import React from 'react';
import { Grid, Typography } from '@mui/material';
import MapLocationPicker from '../../../components/MapLocationPicker';
import FormField from './FormField';

interface LocationData {
  address: string;
  latitude: string;
  longitude: string;
}

interface LocationPickerProps {
  formData: LocationData;
  onLocationSelect: (location: LocationData) => void;
  errors: {
    address?: string;
    latitude?: string;
    longitude?: string;
  };
}

const LocationPicker: React.FC<LocationPickerProps> = ({
  formData = { address: '', latitude: '', longitude: '' },
  onLocationSelect,
  errors = {}
}) => {
  const handleLocationSelect = (location: LocationData) => {
    onLocationSelect(location);
  };

  // Dummy onChange handler for disabled fields
  const dummyOnChange = () => {};

  return (
    <div>
      <Typography variant="h6" gutterBottom>
        Location Information
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <FormField
            label="Address"
            name="address"
            value={formData?.address || ''}
            onChange={dummyOnChange}
            disabled={true}
            fullWidth={true}
            error={!!errors?.address}
            helperText={errors?.address}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <FormField
            label="Latitude"
            name="latitude"
            value={formData?.latitude || ''}
            onChange={dummyOnChange}
            disabled={true}
            error={!!errors?.latitude}
            helperText={errors?.latitude}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <FormField
            label="Longitude"
            name="longitude"
            value={formData?.longitude || ''}
            onChange={dummyOnChange}
            disabled={true}
            error={!!errors?.longitude}
            helperText={errors?.longitude}
          />
        </Grid>
      </Grid>
    </div>
  );
};

export default LocationPicker;
