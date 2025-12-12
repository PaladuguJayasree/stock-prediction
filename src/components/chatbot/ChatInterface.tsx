import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User, TrendingUp, TrendingDown, Loader2, Trophy, Brain, LineChart, Network } from "lucide-react";
import { cn } from "@/lib/utils";
import { STOCKS } from "@/data/stocks";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ModelPrediction {
  price: number;
  confidence: number;
  validationScore: number;
}

interface MultiModelPrediction {
  stock: string;
  stockName: string;
  date: string;
  predictions: {
    xgboost: ModelPrediction;
    linearRegression: ModelPrediction;
    lstm: ModelPrediction;
  };
  bestModel: 'xgboost' | 'linearRegression' | 'lstm';
  trend: 'up' | 'down';
  high: number;
  low: number;
  avg30Day: number;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  prediction?: MultiModelPrediction;
  comparison?: {
    stock1: MultiModelPrediction;
    stock2: MultiModelPrediction;
  };
}

// Common company name to ticker mappings with fuzzy matching
const COMPANY_MAP: { [key: string]: string } = {
  'reliance': 'RELIANCE', 'relianse': 'RELIANCE', 'reli': 'RELIANCE',
  'tata': 'TCS', 'tcs': 'TCS', 'tata consultancy': 'TCS',
  'hdfc': 'HDFCBANK', 'hdfcbank': 'HDFCBANK',
  'icici': 'ICICIBANK', 'icicibank': 'ICICIBANK',
  'bharti': 'BHARTIARTL', 'airtel': 'BHARTIARTL', 'bhartiartl': 'BHARTIARTL',
  'sbi': 'SBIN', 'sbin': 'SBIN', 'state bank': 'SBIN',
  'infosys': 'INFY', 'infy': 'INFY', 'infosis': 'INFY',
  'lic': 'LICI', 'lici': 'LICI',
  'hindustan': 'HINDUNILVR', 'hul': 'HINDUNILVR', 'hindunilvr': 'HINDUNILVR',
  'itc': 'ITC',
  'larsen': 'LT', 'lt': 'LT', 'larson': 'LT',
  'hcl': 'HCLTECH', 'hcltech': 'HCLTECH',
  'bajaj': 'BAJFINANCE', 'bajfinance': 'BAJFINANCE',
  'sun': 'SUNPHARMA', 'sunpharma': 'SUNPHARMA',
  'mahindra': 'M&M', 'm&m': 'M&M',
  'maruti': 'MARUTI', 'maruthi': 'MARUTI',
  'kotak': 'KOTAKBANK', 'kotakbank': 'KOTAKBANK',
  'axis': 'AXISBANK', 'axisbank': 'AXISBANK',
  'ultratech': 'ULTRACEMCO', 'ultracemco': 'ULTRACEMCO',
  'tata motors': 'TATAMOTORS', 'tatamotors': 'TATAMOTORS',
  'ongc': 'ONGC', 'ntpc': 'NTPC', 'titan': 'TITAN',
  'adani': 'ADANIENT', 'adanient': 'ADANIENT',
  'coal india': 'COALINDIA', 'coalindia': 'COALINDIA',
  'wipro': 'WIPRO', 'wipri': 'WIPRO',
  'tech mahindra': 'TECHM', 'techm': 'TECHM',
  'asian paints': 'ASIANPAINT', 'asianpaint': 'ASIANPAINT',
  'dr reddy': 'DRREDDY', 'drreddy': 'DRREDDY',
  'cipla': 'CIPLA', 'britannia': 'BRITANNIA',
  'nestle': 'NESTLEIND', 'nestleind': 'NESTLEIND',
  'power grid': 'POWERGRID', 'powergrid': 'POWERGRID',
  'bpcl': 'BPCL', 'gail': 'GAIL', 'ioc': 'IOC',
  'hindalco': 'HINDALCO', 'hindalko': 'HINDALCO',
  'tata steel': 'TATASTEEL', 'tatasteel': 'TATASTEEL',
  'jsw': 'JSWSTEEL', 'jswsteel': 'JSWSTEEL',
  'vedanta': 'VEDL', 'vedl': 'VEDL',
  'zomato': 'ZOMATO', 'paytm': 'PAYTM', 'nykaa': 'NYKAA',
  'dmart': 'DMART', 'avenue': 'DMART',
  'pidilite': 'PIDILITIND', 'pidilitind': 'PIDILITIND',
  'godrej': 'GODREJCP', 'godrejcp': 'GODREJCP',
  'dabur': 'DABUR', 'marico': 'MARICO', 'colgate': 'COLPAL',
  'heromotoco': 'HEROMOTOCO', 'hero': 'HEROMOTOCO',
  'eicher': 'EICHERMOT', 'eichermot': 'EICHERMOT',
  'bajaj auto': 'BAJAJ-AUTO', 'bajaj-auto': 'BAJAJ-AUTO',
  'havells': 'HAVELLS', 'indigo': 'INDIGO',
  'lupin': 'LUPIN', 'divis': 'DIVISLAB', 'divislab': 'DIVISLAB'
};

const MODEL_ICONS = {
  xgboost: Brain,
  linearRegression: LineChart,
  lstm: Network
};

const MODEL_NAMES = {
  xgboost: 'XGBoost',
  linearRegression: 'Linear Regression',
  lstm: 'LSTM (Neural Network)'
};

// Parse natural language query with fuzzy matching
function parseQuery(query: string): { stocks: { symbol: string; name?: string }[]; date?: string } | null {
  const lowerQuery = query.toLowerCase();
  const foundStocks: { symbol: string; name?: string }[] = [];
  
  // Check for known company names/aliases (fuzzy matching)
  for (const [alias, symbol] of Object.entries(COMPANY_MAP)) {
    if (lowerQuery.includes(alias) && !foundStocks.find(s => s.symbol === `${symbol}.NS`)) {
      foundStocks.push({ symbol: `${symbol}.NS` });
    }
  }
  
  // Also check predefined STOCKS list
  for (const stock of STOCKS) {
    const symbolWithoutNS = stock.symbol.replace('.NS', '').toLowerCase();
    if ((lowerQuery.includes(symbolWithoutNS) || lowerQuery.includes(stock.name.toLowerCase())) 
        && !foundStocks.find(s => s.symbol === stock.symbol)) {
      foundStocks.push({ symbol: stock.symbol, name: stock.name });
    }
  }
  
  // Extract potential ticker symbols (uppercase words) for unknown companies
  const tickerPattern = /\b([A-Z][A-Z0-9&-]{1,15})(\.NS)?\b/g;
  const matches = query.match(tickerPattern);
  if (matches) {
    for (const match of matches) {
      const ticker = match.replace('.NS', '').toUpperCase();
      const fullSymbol = `${ticker}.NS`;
      if (!foundStocks.find(s => s.symbol === fullSymbol) && ticker.length >= 2) {
        foundStocks.push({ symbol: fullSymbol });
      }
    }
  }
  
  // Find date
  const datePatterns = [/(\d{4}-\d{2}-\d{2})/, /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/];
  let foundDate: string | undefined;
  for (const pattern of datePatterns) {
    const match = query.match(pattern);
    if (match) {
      foundDate = match[1];
      break;
    }
  }
  
  if (foundStocks.length === 0) return null;
  return { stocks: foundStocks.slice(0, 2), date: foundDate };
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "🤖 **StockBot** — I predict NSE stock prices using multiple ML models.\n\n• **Single stock**: \"TCS 2025-12-15\"\n• **Compare stocks**: \"Compare RELIANCE and INFY 2025-12-15\"\n• I accept any company name or ticker, even with typos!",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const transformResponse = (data: any, stockInfo: { symbol: string; name?: string }, date: string): MultiModelPrediction => ({
    stock: stockInfo.symbol,
    stockName: data.stockName,
    date,
    predictions: data.predictions,
    bestModel: data.bestModel,
    trend: data.trend,
    high: data.historicalHigh,
    low: data.historicalLow,
    avg30Day: data.avg30Day,
  });

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    const parsed = parseQuery(input);
    let responseMessage: Message;

    if (parsed && parsed.stocks.length > 0) {
      const date = parsed.date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      if (parsed.stocks.length === 1) {
        const stockInfo = parsed.stocks[0];
        try {
          const { data, error } = await supabase.functions.invoke('predict-stock', {
            body: { symbol: stockInfo.symbol, date, stockName: stockInfo.name },
          });

          if (error) throw new Error(error.message);
          if (data.error) {
            responseMessage = {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: data.error,
              timestamp: new Date(),
            };
          } else {
            responseMessage = {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: `**${data.stockName}** — ${date}`,
              timestamp: new Date(),
              prediction: transformResponse(data, stockInfo, date),
            };
          }
        } catch (error) {
          console.error("Prediction error:", error);
          responseMessage = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: "Prediction failed. Please try again.",
            timestamp: new Date(),
          };
          toast.error("Prediction failed");
        }
      } else {
        const [stock1, stock2] = parsed.stocks;
        try {
          const [res1, res2] = await Promise.all([
            supabase.functions.invoke('predict-stock', { body: { symbol: stock1.symbol, date, stockName: stock1.name } }),
            supabase.functions.invoke('predict-stock', { body: { symbol: stock2.symbol, date, stockName: stock2.name } }),
          ]);

          if (res1.error || res2.error) throw new Error("Comparison failed");
          if (res1.data.error || res2.data.error) {
            responseMessage = {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: res1.data.error || res2.data.error || "Invalid ticker. Please recheck.",
              timestamp: new Date(),
            };
          } else {
            responseMessage = {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: `**Comparison** — ${date}`,
              timestamp: new Date(),
              comparison: {
                stock1: transformResponse(res1.data, stock1, date),
                stock2: transformResponse(res2.data, stock2, date),
              },
            };
          }
        } catch (error) {
          console.error("Comparison error:", error);
          responseMessage = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: "Comparison failed. Please try again.",
            timestamp: new Date(),
          };
          toast.error("Comparison failed");
        }
      }
    } else {
      responseMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Please provide a company name/ticker and date.\n\nExample: \"TCS 2025-12-15\" or \"Compare RELIANCE and TCS 2025-12-20\"",
        timestamp: new Date(),
      };
    }

    setMessages((prev) => [...prev, responseMessage]);
    setIsLoading(false);
  };

  const renderModelPrediction = (
    modelKey: 'xgboost' | 'linearRegression' | 'lstm',
    prediction: ModelPrediction,
    isBest: boolean
  ) => {
    const Icon = MODEL_ICONS[modelKey];
    return (
      <div
        key={modelKey}
        className={cn(
          "p-3 rounded-lg border",
          isBest ? "bg-primary/10 border-primary" : "bg-secondary/30 border-border"
        )}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">{MODEL_NAMES[modelKey]}</span>
          </div>
          {isBest && (
            <div className="flex items-center gap-1 text-xs text-primary font-medium">
              <Trophy className="w-3 h-3" />
              Best
            </div>
          )}
        </div>
        <div className="text-xl font-bold font-mono">₹{prediction.price.toLocaleString()}</div>
        <div className="flex gap-2 mt-1 text-xs text-muted-foreground">
          <span>Confidence: {(prediction.confidence * 100).toFixed(0)}%</span>
          <span>•</span>
          <span>Validation: {(prediction.validationScore * 100).toFixed(0)}%</span>
        </div>
      </div>
    );
  };

  const renderPrediction = (pred: MultiModelPrediction) => (
    <div className="mt-4 space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <div className={cn(
          "flex items-center gap-1 text-sm font-medium",
          pred.trend === 'up' ? "text-success" : "text-destructive"
        )}>
          {pred.trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span>{pred.trend === 'up' ? 'Bullish Trend' : 'Bearish Trend'}</span>
        </div>
      </div>
      
      <div className="space-y-2">
        {(['xgboost', 'linearRegression', 'lstm'] as const).map((model) =>
          renderModelPrediction(model, pred.predictions[model], pred.bestModel === model)
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs mt-3">
        <div className="p-2 bg-primary/10 rounded text-center">
          <span className="text-muted-foreground">30-Day MA</span>
          <p className="font-bold text-primary">₹{pred.avg30Day.toLocaleString()}</p>
        </div>
        <div className="p-2 bg-success/10 rounded text-center">
          <span className="text-muted-foreground">52W High</span>
          <p className="font-bold text-success">₹{pred.high.toLocaleString()}</p>
        </div>
        <div className="p-2 bg-destructive/10 rounded text-center">
          <span className="text-muted-foreground">52W Low</span>
          <p className="font-bold text-destructive">₹{pred.low.toLocaleString()}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-background">
      <ScrollArea className="flex-1 p-6" ref={scrollRef}>
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-4 animate-slide-up",
                message.role === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "gradient-primary text-primary-foreground"
                )}
              >
                {message.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={cn("flex-1 max-w-[85%]", message.role === "user" ? "text-right" : "text-left")}>
                <div
                  className={cn(
                    "inline-block p-4 rounded-2xl",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-card border border-border rounded-bl-md"
                  )}
                >
                  <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                  {message.prediction && renderPrediction(message.prediction)}
                  {message.comparison && (
                    <div className="mt-4 space-y-4">
                      <div className="p-3 bg-secondary/20 rounded-lg">
                        <div className="font-semibold text-sm mb-2">{message.comparison.stock1.stockName}</div>
                        {renderPrediction(message.comparison.stock1)}
                      </div>
                      <div className="p-3 bg-secondary/20 rounded-lg">
                        <div className="font-semibold text-sm mb-2">{message.comparison.stock2.stockName}</div>
                        {renderPrediction(message.comparison.stock2)}
                      </div>
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1 px-2">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-4 animate-slide-up">
              <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="flex items-center gap-2 p-4 bg-card border border-border rounded-2xl rounded-bl-md">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Running predictions...</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-6 border-t border-border bg-card">
        <div className="max-w-3xl mx-auto flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="e.g., TCS 2025-12-15 or Compare RELIANCE and INFY..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button onClick={handleSend} disabled={!input.trim() || isLoading} variant="gradient">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}