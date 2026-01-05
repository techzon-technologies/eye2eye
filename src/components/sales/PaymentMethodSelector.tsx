import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CreditCard, Banknote, Smartphone, Building2, Clock, Wallet } from 'lucide-react';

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
    <Card className="overflow-hidden">
      <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-transparent">
        <CardTitle className="text-base flex items-center gap-2">
          <Wallet className="h-4 w-4 text-primary" />
          Payment Method
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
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
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 p-3 transition-all duration-200 ${
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-md'
                      : 'border-border hover:border-primary/50 hover:bg-accent/50'
                  }`}
                >
                  <Icon className={`h-5 w-5 transition-colors ${isSelected ? 'text-primary' : method.color}`} />
                  <span className={`text-xs font-medium ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                    {method.label}
                  </span>
                </Label>
              </div>
            );
          })}
        </RadioGroup>
      </CardContent>
    </Card>
  );
}
