import { useState } from 'react';
import { format } from 'date-fns';
import { Save, Printer, FileText, X, Eye, Receipt, Clock, User as UserIcon, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomerSelector } from '@/components/prescription/CustomerSelector';
import { InvoiceItemsTable } from '@/components/sales/InvoiceItemsTable';
import { InvoiceTotals } from '@/components/sales/InvoiceTotals';
import { PaymentMethodSelector } from '@/components/sales/PaymentMethodSelector';
import { useOptical } from '@/contexts/OpticalContext';
import { InvoiceItem, Invoice } from '@/types/optical';
import { cn } from '@/lib/utils';

export default function Sales() {
  const { toast } = useToast();
  const {
    selectedCustomer,
    setSelectedCustomer,
    selectedPrescription,
    setSelectedPrescription,
    addInvoice,
  } = useOptical();

  const [invoiceNo] = useState(`INV-${format(new Date(), 'yyyy')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`);
  const [invoiceDate] = useState(new Date());
  const [salesPerson, setSalesPerson] = useState('');
  const [branch, setBranch] = useState('Main Branch');
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi' | 'bank_transfer' | 'credit'>('cash');

  // Calculate totals
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
  const totalDiscount = items.reduce((sum, item) => {
    const itemSubtotal = item.quantity * item.rate;
    return sum + itemSubtotal * (item.discountPercent / 100);
  }, 0);
  const totalTax = items.reduce((sum, item) => {
    const itemSubtotal = item.quantity * item.rate;
    const afterDiscount = itemSubtotal - itemSubtotal * (item.discountPercent / 100);
    return sum + afterDiscount * (item.taxPercent / 100);
  }, 0);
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

    if (items.length === 0) {
      toast({
        title: 'Error',
        description: 'Please add at least one item',
        variant: 'destructive',
      });
      return;
    }

    try {
      const invoice: Invoice = {
        id: Date.now().toString(),
        invoiceNo,
        customerId: selectedCustomer.id,
        prescriptionId: selectedPrescription?.id,
        date: invoiceDate as any, // Send as string/Date, backend expects ISO or YYYY-MM-DD. Date object usually works with mysql2 but let's be safe if it fails again.
        salesPerson,
        branch,
        items,
        subtotal,
        totalDiscount,
        totalTax,
        netAmount,
        paymentMethod,
        status: 'completed',
      };

      // Ensure date is formatted if needed, or rely on API wrapper.
      // The previous error was "Incorrect date value".
      // Let's manually format it to strict YYYY-MM-DD HH:mm:ss or similar if needed,
      // but simpler is just passing it and letting JSON.stringify handle it,
      // EXCEPT JSON.stringify makes it ISO string... which MySQL might dislike if strict.
      // Let's use the same fix as Prescriptions: pass as 'any' but maybe formatting it manually isn't needed if we trust the previous fix?
      // Actually, in Prescriptions we did `date: testDate as any` where testDate was a string YYYY-MM-DD.
      // Here invoiceDate is a Date object.
      // Let's format it to YYYY-MM-DD.
      (invoice as any).date = format(invoiceDate, 'yyyy-MM-dd HH:mm:ss');

      await addInvoice(invoice);

      toast({
        title: 'Invoice Created',
        description: `Invoice ${invoiceNo} has been saved successfully.`,
      });

      // Reset form
      setItems([]);
      setSelectedPrescription(null);
      setSalesPerson('');
    } catch (error) {
      console.error('Failed to save invoice:', error);
      toast({
        title: 'Save Failed',
        description: error instanceof Error ? error.message : 'Failed to save invoice',
        variant: 'destructive',
      });
    }
  };

  const clearPrescription = () => {
    setSelectedPrescription(null);
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full gap-6 animate-fade-in-up">
        {/* Header */}
        <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Sales & <span className="text-primary">Billing</span></h1>
            <p className="text-muted-foreground mt-1 text-lg">Create invoices and process payments</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="gap-2 border-border hover:bg-accent/10 hover:text-foreground"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button onClick={handleSaveInvoice} size="lg" className="gap-2 gradient-primary hover:opacity-90 shadow-[0_0_20px_rgba(0,255,255,0.3)] border-0 text-white dark:text-black font-semibold">
              <Save className="h-4 w-4" />
              Save Invoice
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 flex-1 min-h-0">
          {/* Left Column - Invoice Details */}
          <div className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2 h-full">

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

              <div className="space-y-1.5">
                <Label htmlFor="branch" className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Building className="h-3.5 w-3.5" />
                  Branch / Counter
                </Label>
                <Input
                  id="branch"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="bg-background/50 border-input text-foreground h-10 focus:border-primary/50"
                />
              </div>
            </div>

            {/* Customer Selection */}
            <div className="glass-panel rounded-xl relative z-20">
              <div className="p-4 border-b border-border bg-muted/10 flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-primary" />
                <span className="font-medium text-foreground">Customer</span>
              </div>
              <div className="p-4">
                <CustomerSelector onSelect={setSelectedCustomer} />
              </div>
            </div>

            {/* Linked Prescription */}
            {selectedPrescription && (
              <div className="glass-panel p-4 rounded-xl border-l-4 border-l-primary relative overflow-hidden animate-scale-in">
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
            )}

            {/* Payment Method */}
            <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />

            {/* Invoice Totals */}
            <InvoiceTotals
              subtotal={subtotal}
              totalDiscount={totalDiscount}
              totalTax={totalTax}
              netAmount={netAmount}
            />
          </div>

          {/* Right Column - Items Table */}
          <div className="lg:col-span-8 flex flex-col h-full overflow-hidden animate-slide-up" style={{ animationDelay: '100ms' }}>
            <InvoiceItemsTable items={items} onChange={setItems} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
