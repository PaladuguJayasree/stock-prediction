import { useState, useMemo } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useStock } from "@/context/StockContext";
import { generateHistoricalData } from "@/data/stocks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from "recharts";
import { TrendingUp, TrendingDown, Calendar, BarChart2 } from "lucide-react";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="font-medium text-foreground mb-2">{label}</p>
        <p className="text-sm text-chart-primary">
          Price: ₹{payload[0]?.value?.toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

const Historical = () => {
  const { selectedStock } = useStock();
  const [timeRange, setTimeRange] = useState<string>("90");
  
  const historicalData = useMemo(
    () => generateHistoricalData(selectedStock.currentPrice),
    [selectedStock]
  );
  
  const displayData = historicalData.slice(-parseInt(timeRange));
  
  // Calculate stats
  const prices = displayData.map(d => d.price);
  const high = Math.max(...prices);
  const low = Math.min(...prices);
  const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
  const startPrice = prices[0];
  const endPrice = prices[prices.length - 1];
  const change = endPrice - startPrice;
  const changePercent = (change / startPrice) * 100;

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Historical Trends</h1>
            <p className="text-muted-foreground mt-1">
              Analyze past stock price movements
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-full sm:w-40">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Time range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">Last 30 Days</SelectItem>
                <SelectItem value="90">Last 90 Days</SelectItem>
                <SelectItem value="180">Last 6 Months</SelectItem>
                <SelectItem value="365">Last 1 Year</SelectItem>
              </SelectContent>
            </Select>
            <Badge variant="outline" className="bg-sidebar-primary/10 text-sidebar-primary border-sidebar-primary/30">
              Showing: {selectedStock.symbol}
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card variant="elevated">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Period High</p>
              <p className="text-xl font-bold font-mono text-success">
                ₹{high.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Period Low</p>
              <p className="text-xl font-bold font-mono text-destructive">
                ₹{low.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Average</p>
              <p className="text-xl font-bold font-mono text-foreground">
                ₹{avg.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Period Change</p>
              <div className="flex items-center gap-2">
                <p className={`text-xl font-bold font-mono ${change >= 0 ? 'text-success' : 'text-destructive'}`}>
                  {change >= 0 ? '+' : ''}{changePercent.toFixed(2)}%
                </p>
                {change >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-success" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-destructive" />
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart2 className="w-5 h-5 text-sidebar-primary" />
              {selectedStock.symbol} - Historical Price Chart
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[450px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={displayData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="historicalGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-primary))" stopOpacity={0.4} />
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
                  
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke="hsl(var(--chart-primary))"
                    fill="url(#historicalGradient)"
                    strokeWidth={2}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default Historical;
