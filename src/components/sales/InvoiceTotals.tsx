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
    <Card className="overflow-hidden">
      <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-transparent">
        <CardTitle className="text-base flex items-center gap-2">
          <Calculator className="h-4 w-4 text-primary" />
          Invoice Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Coins className="h-4 w-4" />
            Subtotal
          </span>
          <span className="font-mono font-medium">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <TrendingDown className="h-4 w-4 text-destructive" />
            Discount
          </span>
          <span className="font-mono font-medium text-destructive">-{formatCurrency(totalDiscount)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="h-4 w-4 text-success" />
            GST/Tax
          </span>
          <span className="font-mono font-medium text-success">+{formatCurrency(totalTax)}</span>
        </div>
        <Separator />
        <div className="flex items-center justify-between pt-2">
          <span className="text-lg font-semibold text-foreground">Net Amount</span>
          <div className="text-right">
            <span className="font-mono text-2xl font-bold text-foreground">
              {formatCurrency(netAmount)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
