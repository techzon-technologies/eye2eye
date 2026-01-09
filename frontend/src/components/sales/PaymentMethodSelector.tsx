import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CreditCard, Banknote, Smartphone, Building2, Clock, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

type PaymentMethod = 'cash' | 'card' | 'upi' | 'bank_transfer' | 'credit';

interface PaymentMethodSelectorProps {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}

const paymentMethods = [
  { value: 'cash' as const, label: 'Cash', icon: Banknote, color: 'text-success' },
  { value: 'card' as const, label: 'Card', icon: CreditCard, color: 'text-primary' },
  { value: 'upi' as const, label: 'UPI', icon: Smartphone, color: 'text-chart-4' },
  { value: 'bank_transfer' as const, label: 'Bank', icon: Building2, color: 'text-warning' },
  { value: 'credit' as const, label: 'Credit', icon: Clock, color: 'text-destructive' },
];

export function PaymentMethodSelector({ value, onChange }: PaymentMethodSelectorProps) {
  return (
    <div className="glass-panel p-4 rounded-xl">
      <div className="flex items-center gap-2 mb-3 text-foreground font-medium">
        <Wallet className="h-4 w-4 text-primary" />
        Payment Method
      </div>
      <RadioGroup
        value={value}
        onValueChange={(val) => onChange(val as PaymentMethod)}
        className="grid grid-cols-5 gap-2"
      >
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = value === method.value;

          return (
            <div key={method.value}>
              <RadioGroupItem
                value={method.value}
                id={method.value}
                className="peer sr-only"
              />
              <Label
                htmlFor={method.value}
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-2 transition-all duration-200",
                  isSelected
                    ? "border-primary bg-primary/20 text-foreground shadow-[0_0_10px_rgba(0,255,255,0.2)]"
                    : "border-border bg-background/5 text-muted-foreground hover:bg-accent/10 hover:border-accent"
                )}
              >
                <Icon className={cn("h-5 w-5 transition-colors", isSelected ? "text-primary" : "text-muted-foreground")} />
                <span className={cn("text-[10px] font-medium", isSelected ? "text-primary" : "")}>
                  {method.label}
                </span>
              </Label>
            </div>
          );
        })}
      </RadioGroup>
    </div>
  );
}
