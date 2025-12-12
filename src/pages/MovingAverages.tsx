import { useMemo } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useStock } from "@/context/StockContext";
import { generateHistoricalData } from "@/data/stocks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { BarChart2 } from "lucide-react";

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

const MovingAverages = () => {
  const { selectedStock } = useStock();
  
  const historicalData = useMemo(
    () => generateHistoricalData(selectedStock.currentPrice),
    [selectedStock]
  );
  
  // Get last 200 days for MA visualization
  const displayData = historicalData.slice(-200);

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Moving Averages</h1>
            <p className="text-muted-foreground mt-1">
              Analyze stock trends with 50, 100, and 200-day moving averages
            </p>
          </div>
          <Badge variant="outline" className="w-fit bg-sidebar-primary/10 text-sidebar-primary border-sidebar-primary/30">
            Showing: {selectedStock.symbol}
          </Badge>
        </div>

        {/* Stock Info Card */}
        <Card variant="elevated">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">{selectedStock.name}</h2>
                <p className="text-muted-foreground">{selectedStock.symbol} • {selectedStock.sector}</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold font-mono text-foreground">
                  ₹{selectedStock.currentPrice.toLocaleString()}
                </p>
                <Badge 
                  variant={selectedStock.change >= 0 ? "default" : "destructive"}
                  className={selectedStock.change >= 0 ? "bg-success text-success-foreground" : ""}
                >
                  {selectedStock.change >= 0 ? "+" : ""}{selectedStock.change.toFixed(2)} ({selectedStock.changePercent.toFixed(2)}%)
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* MA Legend */}
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 rounded bg-[hsl(var(--chart-secondary))]" />
            <span className="text-sm text-muted-foreground">50-Day MA</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 rounded bg-[hsl(var(--chart-tertiary))]" />
            <span className="text-sm text-muted-foreground">100-Day MA</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 rounded bg-[hsl(var(--chart-quaternary))]" />
            <span className="text-sm text-muted-foreground">200-Day MA</span>
          </div>
        </div>

        {/* Chart */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart2 className="w-5 h-5 text-sidebar-primary" />
              {selectedStock.symbol} - Moving Averages Chart
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[500px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={displayData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                    dataKey="price"
                    stroke="hsl(var(--chart-primary))"
                    strokeWidth={2}
                    dot={false}
                    name="Price"
                  />
                  <Line
                    type="monotone"
                    dataKey="ma50"
                    stroke="hsl(var(--chart-secondary))"
                    strokeWidth={2}
                    dot={false}
                    name="50-Day MA"
                  />
                  <Line
                    type="monotone"
                    dataKey="ma100"
                    stroke="hsl(var(--chart-tertiary))"
                    strokeWidth={2}
                    dot={false}
                    name="100-Day MA"
                  />
                  <Line
                    type="monotone"
                    dataKey="ma200"
                    stroke="hsl(var(--chart-quaternary))"
                    strokeWidth={2}
                    dot={false}
                    name="200-Day MA"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default MovingAverages;
