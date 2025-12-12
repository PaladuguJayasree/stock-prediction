import { PredictionResult as PredictionResultType, PREDICTION_MODELS } from "@/data/stocks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, Target, BarChart2, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface PredictionResultProps {
  result: PredictionResultType;
}

export function PredictionResultCard({ result }: PredictionResultProps) {
  const modelName = PREDICTION_MODELS.find(m => m.id === result.model)?.name || result.model;
  const isPositive = result.predictedPrice > result.stock.currentPrice;
  const priceDiff = result.predictedPrice - result.stock.currentPrice;
  const percentChange = (priceDiff / result.stock.currentPrice) * 100;

  return (
    <Card variant="elevated" className="animate-slide-up overflow-hidden">
      <div className={cn(
        "h-1.5",
        result.trend === 'up' ? "bg-success" : result.trend === 'down' ? "bg-destructive" : "bg-muted"
      )} />
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-sidebar-primary" />
            Prediction Result
          </CardTitle>
          <Badge variant={result.trend === 'up' ? 'default' : result.trend === 'down' ? 'destructive' : 'secondary'}>
            {result.trend === 'up' ? (
              <><TrendingUp className="w-3 h-3 mr-1" /> Bullish</>
            ) : result.trend === 'down' ? (
              <><TrendingDown className="w-3 h-3 mr-1" /> Bearish</>
            ) : (
              <><Minus className="w-3 h-3 mr-1" /> Neutral</>
            )}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stock Info */}
        <div className="flex items-center justify-between py-2 border-b border-border">
          <div>
            <span className="text-lg font-bold text-foreground">{result.stock.symbol}</span>
            <span className="text-sm text-muted-foreground ml-2">{result.stock.name}</span>
          </div>
          <Badge variant="outline" className="font-mono">{modelName}</Badge>
        </div>

        {/* Predicted Price */}
        <div className="text-center py-4 bg-secondary/30 rounded-lg">
          <p className="text-sm text-muted-foreground mb-1">Predicted Price for {result.date}</p>
          <p className="text-4xl font-bold font-mono text-foreground">
            ₹{result.predictedPrice.toLocaleString()}
          </p>
          <div className={cn(
            "flex items-center justify-center gap-1 mt-2 text-sm font-medium",
            isPositive ? "text-success" : "text-destructive"
          )}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span>{isPositive ? '+' : ''}{priceDiff.toFixed(2)} ({percentChange.toFixed(2)}%)</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-secondary/20 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Current</p>
            <p className="font-bold font-mono text-foreground">₹{result.stock.currentPrice.toLocaleString()}</p>
          </div>
          <div className="text-center p-3 bg-success/10 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">52W High</p>
            <p className="font-bold font-mono text-success">₹{result.historicalHigh.toLocaleString()}</p>
          </div>
          <div className="text-center p-3 bg-destructive/10 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">52W Low</p>
            <p className="font-bold font-mono text-destructive">₹{result.historicalLow.toLocaleString()}</p>
          </div>
        </div>

        {/* Confidence */}
        <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-sidebar-primary" />
            <span className="text-sm font-medium text-foreground">Model Confidence</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-sidebar-primary rounded-full transition-all duration-500"
                style={{ width: `${result.confidence * 100}%` }}
              />
            </div>
            <span className="text-sm font-bold font-mono text-foreground">
              {(result.confidence * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
