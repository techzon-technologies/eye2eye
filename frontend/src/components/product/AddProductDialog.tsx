import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { PlusCircle, Package, Hash, Tag, Building2, AlertCircle } from 'lucide-react';
import { useOptical } from '@/contexts/OpticalContext';
import { toast } from 'sonner';

interface AddProductDialogProps {
    trigger?: React.ReactNode;
    onSuccess?: (product: any) => void;
}

export function AddProductDialog({ trigger, onSuccess }: AddProductDialogProps) {
    const { branches, addProduct } = useOptical();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        category: 'frame',
        description: '',
        unit: 'Pcs',
        price: '',
        taxPercent: '18',
        initialStock: '0',
        branchId: ''
    });

    const categories = [
        { value: 'frame', label: 'Frame' },
        { value: 'lens', label: 'Lens' },
        { value: 'accessory', label: 'Accessory' },
        { value: 'service', label: 'Service' }
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name || !formData.code || !formData.price) {
            toast.error('Please fill in all required fields');
            return;
        }

        try {
            setLoading(true);
            const response = await addProduct({
                ...formData,
                price: parseFloat(formData.price),
                taxPercent: parseFloat(formData.taxPercent),
                initialStock: parseInt(formData.initialStock),
                branchId: formData.branchId ? parseInt(formData.branchId) : undefined
            });
            toast.success('Product created successfully');
            if (onSuccess) onSuccess(response);
            setOpen(false);
            setFormData({
                name: '',
                code: '',
                category: 'frame',
                description: '',
                unit: 'Pcs',
                price: '',
                taxPercent: '18',
                initialStock: '0',
                branchId: ''
            });
        } catch (error) {
            console.error('Failed to create product:', error);
            toast.error('Failed to create product. Check if the code already exists.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button className="gradient-primary text-black font-bold gap-2">
                        <PlusCircle className="h-4 w-4" /> Add New Product
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] glass-panel border-border shadow-2xl">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-xl bg-primary/20">
                            <Package className="h-6 w-6 text-primary" />
                        </div>
                        <DialogTitle className="text-2xl font-bold tracking-tight">Create New Product</DialogTitle>
                    </div>
                    <p className="text-muted-foreground text-sm">Fill in the technical details to add a new item to your inventory.</p>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="name" className="text-sm font-semibold flex items-center gap-2">
                                <Tag className="h-3.5 w-3.5 text-primary" /> Product Name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="name"
                                placeholder="Ray-Ban Wayfarer Classic"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="bg-background/50 border-border focus:ring-primary/20 h-11"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="code" className="text-sm font-semibold flex items-center gap-2">
                                <Hash className="h-3.5 w-3.5 text-primary" /> Product Code <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="code"
                                placeholder="RB2140-50"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                className="font-mono bg-background/50 border-border h-11 uppercase"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="category" className="text-sm font-semibold flex items-center gap-2">
                                <Package className="h-3.5 w-3.5 text-primary" /> Category
                            </Label>
                            <Select
                                value={formData.category}
                                onValueChange={(v) => setFormData({ ...formData, category: v })}
                            >
                                <SelectTrigger className="bg-background/50 border-border h-11">
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="unit" className="text-sm font-semibold flex items-center gap-2">
                                <Tag className="h-3.5 w-3.5 text-primary" /> Unit
                            </Label>
                            <Select
                                value={formData.unit}
                                onValueChange={(v) => setFormData({ ...formData, unit: v })}
                            >
                                <SelectTrigger className="bg-background/50 border-border h-11">
                                    <SelectValue placeholder="Select unit" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Pcs">Pieces (Pcs)</SelectItem>
                                    <SelectItem value="Box">Box</SelectItem>
                                    <SelectItem value="Pair">Pair</SelectItem>
                                    <SelectItem value="Set">Set</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="description" className="text-sm font-semibold">
                                Description
                            </Label>
                            <Input
                                id="description"
                                placeholder="Optional product description..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="bg-background/50 border-border h-11"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="price" className="text-sm font-semibold">
                                Price (AED) <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="price"
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                className="bg-background/50 border-border h-11 font-bold"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="taxPercent" className="text-sm font-semibold">
                                Tax (%)
                            </Label>
                            <Input
                                id="taxPercent"
                                type="number"
                                placeholder="18"
                                value={formData.taxPercent}
                                onChange={(e) => setFormData({ ...formData, taxPercent: e.target.value })}
                                className="bg-background/50 border-border h-11"
                            />
                        </div>
                    </div>

                    <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 space-y-4">
                        <h4 className="text-sm font-bold flex items-center gap-2 text-primary">
                            <Building2 className="h-4 w-4" /> Initial Stock Setup
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="branch" className="text-xs uppercase tracking-wider text-muted-foreground">Target Branch</Label>
                                <Select
                                    value={formData.branchId}
                                    onValueChange={(v) => setFormData({ ...formData, branchId: v })}
                                >
                                    <SelectTrigger className="bg-background border-border h-9 text-xs">
                                        <SelectValue placeholder="All Branches (0 Stock)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">All Branches</SelectItem>
                                        {branches.map((branch) => (
                                            <SelectItem key={branch.id} value={branch.id?.toString() || ''}>{branch.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="initialStock" className="text-xs uppercase tracking-wider text-muted-foreground">Initial Quantity</Label>
                                <Input
                                    id="initialStock"
                                    type="number"
                                    value={formData.initialStock}
                                    onChange={(e) => setFormData({ ...formData, initialStock: e.target.value })}
                                    className="bg-background border-border h-9 text-xs font-bold"
                                    disabled={!formData.branchId}
                                />
                            </div>
                        </div>
                        {!formData.branchId && (
                            <div className="flex items-start gap-2 text-[10px] text-muted-foreground italic">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                <span>If no branch is selected, the product will be initialized with 0 stock in all active branches.</span>
                            </div>
                        )}
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setOpen(false)}
                            className="text-muted-foreground hover:bg-muted/50"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="gradient-primary text-black font-bold h-11 px-8 shadow-lg shadow-primary/20"
                            disabled={loading}
                        >
                            {loading ? "Creating..." : "Create Product"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
