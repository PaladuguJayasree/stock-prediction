import { createContext, useContext, useState, ReactNode } from "react";
import { Stock, STOCKS } from "@/data/stocks";

interface StockContextType {
  selectedStock: Stock;
  setSelectedStock: (stock: Stock) => void;
}

const StockContext = createContext<StockContextType | undefined>(undefined);

export function StockProvider({ children }: { children: ReactNode }) {
  const [selectedStock, setSelectedStock] = useState<Stock>(STOCKS[0]);

  return (
    <StockContext.Provider value={{ selectedStock, setSelectedStock }}>
      {children}
    </StockContext.Provider>
  );
}

export function useStock() {
  const context = useContext(StockContext);
  if (context === undefined) {
    throw new Error("useStock must be used within a StockProvider");
  }
  return context;
}
