import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/types/optical';
import { Building2, MapPin, Package } from 'lucide-react';

interface ProductStockModalProps {
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
}

export function ProductStockModal({ product, isOpen, onClose }: ProductStockModalProps) {
    if (!product) return null;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[500px] bg-black/95 border-primary/20 backdrop-blur-xl">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <Package className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-foreground">{product.name}</DialogTitle>
                            <p className="text-sm text-muted-foreground font-mono">{product.code}</p>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-muted/30 p-3 rounded-lg border border-border">
                            <p className="text-xs text-muted-foreground uppercase mb-1">Total Stock</p>
                            <p className="text-2xl font-bold text-foreground">{product.stock}</p>
                        </div>
                        <div className="bg-muted/30 p-3 rounded-lg border border-border">
                            <p className="text-xs text-muted-foreground uppercase mb-1">Category</p>
                            <Badge variant="outline" className="capitalize text-primary border-primary/30">
                                {product.category}
                            </Badge>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold flex items-center gap-2 text-foreground">
                            <Building2 className="h-4 w-4 text-primary" />
                            Branch-wise Availability
                        </h3>
                        <div className="rounded-lg border border-border overflow-hidden">
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow>
                                        <TableHead>Branch</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead className="text-right">Stock</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {product.branchStock && product.branchStock.length > 0 ? (
                                        product.branchStock.map((stock) => (
                                            <TableRow key={stock.branchId} className="hover:bg-accent/5">
                                                <TableCell className="font-medium text-foreground">
                                                    {stock.branchName}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                        <MapPin className="h-3 w-3" />
                                                        {stock.city}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <span className={cn(
                                                        "font-bold",
                                                        stock.quantity > 0 ? "text-emerald-500" : "text-destructive"
                                                    )}>
                                                        {stock.quantity}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                                                No branch stock information available
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
