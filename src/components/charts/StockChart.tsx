import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HistoricalData } from "@/data/stocks";

interface StockChartProps {
  data: HistoricalData[];
  title: string;
  showMA?: boolean;
  showPredicted?: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="font-medium text-foreground mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: ₹{entry.value?.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function StockChart({ data, title, showMA = false, showPredicted = false }: StockChartProps) {
  // Take last 90 days for display
  const displayData = data.slice(-90);

  return (
    <Card variant="elevated">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={displayData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-primary))" stopOpacity={0} />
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
              
              <Area
                type="monotone"
                dataKey="price"
                stroke="hsl(var(--chart-primary))"
                fill="url(#priceGradient)"
                strokeWidth={2}
                name="Price"
              />

              {showMA && (
                <>
                  <Line
                    type="monotone"
                    dataKey="ma50"
                    stroke="hsl(var(--chart-secondary))"
                    strokeWidth={1.5}
                    dot={false}
                    name="MA 50"
                  />
                  <Line
                    type="monotone"
                    dataKey="ma100"
                    stroke="hsl(var(--chart-tertiary))"
                    strokeWidth={1.5}
                    dot={false}
                    name="MA 100"
                  />
                  <Line
                    type="monotone"
                    dataKey="ma200"
                    stroke="hsl(var(--chart-quaternary))"
                    strokeWidth={1.5}
                    dot={false}
                    name="MA 200"
                  />
                </>
              )}

              {showPredicted && (
                <Line
                  type="monotone"
                  dataKey="predicted"
                  stroke="hsl(var(--destructive))"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  name="Predicted"
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
