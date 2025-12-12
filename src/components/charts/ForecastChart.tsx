import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { HistoricalData } from "@/data/stocks";

interface ForecastChartProps {
  historicalData: HistoricalData[];
  forecastData: HistoricalData[];
  stockSymbol: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const isForecast = payload[0]?.payload?.predicted !== undefined && payload[0]?.payload?.price === 0;
    return (
      <div className="chart-tooltip">
        <p className="font-medium text-foreground mb-2">{label}</p>
        {payload.map((entry: any, index: number) => {
          if (entry.value === 0) return null;
          return (
            <p key={index} className="text-sm flex items-center gap-2" style={{ color: entry.color }}>
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}: ₹{entry.value?.toLocaleString()}
            </p>
          );
        })}
        {isForecast && (
          <p className="text-xs text-muted-foreground mt-2 italic">Forecasted value</p>
        )}
      </div>
    );
  }
  return null;
};

export function ForecastChart({ historicalData, forecastData, stockSymbol }: ForecastChartProps) {
  // Combine historical and forecast data
  const last30Historical = historicalData.slice(-30).map(d => ({
    ...d,
    predicted: undefined,
  }));
  
  const combinedData = [...last30Historical, ...forecastData];
  const todayIndex = last30Historical.length - 1;
  const todayDate = last30Historical[todayIndex]?.date;

  return (
    <Card variant="elevated">
      <CardHeader>
        <CardTitle className="text-lg">Future Forecast - {stockSymbol}</CardTitle>
        <CardDescription>
          30-day price forecast based on ML predictions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={combinedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="historicalGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-primary))" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(var(--chart-primary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-secondary))" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(var(--chart-secondary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="opacity-50" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return `${date.getDate()}/${date.getMonth() + 1}`;
                }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                tickFormatter={(value) => `₹${value}`}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              
              {todayDate && (
                <ReferenceLine 
                  x={todayDate} 
                  stroke="hsl(var(--foreground))" 
                  strokeDasharray="3 3"
                  label={{ value: 'Today', position: 'top', fill: 'hsl(var(--foreground))', fontSize: 12 }}
                />
              )}
              
              <Area
                type="monotone"
                dataKey="price"
                stroke="hsl(var(--chart-primary))"
                fill="url(#historicalGradient)"
                strokeWidth={2}
                name="Historical"
                connectNulls={false}
              />
              <Area
                type="monotone"
                dataKey="predicted"
                stroke="hsl(var(--chart-secondary))"
                fill="url(#forecastGradient)"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Forecast"
                connectNulls={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
