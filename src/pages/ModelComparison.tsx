import { useMemo } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { ModelComparisonChart } from "@/components/charts/ModelComparisonChart";
import { useStock } from "@/context/StockContext";
import { generateModelComparison } from "@/data/stocks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, TrendingUp, Activity, Zap } from "lucide-react";

const ModelComparison = () => {
  const { selectedStock } = useStock();
  const comparisonData = useMemo(
    () => generateModelComparison(selectedStock),
    [selectedStock]
  );

  // Calculate RMSE for each model (simplified)
  const calculateRMSE = (model: 'linearRegression' | 'randomForest' | 'xgboost') => {
    const errors = comparisonData.map((d: any) => Math.pow(d[model] - d.actual, 2));
    return Math.sqrt(errors.reduce((a: number, b: number) => a + b, 0) / errors.length);
  };

  const lrRMSE = calculateRMSE('linearRegression');
  const rfRMSE = calculateRMSE('randomForest');
  const xgbRMSE = calculateRMSE('xgboost');

  const bestModel = xgbRMSE <= rfRMSE && xgbRMSE <= lrRMSE ? 'XGBoost' :
                    rfRMSE <= lrRMSE ? 'Random Forest' : 'Linear Regression';

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Model Comparison</h1>
            <p className="text-muted-foreground mt-1">
              Compare prediction accuracy across ML models
            </p>
          </div>
          <Badge variant="outline" className="w-fit bg-sidebar-primary/10 text-sidebar-primary border-sidebar-primary/30">
            Showing: {selectedStock.symbol}
          </Badge>
        </div>

        {/* Model Performance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card variant="elevated" className={bestModel === 'Linear Regression' ? 'ring-2 ring-sidebar-primary' : ''}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-chart-tertiary/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-chart-tertiary" />
                  </div>
                  <span className="font-medium text-foreground">Linear Regression</span>
                </div>
                {bestModel === 'Linear Regression' && <Badge>Best</Badge>}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">RMSE Error</p>
                <p className="text-2xl font-bold font-mono text-foreground">
                  ₹{lrRMSE.toFixed(2)}
                </p>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Simple, interpretable, fast training
              </p>
            </CardContent>
          </Card>
          
          <Card variant="elevated" className={bestModel === 'Random Forest' ? 'ring-2 ring-sidebar-primary' : ''}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-chart-secondary/20 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-chart-secondary" />
                  </div>
                  <span className="font-medium text-foreground">Random Forest</span>
                </div>
                {bestModel === 'Random Forest' && <Badge>Best</Badge>}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">RMSE Error</p>
                <p className="text-2xl font-bold font-mono text-foreground">
                  ₹{rfRMSE.toFixed(2)}
                </p>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Handles non-linear patterns, robust
              </p>
            </CardContent>
          </Card>
          
          <Card variant="elevated" className={bestModel === 'XGBoost' ? 'ring-2 ring-sidebar-primary' : ''}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-chart-primary/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-chart-primary" />
                  </div>
                  <span className="font-medium text-foreground">XGBoost</span>
                </div>
                {bestModel === 'XGBoost' && <Badge>Best</Badge>}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">RMSE Error</p>
                <p className="text-2xl font-bold font-mono text-foreground">
                  ₹{xgbRMSE.toFixed(2)}
                </p>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                High accuracy, gradient boosting
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        <ModelComparisonChart data={comparisonData} stockSymbol={selectedStock.symbol} />

        {/* Summary */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target className="w-5 h-5 text-sidebar-primary" />
              Analysis Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              For <span className="font-medium text-foreground">{selectedStock.name}</span>, 
              the <span className="font-medium text-sidebar-primary">{bestModel}</span> model 
              shows the lowest prediction error with an RMSE of 
              <span className="font-mono font-medium text-foreground">
                {' '}₹{Math.min(lrRMSE, rfRMSE, xgbRMSE).toFixed(2)}
              </span>. 
              This indicates higher accuracy in predicting price movements compared to other models.
            </p>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default ModelComparison;
