import { useState, useMemo } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { PredictionForm } from "@/components/dashboard/PredictionForm";
import { PredictionResultCard } from "@/components/dashboard/PredictionResult";
import { StockChart } from "@/components/charts/StockChart";
import { StockCard } from "@/components/dashboard/StockCard";
import { useStock } from "@/context/StockContext";
import { STOCKS, Stock, PredictionResult as PredictionResultType, generateHistoricalData, generateForecastData } from "@/data/stocks";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, BarChart3, Activity } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Index = () => {
  const { selectedStock, setSelectedStock } = useStock();
  const [prediction, setPrediction] = useState<PredictionResultType | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const historicalData = useMemo(
    () => generateHistoricalData(selectedStock.currentPrice),
    [selectedStock]
  );

  const forecastData = useMemo(
    () => generateForecastData(selectedStock.currentPrice),
    [selectedStock]
  );

  const handlePredict = async (stock: Stock, model: string, date: Date) => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('predict-stock', {
        body: {
          symbol: stock.symbol,
          model: model,
          date: date.toISOString().split('T')[0],
        },
      });

      if (error) {
        throw error;
      }

      if (data.error) {
        if (data.error.includes("Rate limit")) {
          toast.error("Too many requests. Please wait a moment and try again.");
        } else if (data.error.includes("credits")) {
          toast.error("AI credits exhausted. Please try again later.");
        } else {
          toast.error(data.error);
        }
        setIsLoading(false);
        return;
      }

      const result: PredictionResultType = {
        stock: stock,
        model: model,
        date: date.toISOString().split('T')[0],
        predictedPrice: data.predictedPrice,
        confidence: data.confidence,
        historicalHigh: data.historicalHigh,
        historicalLow: data.historicalLow,
        trend: data.trend,
      };

      setPrediction(result);
      toast.success("Prediction generated successfully!");
    } catch (error) {
      console.error("Prediction error:", error);
      toast.error("Failed to generate prediction. Please try again.");
    }
    
    setIsLoading(false);
  };

  // Combine historical and forecast data for the chart
  const combinedData = useMemo(() => {
    const recent = historicalData.slice(-90);
    return [...recent, ...forecastData];
  }, [historicalData, forecastData]);

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Stock Prediction Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Select a stock, choose a model, and generate AI-powered predictions
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-success/10 text-success border-success/30">
              <Activity className="w-3 h-3 mr-1" />
              AI Powered
            </Badge>
            <Badge variant="outline" className="bg-sidebar-primary/10 text-sidebar-primary border-sidebar-primary/30">
              <BarChart3 className="w-3 h-3 mr-1" />
              25 NSE Stocks
            </Badge>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Prediction Form */}
          <div className="lg:col-span-1">
            <PredictionForm
              selectedStock={selectedStock}
              onStockChange={setSelectedStock}
              onPredict={handlePredict}
              isLoading={isLoading}
            />
          </div>

          {/* Prediction Result */}
          <div className="lg:col-span-2">
            {prediction ? (
              <PredictionResultCard result={prediction} />
            ) : (
              <Card variant="elevated" className="h-full min-h-[300px] flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                    <TrendingUp className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No Prediction Yet
                  </h3>
                  <p className="text-muted-foreground max-w-sm">
                    Select a stock, choose a prediction model, and pick a date to generate your first AI prediction.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Historical + Predicted Chart */}
        <StockChart
          data={combinedData}
          title={`${selectedStock.symbol} - Historical & Predicted Trend`}
          showMA={true}
          showPredicted={true}
        />

        {/* Stock Cards Grid */}
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4">NSE Stocks Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {STOCKS.slice(0, 10).map((stock) => (
              <StockCard
                key={stock.symbol}
                stock={stock}
                selected={selectedStock.symbol === stock.symbol}
                onClick={() => setSelectedStock(stock)}
              />
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Index;