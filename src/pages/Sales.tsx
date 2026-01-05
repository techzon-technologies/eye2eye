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

  const handleSaveInvoice = () => {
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

    const invoice: Invoice = {
      id: Date.now().toString(),
      invoiceNo,
      customerId: selectedCustomer.id,
      prescriptionId: selectedPrescription?.id,
      date: invoiceDate,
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

    addInvoice(invoice);

    toast({
      title: 'Invoice Created',
      description: `Invoice ${invoiceNo} has been saved successfully.`,
    });

    // Reset form
    setItems([]);
    setSelectedPrescription(null);
  };

  const clearPrescription = () => {
    setSelectedPrescription(null);
  };

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row flex-wrap items-start sm:items-center justify-between gap-4">
          <div className="animate-fade-in">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Sales & Billing</h1>
            <p className="text-muted-foreground mt-1">Create invoices and process payments</p>
          </div>
          <div className="flex gap-2 animate-fade-in">
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button onClick={handleSaveInvoice} size="lg" className="gap-2 gradient-primary hover:opacity-90 transition-opacity shadow-lg">
              <Save className="h-4 w-4" />
              Save Invoice
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Invoice Details */}
          <div className="space-y-6 animate-slide-up">
            {/* Invoice Info */}
            <Card className="overflow-hidden">
              <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-transparent">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-primary" />
                    Invoice Details
                  </span>
                  <Badge className="font-mono gradient-primary text-primary-foreground border-0">
                    {invoiceNo}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      Date & Time
                    </div>
                    <p className="font-medium">{format(invoiceDate, 'dd MMM yyyy')}</p>
                    <p className="text-sm text-muted-foreground">{format(invoiceDate, 'hh:mm a')}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sales-person" className="flex items-center gap-2 text-sm">
                    <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    Sales Person
                  </Label>
                  <Input
                    id="sales-person"
                    placeholder="Enter name"
                    value={salesPerson}
                    onChange={(e) => setSalesPerson(e.target.value)}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branch" className="flex items-center gap-2 text-sm">
                    <Building className="h-3.5 w-3.5 text-muted-foreground" />
                    Branch / Counter
                  </Label>
                  <Input
                    id="branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="h-11"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Customer Selection */}
            <Card className="overflow-hidden">
              <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-transparent">
                <CardTitle className="text-base flex items-center gap-2">
                  <UserIcon className="h-4 w-4 text-primary" />
                  Customer
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <CustomerSelector onSelect={setSelectedCustomer} />
              </CardContent>
            </Card>

            {/* Linked Prescription */}
            {selectedPrescription && (
              <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-transparent animate-scale-in overflow-hidden">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-base">
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4 text-primary" />
                      Linked Prescription
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={clearPrescription}
                      className="h-7 w-7"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Document No</span>
                      <Badge variant="outline" className="font-mono text-xs">{selectedPrescription.documentNo}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date</span>
                      <span>{format(new Date(selectedPrescription.date), 'dd MMM yyyy')}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-3 p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Right Eye (OD)</p>
                        <p className="font-mono text-xs font-medium">
                          {selectedPrescription.rightEye.sph} / {selectedPrescription.rightEye.cyl}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Left Eye (OS)</p>
                        <p className="font-mono text-xs font-medium">
                          {selectedPrescription.leftEye.sph} / {selectedPrescription.leftEye.cyl}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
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
          <div className="lg:col-span-2 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <InvoiceItemsTable items={items} onChange={setItems} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
