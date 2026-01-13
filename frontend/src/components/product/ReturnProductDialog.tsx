import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Product, Branch } from '@/types/optical';
import { Package, RotateCcw } from 'lucide-react';
import { useOptical } from '@/contexts/OpticalContext';
import { toast } from 'sonner';
import { productAPI, invoiceAPI } from '@/services/api';

interface ReturnProductDialogProps {
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
    invoiceContext?: {
        invoiceId: number;
        itemId: number;
    };
}

export function ReturnProductDialog({ product, isOpen, onClose, invoiceContext }: ReturnProductDialogProps) {
    const { branches, loadProducts } = useOptical();
    const [selectedBranchId, setSelectedBranchId] = useState<string>('');
    const [quantity, setQuantity] = useState<number>(1);
    const [reason, setReason] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Reset form when opening
    React.useEffect(() => {
        if (isOpen && branches.length > 0) {
            setSelectedBranchId(branches[0].id?.toString() || '');
            setQuantity(1);
            setReason('');
        }
    }, [isOpen, branches]);

    if (!product) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedBranchId || quantity <= 0) return;

        setIsSubmitting(true);
        try {
            let response;
            if (invoiceContext) {
                // Call Invoice Return API
                response = await invoiceAPI.returnItems(invoiceContext.invoiceId, {
                    items: [{
                        itemId: invoiceContext.itemId,
                        quantity: quantity,
                        reason: reason
                    }],
                    branchId: parseInt(selectedBranchId)
                });
            } else {
                // Generic Stock Adjustment
                response = await productAPI.adjustStock(product.id!.toString(), {
                    branchId: parseInt(selectedBranchId),
                    adjustment: quantity, // Positive for return (adding to stock)
                    reason: `Return: ${reason}`
                });
            }

            if (response.success) {
                toast.success('Return processed successfully', {
                    description: `${quantity} unit(s) returned.`
                });
                await loadProducts();
                onClose();
            } else {
                toast.error('Failed to return product', {
                    description: response.error || 'Unknown error occurred'
                });
            }
        } catch (error: any) {
            console.error('Error returning product:', error);
            toast.error('Error returning product', {
                description: error.message || 'Check connection'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[425px] bg-background/95 border-border backdrop-blur-xl">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <RotateCcw className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-foreground">Return Product</DialogTitle>
                            <p className="text-sm text-muted-foreground font-mono">{product.code}</p>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="bg-muted/30 p-3 rounded-lg border border-border flex items-center gap-3">
                        <Package className="h-5 w-5 text-muted-foreground" />
                        <div>
                            <p className="font-medium text-foreground">{product.name}</p>
                            <p className="text-xs text-muted-foreground">Current Stock: {product.stock}</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="branch">Return to Branch</Label>
                        <Select value={selectedBranchId} onValueChange={setSelectedBranchId}>
                            <SelectTrigger id="branch" className="bg-background/50 border-border">
                                <SelectValue placeholder="Select branch" />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border">
                                {branches.map((branch) => (
                                    <SelectItem key={branch.id} value={branch.id!.toString()}>
                                        {branch.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="quantity">Quantity to Return</Label>
                        <Input
                            id="quantity"
                            type="number"
                            min="1"
                            value={quantity}
                            onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                            className="bg-background/50 border-border"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reason">Reason (Optional)</Label>
                        <Textarea
                            id="reason"
                            placeholder="e.g. Customer return, Damaged, Exchange"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="bg-background/50 border-border resize-none"
                            rows={3}
                        />
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting || quantity <= 0 || !selectedBranchId}>
                            {isSubmitting ? 'Processing...' : 'Confirm Return'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
