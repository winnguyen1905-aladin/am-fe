import React from 'react';
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Typography } from '@mui/material';
import { Box } from '../ActivityStatisticsModal';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#8dd1e1'];

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: {
      percentage?: number;
    };
  }>;
}

interface PieChartProps {
  data: Array<{
    [key: string]: any;
  }>;
  title: string;
  dataKey?: string;
  nameKey?: string;
}

const CustomTooltip: React.FC<TooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <Box className="bg-white p-2 border border-gray-300 rounded">
        <Typography variant="body2">{`${payload[0].name}: ${payload[0].value}`}</Typography>
        {payload[0].payload.percentage && (
          <Typography variant="body2">{`(${payload[0].payload.percentage.toFixed(2)}%)`}</Typography>
        )}
      </Box>
    );
  }
  return null;
};

const PieChart: React.FC<PieChartProps> = ({ data, title, dataKey = 'value', nameKey = 'name' }) => {
  // Calculate the total for percentage calculations
  const total = data.reduce((sum, entry) => sum + entry[dataKey], 0);
  
  // Add percentage to each data entry
  const dataWithPercentage = data.map(item => ({
    ...item,
    percentage: (item[dataKey] / total) * 100
  }));

  return (
    <Box className="w-full h-[300px] mt-2">
      <Typography variant="h6" className="text-center mb-2">
        {title}
      </Typography>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Pie
            data={dataWithPercentage}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey={dataKey}
            nameKey={nameKey}
            label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
          >
            {dataWithPercentage.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend />
        </RechartsPieChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default PieChart;
