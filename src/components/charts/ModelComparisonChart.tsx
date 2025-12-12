import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface ModelComparisonData {
  date: string;
  actual: number;
  linearRegression: number;
  randomForest: number;
  xgboost: number;
}

interface ModelComparisonChartProps {
  data: ModelComparisonData[];
  stockSymbol: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="font-medium text-foreground mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-sm flex items-center gap-2" style={{ color: entry.color }}>
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}: ₹{entry.value?.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function ModelComparisonChart({ data, stockSymbol }: ModelComparisonChartProps) {
  return (
    <Card variant="elevated">
      <CardHeader>
        <CardTitle className="text-lg">Model Comparison - {stockSymbol}</CardTitle>
        <CardDescription>
          Comparing prediction accuracy across Linear Regression, Random Forest, and XGBoost
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
              
              <Line
                type="monotone"
                dataKey="actual"
                stroke="hsl(var(--foreground))"
                strokeWidth={3}
                dot={false}
                name="Actual"
              />
              <Line
                type="monotone"
                dataKey="linearRegression"
                stroke="hsl(var(--chart-tertiary))"
                strokeWidth={2}
                dot={false}
                name="Linear Regression"
                strokeDasharray="5 5"
              />
              <Line
                type="monotone"
                dataKey="randomForest"
                stroke="hsl(var(--chart-secondary))"
                strokeWidth={2}
                dot={false}
                name="Random Forest"
                strokeDasharray="3 3"
              />
              <Line
                type="monotone"
                dataKey="xgboost"
                stroke="hsl(var(--chart-primary))"
                strokeWidth={2}
                dot={false}
                name="XGBoost"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
