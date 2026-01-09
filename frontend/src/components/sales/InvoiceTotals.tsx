import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Calculator, TrendingDown, TrendingUp, Coins } from 'lucide-react';

interface InvoiceTotalsProps {
  subtotal: number;
  totalDiscount: number;
  totalTax: number;
  netAmount: number;
}

export function InvoiceTotals({ subtotal, totalDiscount, totalTax, netAmount }: InvoiceTotalsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="glass-panel p-4 rounded-xl">
      <div className="flex items-center gap-2 mb-3 text-foreground font-medium">
        <Calculator className="h-4 w-4 text-primary" />
        Invoice Summary
      </div>
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Coins className="h-4 w-4" />
            Subtotal
          </span>
          <span className="font-mono font-medium text-foreground">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <TrendingDown className="h-4 w-4 text-secondary" />
            Discount
          </span>
          <span className="font-mono font-medium text-secondary">-{formatCurrency(totalDiscount)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="h-4 w-4 text-primary" />
            GST/Tax
          </span>
          <span className="font-mono font-medium text-primary">+{formatCurrency(totalTax)}</span>
        </div>
        <Separator className="bg-border" />
        <div className="flex items-center justify-between pt-2">
          <span className="text-lg font-semibold text-foreground">Net Amount</span>
          <div className="text-right">
            <span className="font-mono text-2xl font-bold text-primary neon-text">
              {formatCurrency(netAmount)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
