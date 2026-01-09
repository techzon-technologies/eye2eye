import { ArrowDown, ArrowUp, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EyePrescription } from '@/types/optical';
import { useToast } from '@/hooks/use-toast';

interface PrescriptionTableProps {
    rightEye: EyePrescription;
    leftEye: EyePrescription;
    onRightEyeChange: (values: EyePrescription) => void;
    onLeftEyeChange: (values: EyePrescription) => void;
}

export function PrescriptionTable({
    rightEye,
    leftEye,
    onRightEyeChange,
    onLeftEyeChange,
}: PrescriptionTableProps) {
    const { toast } = useToast();

    const handleCopyRightToLeft = () => {
        onLeftEyeChange({ ...rightEye });
        toast({ description: 'Copied Right Eye values to Left Eye' });
    };

    const handleCopyLeftToRight = () => {
        onRightEyeChange({ ...leftEye });
        toast({ description: 'Copied Left Eye values to Right Eye' });
    };

    const handleChange = (
        eye: 'right' | 'left',
        field: keyof EyePrescription,
        value: string
    ) => {
        const newValues = eye === 'right' ? { ...rightEye } : { ...leftEye };
        newValues[field] = value;
        if (eye === 'right') {
            onRightEyeChange(newValues);
        } else {
            onLeftEyeChange(newValues);
        }
    };

    const columns = [
        { key: 'sph' as const, label: 'SPH', placeholder: '±0.00' },
        { key: 'cyl' as const, label: 'CYL', placeholder: '±0.00' },
        { key: 'axis' as const, label: 'AXIS', placeholder: '0-180' },
        { key: 'add' as const, label: 'ADD', placeholder: '+0.00' },
        { key: 'ipd' as const, label: 'IPD', placeholder: 'mm' },
    ];

    const renderRow = (eye: 'right' | 'left', values: EyePrescription) => (
        <div className="grid grid-cols-12 gap-2 items-center group">
            {/* Eye Label */}
            <div className="col-span-2 flex items-center gap-2">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold shadow-md ${eye === 'right' ? 'bg-primary text-black' : 'bg-secondary text-white'}`}>
                    {eye === 'right' ? 'OD' : 'OS'}
                </div>
                <div className="hidden sm:block">
                    <p className="font-bold text-sm text-foreground">{eye === 'right' ? 'Right' : 'Left'}</p>
                </div>
            </div>

            {/* Input Fields */}
            {columns.map((col) => (
                <div key={col.key} className="col-span-2">
                    <Input
                        value={values[col.key]}
                        onChange={(e) => handleChange(eye, col.key, e.target.value)}
                        placeholder={col.placeholder}
                        className="h-10 text-center font-mono text-sm bg-background/50 border-input text-foreground focus:bg-background focus:border-primary/50 transition-all duration-200"
                    />
                </div>
            ))}
        </div>
    );

    return (
        <div className="glass-panel p-6 rounded-xl relative overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 mb-4 px-1">
                <div className="col-span-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Eye</span>
                </div>
                {columns.map((col) => (
                    <div key={col.key} className="col-span-2 text-center">
                        <span className="text-xs font-bold uppercase tracking-wider text-primary/80">{col.label}</span>
                    </div>
                ))}
            </div>

            <div className="space-y-4">
                {/* Right Eye Row */}
                {renderRow('right', rightEye)}

                {/* Copy Actions in between */}
                <div className="flex justify-center gap-4 py-2 relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border/50"></div>
                    </div>
                    <div className="relative flex gap-2 bg-card/50 px-2 rounded-full backdrop-blur-sm z-10">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleCopyRightToLeft}
                            className="h-6 px-2 text-[10px] text-muted-foreground hover:text-primary gap-1"
                            title="Copy Right to Left"
                        >
                            <ArrowDown className="h-3 w-3" />
                            Copy to Left
                        </Button>
                        <div className="w-px h-6 bg-border/50"></div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleCopyLeftToRight}
                            className="h-6 px-2 text-[10px] text-muted-foreground hover:text-primary gap-1"
                            title="Copy Left to Right"
                        >
                            <ArrowUp className="h-3 w-3" />
                            Copy to Right
                        </Button>
                    </div>
                </div>

                {/* Left Eye Row */}
                {renderRow('left', leftEye)}
            </div>
        </div>
    );
}
