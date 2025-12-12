import { useMemo } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { ForecastChart } from "@/components/charts/ForecastChart";
import { useStock } from "@/context/StockContext";
import { generateHistoricalData, generateForecastData } from "@/data/stocks";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Rocket, TrendingUp, TrendingDown, AlertTriangle, Calendar } from "lucide-react";

const Forecast = () => {
  const { selectedStock } = useStock();
  
  const historicalData = useMemo(
    () => generateHistoricalData(selectedStock.currentPrice),
    [selectedStock]
  );
  
  const forecastData = useMemo(
    () => generateForecastData(selectedStock.currentPrice),
    [selectedStock]
  );
  
  // Calculate forecast stats
  const forecastPrices = forecastData.map(d => d.predicted || 0);
  const forecastHigh = Math.max(...forecastPrices);
  const forecastLow = Math.min(...forecastPrices);
  const finalForecast = forecastPrices[forecastPrices.length - 1];
  const forecastChange = finalForecast - selectedStock.currentPrice;
  const forecastChangePercent = (forecastChange / selectedStock.currentPrice) * 100;

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Future Forecast</h1>
            <p className="text-muted-foreground mt-1">
              30-day price predictions using ML models
            </p>
          </div>
          <Badge variant="outline" className="w-fit bg-sidebar-primary/10 text-sidebar-primary border-sidebar-primary/30">
            Showing: {selectedStock.symbol}
          </Badge>
        </div>

        {/* Forecast Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card variant="elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Current Price</span>
              </div>
              <p className="text-2xl font-bold font-mono text-foreground">
                ₹{selectedStock.currentPrice.toLocaleString()}
              </p>
            </CardContent>
          </Card>
          
          <Card variant="elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-2">
                <Rocket className="w-4 h-4 text-sidebar-primary" />
                <span className="text-sm text-muted-foreground">30-Day Forecast</span>
              </div>
              <p className="text-2xl font-bold font-mono text-foreground">
                ₹{finalForecast.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
              <div className={`flex items-center gap-1 mt-1 text-sm ${forecastChange >= 0 ? 'text-success' : 'text-destructive'}`}>
                {forecastChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{forecastChange >= 0 ? '+' : ''}{forecastChangePercent.toFixed(2)}%</span>
              </div>
            </CardContent>
          </Card>
          
          <Card variant="elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-success" />
                <span className="text-sm text-muted-foreground">Forecast High</span>
              </div>
              <p className="text-2xl font-bold font-mono text-success">
                ₹{forecastHigh.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
          
          <Card variant="elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-4 h-4 text-destructive" />
                <span className="text-sm text-muted-foreground">Forecast Low</span>
              </div>
              <p className="text-2xl font-bold font-mono text-destructive">
                ₹{forecastLow.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Forecast Chart */}
        <ForecastChart
          historicalData={historicalData}
          forecastData={forecastData}
          stockSymbol={selectedStock.symbol}
        />

        {/* Disclaimer */}
        <Card variant="glass" className="border-warning/50">
          <CardContent className="flex items-start gap-4 p-6">
            <div className="w-10 h-10 rounded-lg bg-warning/20 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-warning" />
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-1">Disclaimer</h4>
              <p className="text-sm text-muted-foreground">
                These predictions are generated using machine learning models and are for informational purposes only. 
                Stock prices are affected by numerous factors and past performance does not guarantee future results. 
                Always do your own research before making investment decisions.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default Forecast;
