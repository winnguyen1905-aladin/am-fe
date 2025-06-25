import React from 'react';
import { BrowserRouter, Routes } from 'react-router-dom';
import Router from './router';
import './App.css';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import theme from './theme';

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <BrowserRouter>
          {/* Keep an empty Routes block for future top-level routes if needed */}
          <Routes>
            {/* Intentionally left blank */}
          </Routes>
          {/* Centralized route config */}
          <Router />
        </BrowserRouter>
      </LocalizationProvider>
    </ThemeProvider>
  );
};

export default App; 
 