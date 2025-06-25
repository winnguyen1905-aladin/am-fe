import React, { ReactNode } from 'react';
import {
  FormControl,
  InputLabel,
  SelectChangeEvent,
} from '@mui/material';
import { StyledTextField, StyledSelect } from '../styled';

interface FormFieldProps {
  name: string;
  label: string;
  value: any;
  onChange: (e: any) => void;
  required?: boolean;
  type?: string;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  fullWidth?: boolean;
  select?: boolean;
  children?: ReactNode;
  error?: boolean;
  helperText?: ReactNode;
  placeholder?: string;
  InputLabelProps?: any;
  inputProps?: any;
  [key: string]: any;
}

const FormField: React.FC<FormFieldProps> = ({
  name,
  label,
  value,
  onChange,
  required = false,
  type = 'text',
  disabled = false,
  multiline = false,
  rows = 1,
  fullWidth = true,
  select = false,
  children,
  error = false,
  helperText,
  placeholder,
  InputLabelProps,
  inputProps,
  ...otherProps
}) => {
  if (select) {
    const labelId = `${name}-label`;
    return (
      <FormControl fullWidth={fullWidth} error={error} disabled={disabled}>
        <InputLabel id={labelId} required={required}>
          {label}
        </InputLabel>
        <StyledSelect
          labelId={labelId}
          name={name}
          value={value}
          onChange={onChange as (event: SelectChangeEvent<unknown>, child: ReactNode) => void}
          error={error}
          disabled={disabled}
          required={required}
          {...otherProps}
        >
          {children}
        </StyledSelect>
        {helperText && <div style={{ color: error ? '#d32f2f' : '#666', fontSize: '0.75rem', marginTop: '3px' }}>{helperText}</div>}
      </FormControl>
    );
  }

  return (
    <StyledTextField
      name={name}
      label={label}
      value={value}
      onChange={onChange as React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>}
      required={required}
      type={type}
      disabled={disabled}
      multiline={multiline}
      rows={rows}
      fullWidth={fullWidth}
      error={error}
      helperText={helperText}
      placeholder={placeholder}
      InputLabelProps={InputLabelProps}
      inputProps={inputProps}
      {...otherProps}
    />
  );
};

export default FormField;
