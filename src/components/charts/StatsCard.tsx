import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Box } from '../ActivityStatisticsModal';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  bgColor?: string;
  change?: number;
}

const StyledCard = styled(Card)<{ bgcolor?: string }>(({ theme, bgcolor }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: bgcolor || theme.palette.background.paper,
  '&:hover': {
    boxShadow: theme.shadows[6],
    transform: 'translateY(-2px)',
    transition: 'all 0.3s ease-in-out'
  }
}));

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, bgColor, change }) => {
  return (
    <StyledCard bgcolor={bgColor}>
      <CardContent>
        <Box className="flex justify-between items-center mb-1">
          <Typography variant="h6" color="text.secondary" fontSize="0.9rem">
            {title}
          </Typography>
          {icon && (
            <Box className="text-secondary">
              {icon}
            </Box>
          )}
        </Box>
        
        <Typography variant="h4" component="div" fontWeight="bold">
          {value}
        </Typography>

        {change !== undefined && (
          <Box className="flex items-center mt-1">
            <Typography 
              variant="body2" 
              color={change >= 0 ? 'success.main' : 'error.main'}
              fontWeight="bold"
            >
              {change >= 0 ? '+' : ''}{change}%
            </Typography>
            <Typography variant="body2" color="text.secondary" className="ml-1">
              from previous period
            </Typography>
          </Box>
        )}
      </CardContent>
    </StyledCard>
  );
};

export default StatsCard;
