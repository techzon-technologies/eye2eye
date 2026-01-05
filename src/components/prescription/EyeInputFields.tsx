import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { EyePrescription } from '@/types/optical';
import { useToast } from '@/hooks/use-toast';

interface EyeInputFieldsProps {
  eye: 'right' | 'left';
  values: EyePrescription;
  onChange: (values: EyePrescription) => void;
  otherEyeValues?: EyePrescription;
  onCopyFromOther?: () => void;
}

export function EyeInputFields({ eye, values, onChange, otherEyeValues, onCopyFromOther }: EyeInputFieldsProps) {
  const { toast } = useToast();
  const isRight = eye === 'right';
  
  const handleChange = (field: keyof EyePrescription, value: string) => {
    onChange({ ...values, [field]: value });
  };

  const handleCopy = () => {
    if (onCopyFromOther) {
      onCopyFromOther();
      toast({
        title: 'Copied',
        description: `Values copied from ${isRight ? 'Left' : 'Right'} Eye`,
      });
    }
  };

  const fields = [
    { key: 'sph' as const, label: 'SPH', placeholder: '±0.00', description: 'Sphere' },
    { key: 'cyl' as const, label: 'CYL', placeholder: '±0.00', description: 'Cylinder' },
    { key: 'axis' as const, label: 'AXIS', placeholder: '0-180', description: 'Axis' },
    { key: 'add' as const, label: 'ADD', placeholder: '+0.00', description: 'Addition' },
    { key: 'ipd' as const, label: 'IPD', placeholder: 'mm', description: 'Pupil Distance' },
  ];

  return (
    <Card className={`overflow-hidden transition-all duration-200 hover:shadow-lg ${isRight ? 'border-l-4 border-l-primary' : 'border-l-4 border-l-success'}`}>
      <CardHeader className="pb-4 bg-gradient-to-r from-muted/50 to-transparent">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3 text-base">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold shadow-md ${isRight ? 'gradient-primary text-primary-foreground' : 'gradient-success text-success-foreground'}`}>
              {isRight ? 'OD' : 'OS'}
            </div>
            <div>
              <span className="font-semibold">{isRight ? 'Right Eye' : 'Left Eye'}</span>
              <p className="text-xs font-normal text-muted-foreground">{isRight ? 'Oculus Dexter' : 'Oculus Sinister'}</p>
            </div>
          </CardTitle>
          {otherEyeValues && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="gap-1.5 text-xs"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy from {isRight ? 'Left' : 'Right'}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="grid grid-cols-5 gap-4">
          {fields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={`${eye}-${field.key}`} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {field.label}
              </Label>
              <Input
                id={`${eye}-${field.key}`}
                value={values[field.key]}
                onChange={(e) => handleChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="h-12 text-center font-mono text-lg font-medium transition-all duration-200 focus:ring-2 focus:ring-primary/20"
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
