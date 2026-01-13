import { useState, useEffect } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { useOptical } from '@/contexts/OpticalContext';
import { serviceAPI, invoiceAPI } from '@/services/api';
import { Loader2, Plus, Calendar as CalendarIcon, Search, Receipt, X, User, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { Customer, Invoice } from '@/types/optical';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/use-debounce';
import { CustomerSelector } from '@/components/prescription/CustomerSelector';
import { Separator } from '@/components/ui/separator';

interface AddServiceDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function AddServiceDialog({ isOpen, onClose, onSuccess }: AddServiceDialogProps) {
    const { user } = useOptical();
    const [loading, setLoading] = useState(false);
    const [serviceNo, setServiceNo] = useState('');

    // Invoice Search State
    const [searchInvoiceNo, setSearchInvoiceNo] = useState('');
    const debouncedSearchInvoice = useDebounce(searchInvoiceNo, 500);
    const [searchingInvoice, setSearchingInvoice] = useState(false);
    const [searchResults, setSearchResults] = useState<Invoice[]>([]);
    const [linkedInvoice, setLinkedInvoice] = useState<Invoice | null>(null);

    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [itemName, setItemName] = useState('');
    const [issueDescription, setIssueDescription] = useState('');
    const [receivedDate, setReceivedDate] = useState<Date>(new Date());
    const [expectedDate, setExpectedDate] = useState<Date | undefined>(undefined);

    useEffect(() => {
        if (isOpen) {
            fetchNextServiceNo();
            // Reset form
            setSearchInvoiceNo('');
            setLinkedInvoice(null);
            setSearchResults([]);
            setSelectedCustomer(null);
            setItemName('');
            setIssueDescription('');
            setReceivedDate(new Date());
            setExpectedDate(undefined);
        }
    }, [isOpen]);

    const fetchNextServiceNo = async () => {
        try {
            const response = await serviceAPI.getNextNumber();
            if (response && response.serviceNo) {
                setServiceNo(response.serviceNo);
            }
        } catch (error) {
            console.error('Failed to fetch next service number:', error);
        }
    };

    // Effect for debounced search
    useEffect(() => {
        const searchInvoices = async () => {
            if (!debouncedSearchInvoice.trim()) {
                setSearchResults([]);
                return;
            }

            // Don't search if we currently have a linked invoice that matches the input
            if (linkedInvoice && linkedInvoice.invoiceNo === debouncedSearchInvoice) return;

            setSearchingInvoice(true);
            try {
                const response = await invoiceAPI.getAll({ search: debouncedSearchInvoice, limit: 5 });
                if (response && response.data) {
                    setSearchResults(response.data);
                }
            } catch (error) {
                console.error("Error searching invoices:", error);
            } finally {
                setSearchingInvoice(false);
            }
        };

        searchInvoices();
    }, [debouncedSearchInvoice, linkedInvoice]);

    const handleSelectInvoice = (invoice: Invoice) => {
        setLinkedInvoice(invoice);
        setSearchInvoiceNo(invoice.invoiceNo); // Update input to show selected
        setSearchResults([]); // Hide results

        // Auto-fill customer
        if (invoice.customer) {
            setSelectedCustomer(invoice.customer);
            // Auto-fill Item Details logic
            if (invoice.items.length === 1) {
                // Single item: Auto-fill everything
                const item = invoice.items[0];
                const itemLabel = item.itemCode ? `${item.productName} (${item.itemCode})` : item.productName;
                setItemName(itemLabel);
                // Pre-fill description with purchase context
                setIssueDescription(`Service for ${item.productName}. Purchased on ${format(new Date(invoice.date), 'dd MMM yyyy')}.`);
            } else if (invoice.items.length > 0) {
                // Multiple items: Clear name to force selection, but could arguably default to first
                // Let's default to empty to force user to pick the specific item from chips
                setItemName('');
                toast({ title: "Select Item", description: "Please select the specific item from the invoice items below." });
            }
        }
        toast({ title: "Invoice Linked", description: `Service job linked to ${invoice.invoiceNo}` });
    };

    const handleClearInvoice = () => {
        setLinkedInvoice(null);
        setSelectedCustomer(null);
        setSearchInvoiceNo('');
        setSearchResults([]);
        setItemName('');
        setIssueDescription('');
    };

    const handleItemChipClick = (item: any) => {
        const itemLabel = item.itemCode ? `${item.productName} (${item.itemCode})` : item.productName;
        setItemName(itemLabel);
        // Update description when specific item is picked
        if (linkedInvoice) {
            setIssueDescription(`Service for ${item.productName}. Purchased on ${format(new Date(linkedInvoice.date), 'dd MMM yyyy')}.`);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCustomer || !itemName || !serviceNo) return;

        try {
            setLoading(true);
            await serviceAPI.create({
                customerId: selectedCustomer.id,
                invoiceId: linkedInvoice?.id,
                serviceNo,
                itemName,
                issueDescription,
                receivedDate: format(receivedDate, 'yyyy-MM-dd'),
                expectedDeliveryDate: expectedDate ? format(expectedDate, 'yyyy-MM-dd') : undefined,
                estimatedCost: 0,
                advancePaid: 0,
                status: 'pending',
                technicianNotes: '',
                finalCost: 0
            });
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to create service:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-4xl bg-background/95 border-border backdrop-blur-xl p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-6 pb-4 border-b border-border/50">
                    <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                        <Clock className="w-6 h-6 text-primary" />
                        New Service Job
                        <span className="text-sm font-mono font-normal text-muted-foreground ml-auto bg-muted px-2 py-1 rounded-md mr-8">
                            {serviceNo || <Loader2 className="w-3 h-3 animate-spin" />}
                        </span>
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 h-full">
                        {/* LEFT COLUMN: Customer & Invoice */}
                        <div className="border-r border-border/50 bg-muted/10 p-6 space-y-6">
                            <div>
                                <Label className="text-primary font-semibold mb-2 block flex items-center gap-2">
                                    <Receipt className="w-4 h-4" /> Link Invoice
                                </Label>
                                <div className="space-y-2 relative">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                                        <Input
                                            placeholder="Search Invoice (e.g. INV-001)"
                                            value={searchInvoiceNo}
                                            onChange={(e) => {
                                                setSearchInvoiceNo(e.target.value);
                                                if (!e.target.value) handleClearInvoice();
                                            }}
                                            className="pl-9 bg-background"
                                        />
                                        {searchingInvoice && (
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Search Results Dropdown */}
                                    {searchResults.length > 0 && !linkedInvoice && (
                                        <div className="absolute z-50 w-full mt-1 bg-popover text-popover-foreground shadow-lg rounded-lg border border-border animate-in fade-in zoom-in-95">
                                            <ul className="max-h-[200px] overflow-auto py-1">
                                                {searchResults.map((invoice) => (
                                                    <li key={invoice.id}>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleSelectInvoice(invoice)}
                                                            className="w-full flex flex-col items-start px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors text-left"
                                                        >
                                                            <div className="flex w-full justify-between items-center font-medium">
                                                                <span>{invoice.invoiceNo}</span>
                                                                <span className="text-xs text-muted-foreground">{format(new Date(invoice.date), 'dd MMM')}</span>
                                                            </div>
                                                            {invoice.customer && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    {invoice.customer.name}
                                                                </span>
                                                            )}
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {linkedInvoice && (
                                        <div className="p-3 bg-primary/10 border border-primary/20 rounded-md flex items-start justify-between animate-in fade-in slide-in-from-top-2">
                                            <div>
                                                <p className="text-xs font-mono text-primary font-bold mb-1">{linkedInvoice.invoiceNo}</p>
                                                <p className="text-xs text-muted-foreground">Purchased: {format(new Date(linkedInvoice.date), 'dd MMM yyyy')}</p>
                                            </div>
                                            <Button
                                                type="button" variant="ghost" size="sm" onClick={handleClearInvoice}
                                                className="h-6 w-6 p-0 rounded-full hover:bg-destructive/20 hover:text-destructive"
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <Separator />

                            <div>
                                <Label className="text-primary font-semibold mb-2 block flex items-center gap-2">
                                    <User className="w-4 h-4" /> Customer Details
                                </Label>
                                {selectedCustomer ? (
                                    <div className="p-4 border rounded-lg bg-background shadow-sm space-y-2">
                                        <p className="font-medium text-lg">{selectedCustomer.name}</p>
                                        <div className="text-sm text-muted-foreground space-y-1">
                                            <p>{selectedCustomer.mobile}</p>
                                            {selectedCustomer.email && <p>{selectedCustomer.email}</p>}
                                            {selectedCustomer.address && <p className="line-clamp-2">{selectedCustomer.address}</p>}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <CustomerSelector onSelect={setSelectedCustomer} />
                                        <p className="text-xs text-muted-foreground italic">
                                            Or select an invoice above to auto-fill.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Service Details */}
                        <div className="p-6 space-y-5">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Item Name / Model</Label>
                                    <Input
                                        placeholder="e.g. Ray-Ban Aviator Frame"
                                        value={itemName}
                                        onChange={(e) => setItemName(e.target.value)}
                                        required
                                        className="font-medium"
                                    />
                                    {linkedInvoice && linkedInvoice.items.length > 0 && (
                                        <div className="flex flex-wrap gap-2 pt-1">
                                            {linkedInvoice.items.map((item, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => handleItemChipClick(item)}
                                                    className={cn(
                                                        "text-xs px-2.5 py-1 rounded-full border transition-all truncate max-w-[200px]",
                                                        (itemName === item.productName || itemName.startsWith(item.productName))
                                                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                                            : "bg-muted/50 hover:bg-muted border-transparent hover:border-border"
                                                    )}
                                                >
                                                    {item.productName}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label>Issue Description</Label>
                                    <Textarea
                                        placeholder="Describe the issue or service required..."
                                        value={issueDescription}
                                        onChange={(e) => setIssueDescription(e.target.value)}
                                        className="h-24 resize-none"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Received Date</Label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !receivedDate && "text-muted-foreground")}>
                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                    {receivedDate ? format(receivedDate, "PPP") : <span>Pick a date</span>}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0">
                                                <Calendar mode="single" selected={receivedDate} onSelect={(date) => date && setReceivedDate(date)} initialFocus />
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Expected Delivery</Label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !expectedDate && "text-muted-foreground")}>
                                                    <Clock className="mr-2 h-4 w-4" />
                                                    {expectedDate ? format(expectedDate, "PPP") : <span>Pick a date</span>}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0">
                                                <Calendar mode="single" selected={expectedDate} onSelect={setExpectedDate} initialFocus disabled={(date) => date < new Date()} />
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                </div>
                            </div>

                            <Separator />
                        </div>
                    </div>

                    <DialogFooter className="p-6 pt-2 border-t border-border/50 bg-muted/5">
                        <Button type="button" variant="ghost" onClick={onClose} className="mr-2">Cancel</Button>
                        <Button type="submit" size="lg" disabled={loading || !selectedCustomer || !itemName} className="min-w-[150px] shadow-lg shadow-primary/20">
                            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                            Create Service Job
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
