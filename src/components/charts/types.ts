export interface ChartData {
  [key: string]: any;
}

export interface TooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

export interface BaseChartProps {
  data: ChartData[];
  title: string;
}

export interface PieChartProps extends BaseChartProps {
  dataKey?: string;
  nameKey?: string;
}

export interface LineChartProps extends BaseChartProps {
  xAxisDataKey?: string;
  lines?: Array<{
    dataKey: string;
    name?: string;
    color?: string;
  }>;
}

export interface BarChartProps extends BaseChartProps {
  xAxisDataKey?: string;
  bars?: Array<{
    dataKey: string;
    name?: string;
    color?: string;
  }>;
  layout?: 'vertical' | 'horizontal';
}

export interface TableColumn {
  id: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  format?: (value: any) => React.ReactNode;
}

export interface DataTableProps {
  title: string;
  data: ChartData[];
  columns: TableColumn[];
}

export interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  bgColor?: string;
  change?: number;
} 
