import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { STOCKS, PREDICTION_MODELS, Stock } from "@/data/stocks";
import { CalendarIcon, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PredictionFormProps {
  selectedStock: Stock | null;
  onStockChange: (stock: Stock) => void;
  onPredict: (stock: Stock, model: string, date: Date) => void;
  isLoading?: boolean;
}

export function PredictionForm({
  selectedStock,
  onStockChange,
  onPredict,
  isLoading,
}: PredictionFormProps) {
  const [model, setModel] = useState<string>("");
  const [date, setDate] = useState<Date>();

  const handlePredict = () => {
    if (selectedStock && model && date) {
      onPredict(selectedStock, model, date);
    }
  };

  const isFormValid = selectedStock && model && date;

  return (
    <Card variant="elevated" className="animate-slide-up">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-sidebar-primary" />
          Prediction Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stock Selection */}
        <div className="space-y-2">
          <Label htmlFor="stock">Select Stock</Label>
          <Select
            value={selectedStock?.symbol || ""}
            onValueChange={(value) => {
              const stock = STOCKS.find((s) => s.symbol === value);
              if (stock) onStockChange(stock);
            }}
          >
            <SelectTrigger id="stock">
              <SelectValue placeholder="Choose a stock" />
            </SelectTrigger>
            <SelectContent>
              {STOCKS.map((stock) => (
                <SelectItem key={stock.symbol} value={stock.symbol}>
                  <span className="font-medium">{stock.symbol}</span>
                  <span className="text-muted-foreground ml-2">- {stock.name}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Model Selection */}
        <div className="space-y-2">
          <Label htmlFor="model">Prediction Model</Label>
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger id="model">
              <SelectValue placeholder="Choose a model" />
            </SelectTrigger>
            <SelectContent>
              {PREDICTION_MODELS.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  <div className="flex flex-col">
                    <span className="font-medium">{m.name}</span>
                    <span className="text-xs text-muted-foreground">{m.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date Selection */}
        <div className="space-y-2">
          <Label>Prediction Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(date) => date < new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Predict Button */}
        <Button
          variant="gradient"
          size="lg"
          className="w-full"
          onClick={handlePredict}
          disabled={!isFormValid || isLoading}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="animate-spin">⏳</span>
              Predicting...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Generate Prediction
            </span>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
