import { useState } from 'react';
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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Invoice, Product } from '@/types/optical';
import { format } from 'date-fns';
import { Printer, RotateCcw, Package } from 'lucide-react';
import { ReturnProductDialog } from '@/components/product/ReturnProductDialog';

interface ReceiptDetailsDialogProps {
    invoice: Invoice | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate?: () => void;
}

export function ReceiptDetailsDialog({ invoice, isOpen, onClose, onUpdate }: ReceiptDetailsDialogProps) {
    const [selectedProductForReturn, setSelectedProductForReturn] = useState<Product | null>(null);
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);

    if (!invoice) return null;

    const handleReturnClick = (item: any) => {
        // Construct a partial product object for the return dialog
        const productForReturn = {
            id: item.productId,
            name: item.productName || item.itemCode,
            code: item.itemCode,
            stock: 0, // Not needed for return context, just needs to exist
            category: item.category,
            price: item.rate,
            branchStock: [], // Placeholder
            taxPercent: item.taxPercent || 0,
            discountPercent: item.discountPercent || 0,
            invoiceItemId: item.id // Store invoice_item pk for return context
        } as unknown as Product;

        setSelectedProductForReturn(productForReturn);
        setIsReturnModalOpen(true);
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
                <DialogContent className="sm:max-w-[700px] bg-background/95 border-border backdrop-blur-xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <DialogTitle className="text-xl font-bold text-foreground">Receipt Details</DialogTitle>
                                <p className="text-sm text-muted-foreground font-mono mt-1">{invoice.invoiceNo}</p>
                            </div>
                            <Badge variant="outline" className="capitalize">
                                {invoice.status}
                            </Badge>
                        </div>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Meta Info */}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">Date</p>
                                <p className="font-medium text-foreground">{format(new Date(invoice.date), 'dd MMM yyyy, hh:mm a')}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Customer</p>
                                <p className="font-medium text-foreground">{invoice.customer?.name || 'Walk-in'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Branch</p>
                                <p className="font-medium text-foreground">{invoice.branch || '-'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Sales Person</p>
                                <p className="font-medium text-foreground">{invoice.salesPerson || '-'}</p>
                            </div>
                        </div>

                        {/* Items Table */}
                        <div className="rounded-lg border border-border overflow-hidden">
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow>
                                        <TableHead>Item</TableHead>
                                        <TableHead className="text-right">Qty</TableHead>
                                        <TableHead className="text-right">Rate</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                        <TableHead className="text-right w-[50px]"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {invoice.items.filter(item => item.quantity > 0).map((item, index) => (
                                        <TableRow key={index} className="hover:bg-muted/5">
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-foreground">{item.productName || item.itemCode}</span>
                                                    <span className="text-xs text-muted-foreground font-mono">{item.itemCode}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex flex-col items-end">
                                                    <span>{item.quantity}</span>
                                                    {item.returnedQuantity && item.returnedQuantity > 0 ? (
                                                        <span className="text-xs text-destructive font-medium">
                                                            (-{item.returnedQuantity} Returned)
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">{item.rate.toLocaleString()}</TableCell>
                                            <TableCell className="text-right font-bold">{item.amount.toLocaleString()}</TableCell>
                                            <TableCell>
                                                {item.productId && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                        title="Return Item"
                                                        onClick={() => handleReturnClick(item)}
                                                    >
                                                        <RotateCcw className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Totals */}
                        <div className="flex justify-end">
                            <div className="w-1/2 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span>{invoice.subtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Discount</span>
                                    <span className="text-destructive">-{invoice.totalDiscount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Tax</span>
                                    <span>{invoice.totalTax.toLocaleString()}</span>
                                </div>
                                <div className="border-t border-border pt-2 flex justify-between font-bold text-lg">
                                    <span>Total</span>
                                    <span>AED {invoice.netAmount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-xs text-muted-foreground pt-1">
                                    <span>Payment Method</span>
                                    <span className="capitalize">{invoice.paymentMethod.replace('_', ' ')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button variant="outline" className="gap-2">
                                <Printer className="h-4 w-4" /> Print Receipt
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <ReturnProductDialog
                product={selectedProductForReturn}
                isOpen={isReturnModalOpen}
                onClose={() => {
                    setIsReturnModalOpen(false);
                    onUpdate?.(); // Refresh receipts to show updated return status/qty if we implemented UI for it
                }}
                invoiceContext={invoice && selectedProductForReturn?.id ? {
                    invoiceId: Number(invoice.id),
                    // finding item id from invoice items matching product id is risky if multiples, but dialog logic assumes clicked item.
                    // Wait, selectedProductForReturn is constructed from the item.
                    // I need to store the 'itemId' (invoice_items.id) in the state too.
                    itemId: (selectedProductForReturn as any).invoiceItemId
                } : undefined}
            />
        </>
    );
}
