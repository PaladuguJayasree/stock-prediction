import { Stock } from "@/data/stocks";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface StockCardProps {
  stock: Stock;
  selected?: boolean;
  onClick?: () => void;
}

export function StockCard({ stock, selected, onClick }: StockCardProps) {
  const isPositive = stock.change >= 0;

  return (
    <Card
      variant={selected ? "elevated" : "default"}
      className={cn(
        "cursor-pointer hover:shadow-card-hover transition-all duration-200",
        selected && "ring-2 ring-sidebar-primary"
      )}
      onClick={onClick}
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-semibold text-foreground">{stock.symbol}</h3>
            <p className="text-xs text-muted-foreground truncate max-w-[120px]">
              {stock.name}
            </p>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
            {stock.sector}
          </span>
        </div>
        <div className="flex items-end justify-between">
          <span className="text-lg font-bold text-foreground font-mono">
            ₹{stock.currentPrice.toLocaleString()}
          </span>
          <div
            className={cn(
              "flex items-center gap-1 text-sm font-medium",
              isPositive ? "text-success" : "text-destructive"
            )}
          >
            {isPositive ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            <span>{isPositive ? "+" : ""}{stock.changePercent.toFixed(2)}%</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
