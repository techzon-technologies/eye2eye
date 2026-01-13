import { useState, useMemo, useEffect } from 'react';
import {
  Receipt,
  Clock,
  User as UserIcon,
  Building,
  Eye,
  X,
  Save,
  Printer,
  ChevronLeft
} from 'lucide-react';
import { format } from 'date-fns';
import { useOptical } from '@/contexts/OpticalContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomerSelector } from '@/components/prescription/CustomerSelector';
import { BranchSelector } from '@/components/common/BranchSelector';
import { InvoiceItemsTable } from '@/components/sales/InvoiceItemsTable';
import { InvoiceTotals } from '@/components/sales/InvoiceTotals';
import { PaymentMethodSelector } from '@/components/sales/PaymentMethodSelector';
import { InvoiceItem, Customer } from '@/types/optical';
import { Link } from 'react-router-dom';

export default function Sales() {
  const {
    selectedCustomer,
    setSelectedCustomer,
    selectedPrescription,
    clearPrescription,
    addInvoice,
    user
  } = useOptical();

  const [invoiceNo] = useState(`INV-${format(new Date(), 'yyyy')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`);
  const [invoiceDate] = useState(new Date());
  const [salesPerson, setSalesPerson] = useState(user?.fullName || '');
  const [branchId, setBranchId] = useState<string>('');
  const [branch, setBranch] = useState('Main Branch');
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi' | 'bank_transfer' | 'credit'>('cash');

  // Sync sales person when user loads
  useEffect(() => {
    if (user?.fullName && !salesPerson) {
      setSalesPerson(user.fullName);
    }
  }, [user, salesPerson]);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (item.quantity * item.rate), 0), [items]);
  const totalDiscount = useMemo(() => items.reduce((sum, item) => sum + (item.quantity * item.rate * (item.discountPercent / 100)), 0), [items]);
  const totalTax = useMemo(() => {
    return items.reduce((sum, item) => {
      const taxable = (item.quantity * item.rate) - (item.quantity * item.rate * (item.discountPercent / 100));
      return sum + (taxable * (item.taxPercent / 100));
    }, 0);
  }, [items]);
  const netAmount = subtotal - totalDiscount + totalTax;

  const handleSaveInvoice = async () => {
    if (!selectedCustomer) {
      toast({
        title: 'Error',
        description: 'Please select a customer',
        variant: 'destructive',
      });
      return;
    }

    if (!branchId) {
      toast({
        title: 'Error',
        description: 'Please select a branch',
        variant: 'destructive',
      });
      return;
    }

    if (items.length === 0) {
      toast({
        title: 'Error',
        description: 'Please add at least one item',
        variant: 'destructive',
      });
      return;
    }

    try {
      await addInvoice({
        invoiceNo,
        customerId: selectedCustomer.id,
        prescriptionId: selectedPrescription?.id,
        date: invoiceDate as any,
        salesPerson,
        branchId,
        branch,
        items,
        subtotal,
        totalDiscount,
        totalTax,
        netAmount,
        paymentMethod,
        status: 'completed'
      });

      toast({
        title: 'Success',
        description: 'Invoice saved successfully',
      });

      // Clear state after successful save
      setItems([]);
      setSelectedCustomer(null as any);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save invoice',
        variant: 'destructive',
      });
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-64px)] p-6 space-y-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10 text-primary">
                <ChevronLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Point of Sale</h1>
              <p className="text-muted-foreground text-sm">Create new sales invoice</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="gap-2 border-border hover:bg-accent/10 text-foreground">
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button onClick={handleSaveInvoice} size="lg" className="gap-2 gradient-primary hover:opacity-90 shadow-[0_0_20px_rgba(0,255,255,0.3)] border-0 text-white dark:text-black font-semibold">
              <Save className="h-4 w-4" />
              Save Invoice
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-6 flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-2">
          {/* Top Section - Metadata & Customer */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 shrink-0">
            {/* Invoice Info */}
            <div className="glass-panel p-6 rounded-xl space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-primary font-medium">
                  <Receipt className="h-4 w-4" />
                  Invoice Details
                </div>
                <Badge variant="outline" className="font-mono text-xs border-primary/30 text-primary bg-primary/5">
                  {invoiceNo}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-background/50 p-3 rounded-lg border border-border">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <Clock className="h-3 w-3" />
                    Date
                  </div>
                  <p className="font-medium text-foreground">{format(invoiceDate, 'dd MMM yyyy')}</p>
                  <p className="text-xs text-muted-foreground">{format(invoiceDate, 'hh:mm a')}</p>
                </div>
                <div className="bg-background/50 p-3 rounded-lg border border-border">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <UserIcon className="h-3 w-3" />
                    Sales Person
                  </div>
                  <Input
                    value={salesPerson}
                    onChange={(e) => setSalesPerson(e.target.value)}
                    placeholder="Name"
                    className="h-6 p-0 border-0 bg-transparent text-sm focus-visible:ring-0 placeholder:text-muted-foreground/50 text-foreground"
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <Label htmlFor="branch" className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Building className="h-3.5 w-3.5" />
                  Branch / Counter
                </Label>
                <BranchSelector
                  selectedBranchId={branchId}
                  onSelect={(id, name) => {
                    setBranchId(id);
                    setBranch(name);
                  }}
                />
              </div>
            </div>

            {/* Customer Selection */}
            <div className="glass-panel rounded-xl flex flex-col h-full">
              <div className="p-4 border-b border-border bg-muted/10 flex items-center gap-2 shrink-0">
                <UserIcon className="h-4 w-4 text-primary" />
                <span className="font-medium text-foreground">Customer</span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-center">
                <CustomerSelector onSelect={setSelectedCustomer} />
              </div>
            </div>

            {/* Linked Prescription or Payment Summary */}
            <div className="flex flex-col gap-6">
              {selectedPrescription ? (
                <div className="glass-panel p-4 rounded-xl border-l-4 border-l-primary relative overflow-hidden animate-scale-in flex-1">
                  <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
                  <div className="flex items-center justify-between mb-3 relative z-10">
                    <div className="flex items-center gap-2 text-primary font-medium">
                      <Eye className="h-4 w-4" />
                      Linked Prescription
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={clearPrescription}
                      className="h-6 w-6 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm relative z-10">
                    <div>
                      <p className="text-xs text-muted-foreground">Document No</p>
                      <p className="font-mono text-foreground">{selectedPrescription.documentNo}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="text-foreground">{format(new Date(selectedPrescription.date), 'dd MMM')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-3 p-2 bg-muted/40 rounded-lg border border-border relative z-10">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase mb-0.5">OD (Right)</p>
                      <p className="font-mono text-xs font-medium text-foreground">
                        {selectedPrescription.rightEye.sph} / {selectedPrescription.rightEye.cyl}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase mb-0.5">OS (Left)</p>
                      <p className="font-mono text-xs font-medium text-foreground">
                        {selectedPrescription.leftEye.sph} / {selectedPrescription.leftEye.cyl}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="glass-panel p-6 rounded-xl flex-1 flex flex-col items-center justify-center text-center opacity-50 border-dashed">
                  <Eye className="h-8 w-8 text-muted-foreground/30 mb-2" />
                  <p className="text-sm text-muted-foreground">No Prescription Linked</p>
                  <p className="text-xs text-muted-foreground/50">Select a customer or add items to link</p>
                </div>
              )}
            </div>
          </div>

          {/* Middle Section - Items Table */}
          <div className="flex flex-col h-[600px] min-h-[400px] shrink-0 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <InvoiceItemsTable items={items} onChange={setItems} />
          </div>

          {/* Bottom Section - Payment & Totals */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-12 shrink-0">
            <div className="lg:col-span-7">
              <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />
            </div>
            <div className="lg:col-span-5">
              <InvoiceTotals
                subtotal={subtotal}
                totalDiscount={totalDiscount}
                totalTax={totalTax}
                netAmount={netAmount}
              />
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
