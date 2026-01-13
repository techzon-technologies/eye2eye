import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, FileText, Calendar, User, Eye, RotateCcw } from 'lucide-react';
import { format } from 'date-fns';
import { invoiceAPI } from '@/services/api';
import { Invoice } from '@/types/optical';
import { ReceiptDetailsDialog } from '@/components/sales/ReceiptDetailsDialog';
import { useDebounce } from '@/hooks/use-debounce';
import { useOptical } from '@/contexts/OpticalContext';

export default function Receipts() {
    const { user } = useOptical();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const [activeTab, setActiveTab] = useState<'all' | 'returns'>('all');

    const debouncedSearch = useDebounce(searchTerm, 500);

    const loadInvoices = async () => {
        setLoading(true);
        try {
            const params: any = {
                search: debouncedSearch,
                limit: 50
            };

            // Filter by status if "Returns" tab is active
            // OR use a specific 'hasReturns' flag if backend supported it.
            // Based on plan, we can filter by 'returned' or 'partially_returned' status.
            // But API only takes single status. 
            // Better to let backend handle multiple status or fetch all and filter in frontend?
            // "Returns" tab essentially means status IN ('returned', 'partially_returned').
            // Updating API call to support this or filtering locally?
            // Let's modify api.ts/backend slightly if needed or just fetch everything and filter for now as MVP.
            // Wait, backend supports single status string. 
            // Let's rely on search for now or just filter client side since paginated... filtering client side on paginated data is bad.
            // I'll update backend invoices.js one more time to support comma separated status or just 'returns' alias.

            if (activeTab === 'returns') {
                // For now, let's assume we want to see returned items.
                // Ideally backend needs to support status=['returned', 'partially_returned'] or a new param.
                // I will stick to sending nothing for 'search' but maybe a special filter?
                // Let's use search param for now or rely on the user searching.
                // Actually, better: passing 'status=returned,partially_returned' and update backend to handle splitted status.
                params.status = 'returned,partially_returned';
            }

            const response = await invoiceAPI.getAll(params);

            if (response.success && response.data) {
                // Process invoices to handle partial returns visually
                const processedInvoices: Invoice[] = [];

                response.data.forEach(invoice => {
                    const returnedItems = invoice.items.filter(item => (item.returnedQuantity || 0) > 0);
                    const hasReturns = returnedItems.length > 0;

                    if (hasReturns) {
                        // Calculate Return Amount
                        const returnAmount = returnedItems.reduce((sum, item) => {
                            // Calculate proportional tax/discount if needed, but for now simple sum
                            return sum + (item.rate * (item.returnedQuantity || 0));
                        }, 0);

                        // 1. The "Sale" part (Original minus returns)
                        // If fully returned, we might still want to show the original sale as "Completed" 
                        // but maybe with 0 amount? Or keep original amount?
                        // User said: "split that 2 different bills... returned and completed"
                        // So: One bill shows the original successfully sold items.
                        // One bill shows the returned items.

                        // Helper to recalculate totals
                        const calculateTotals = (items: any[]) => {
                            let subtotal = 0;
                            let totalDiscount = 0;
                            let totalTax = 0;

                            items.forEach(item => {
                                const itemAmount = item.rate * item.quantity;
                                subtotal += itemAmount;

                                const discountAmount = itemAmount * (item.discountPercent / 100);
                                totalDiscount += discountAmount;

                                const taxBase = itemAmount - discountAmount;
                                const taxAmount = taxBase * (item.taxPercent / 100);
                                totalTax += taxAmount;
                            });

                            return {
                                subtotal,
                                totalDiscount,
                                totalTax,
                                netAmount: subtotal - totalDiscount + totalTax
                            };
                        };

                        const saleItems = invoice.items.map(item => {
                            const originalQty = Number(item.quantity) || 0;
                            const returnedQty = Number(item.returnedQuantity) || 0;
                            const remainingQty = Math.max(0, originalQty - returnedQty);

                            return {
                                ...item,
                                quantity: remainingQty,
                                amount: item.rate * remainingQty,
                                returnedQuantity: 0
                            };
                        }).filter(item => item.quantity > 0);

                        if (saleItems.length > 0) {
                            const saleTotals = calculateTotals(saleItems);
                            processedInvoices.push({
                                ...invoice,
                                status: 'completed',
                                ...saleTotals,
                                items: saleItems
                            });
                        }

                        const returnInvoiceItems = returnedItems.map(item => {
                            const returnedQty = Number(item.returnedQuantity) || 0;
                            return {
                                ...item,
                                quantity: returnedQty,
                                amount: item.rate * returnedQty,
                                returnedQuantity: 0
                            };
                        });

                        const returnTotals = calculateTotals(returnInvoiceItems);
                        processedInvoices.push({
                            ...invoice,
                            id: `${invoice.id}-return`,
                            invoiceNo: `${invoice.invoiceNo} (Return)`,
                            status: 'returned',
                            salesPerson: user?.fullName || invoice.salesPerson, // Use current user as sales person for return
                            ...returnTotals,
                            items: returnInvoiceItems,
                        } as any);

                    } else {
                        processedInvoices.push(invoice);
                    }
                });

                setInvoices(activeTab === 'returns'
                    ? processedInvoices.filter(inv => inv.status === 'returned')
                    : processedInvoices
                );
            }
        } catch (error) {
            console.error('Failed to load invoices:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInvoices();
    }, [debouncedSearch, activeTab]);

    const handleViewDetails = (invoice: Invoice) => {
        setSelectedInvoice(invoice);
        setDetailsOpen(true);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
            case 'pending': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
            case 'cancelled': return 'text-destructive bg-destructive/10 border-destructive/20';
            case 'returned': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
            case 'partially_returned': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
            default: return 'text-muted-foreground bg-muted border-muted';
        }
    };

    return (
        <AppLayout>
            <div className="flex flex-col h-full space-y-6 animate-fade-in-up">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Sales Receipts</h1>
                        <p className="text-muted-foreground mt-1">View past transactions and manage returns.</p>
                    </div>
                </div>

                <div className="bg-background/50 p-4 rounded-xl border border-border backdrop-blur-sm flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="flex items-center gap-2 bg-muted/30 p-1 rounded-lg border border-border">
                        <Button
                            variant={activeTab === 'all' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setActiveTab('all')}
                            className="px-4"
                        >
                            All Receipts
                        </Button>
                        <Button
                            variant={activeTab === 'returns' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setActiveTab('returns')}
                            className="px-4 gap-2"
                        >
                            <RotateCcw className="h-3 w-3" />
                            Returns
                        </Button>
                    </div>

                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by invoice no, customer, or phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 bg-background/50 border-border focus:ring-primary/20"
                        />
                    </div>
                </div>

                <div className="glass-panel flex-1 rounded-xl overflow-hidden flex flex-col">
                    <div className="overflow-x-auto overflow-y-auto custom-scrollbar">
                        <Table>
                            <TableHeader className="bg-muted/50 sticky top-0 z-10 backdrop-blur-md">
                                <TableRow className="border-border">
                                    <TableHead>Invoice No</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Sales Person</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead className="text-center">Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">Loading receipts...</TableCell>
                                    </TableRow>
                                ) : invoices.length > 0 ? (
                                    invoices.map((invoice) => (
                                        <TableRow key={invoice.id} className="border-border hover:bg-muted/5 cursor-pointer" onClick={() => handleViewDetails(invoice)}>
                                            <TableCell className="font-mono font-medium text-foreground">
                                                <div className="flex items-center gap-2">
                                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                                    {invoice.invoiceNo}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                    <Calendar className="h-4 w-4" />
                                                    {format(new Date(invoice.date), 'dd MMM yyyy')}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 font-medium text-foreground">
                                                    <User className="h-4 w-4 text-muted-foreground" />
                                                    {invoice.customer?.name || 'Walk-in Customer'}
                                                </div>
                                                {invoice.customer?.mobile && (
                                                    <div className="text-xs text-muted-foreground ps-6">{invoice.customer.mobile}</div>
                                                )}
                                            </TableCell>
                                            <TableCell>{invoice.salesPerson}</TableCell>
                                            <TableCell className="text-right font-bold text-foreground">
                                                AED {invoice.netAmount.toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant="outline" className={getStatusColor(invoice.status)}>
                                                    {invoice.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                        title="View Details"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleViewDetails(invoice);
                                                        }}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    {invoice.status !== 'returned' && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-muted-foreground hover:text-amber-600"
                                                            title="Return Items"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleViewDetails(invoice);
                                                            }}
                                                        >
                                                            <RotateCcw className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-64 text-center">
                                            <div className="flex flex-col items-center justify-center opacity-50">
                                                <FileText className="h-12 w-12 mb-4 text-muted-foreground" />
                                                <p className="text-lg font-medium text-foreground">No receipts found</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>

            <ReceiptDetailsDialog
                invoice={selectedInvoice}
                isOpen={detailsOpen}
                onClose={() => setDetailsOpen(false)}
                onUpdate={loadInvoices}
            />
        </AppLayout>
    );
}
