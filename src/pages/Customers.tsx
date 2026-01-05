import { useState } from 'react';
import { format } from 'date-fns';
import { Search, User, Phone, MapPin, Calendar, Eye, FileText, ArrowRight, Mail, ShoppingBag, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AppLayout } from '@/components/layout/AppLayout';
import { useOptical } from '@/contexts/OpticalContext';
import { useNavigate } from 'react-router-dom';
import { AddCustomerDialog } from '@/components/customer/AddCustomerDialog';

export default function Customers() {
  const navigate = useNavigate();
  const { customers, getCustomerPrescriptions, getCustomerInvoices, setSelectedCustomer, setSelectedPrescription } = useOptical();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.mobile.includes(searchTerm)
  );

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const prescriptions = selectedCustomerId ? getCustomerPrescriptions(selectedCustomerId) : [];
  const invoices = selectedCustomerId ? getCustomerInvoices(selectedCustomerId) : [];

  const totalSpent = invoices.reduce((sum, inv) => sum + inv.netAmount, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleUsePrescription = (prescriptionId: string) => {
    const prescription = prescriptions.find((p) => p.id === prescriptionId);
    if (prescription && selectedCustomer) {
      setSelectedCustomer(selectedCustomer);
      setSelectedPrescription(prescription);
      navigate('/sales');
    }
  };

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Customer Management</h1>
            <p className="text-muted-foreground mt-1">View customer profiles and complete history</p>
          </div>
          <AddCustomerDialog />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Customer List */}
          <div className="space-y-4 animate-slide-up">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name or mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11"
              />
            </div>

            {/* Customer List */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <ul className="divide-y divide-border">
                  {filteredCustomers.map((customer, index) => (
                    <li key={customer.id}>
                      <button
                        onClick={() => setSelectedCustomerId(customer.id)}
                        className={`flex w-full items-center gap-4 p-4 text-left transition-all duration-200 hover:bg-accent/50 animate-fade-in ${
                          selectedCustomerId === customer.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                        }`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${
                          selectedCustomerId === customer.id ? 'gradient-primary shadow-lg' : 'bg-primary/10'
                        }`}>
                          <User className={`h-6 w-6 ${selectedCustomerId === customer.id ? 'text-primary-foreground' : 'text-primary'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">{customer.name}</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {customer.mobile}
                          </p>
                        </div>
                        {customer.age && (
                          <Badge variant="secondary" className="text-xs">
                            {customer.age}y
                          </Badge>
                        )}
                      </button>
                    </li>
                  ))}
                  {filteredCustomers.length === 0 && (
                    <li className="p-8 text-center">
                      <User className="h-10 w-10 mx-auto text-muted-foreground/40" />
                      <p className="mt-2 text-muted-foreground">No customers found</p>
                    </li>
                  )}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Customer Details */}
          <div className="lg:col-span-2 animate-slide-up" style={{ animationDelay: '100ms' }}>
            {selectedCustomer ? (
              <div className="space-y-6">
                {/* Customer Profile Card */}
                <Card className="overflow-hidden">
                  <div className="h-20 gradient-primary" />
                  <CardContent className="relative pt-0">
                    <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-10">
                      <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-card border-4 border-card shadow-xl">
                        <User className="h-10 w-10 text-primary" />
                      </div>
                      <div className="flex-1 pb-2">
                        <h2 className="text-2xl font-bold text-foreground">{selectedCustomer.name}</h2>
                        <Badge variant="outline" className="mt-1 font-mono text-xs">
                          ID: {selectedCustomer.id}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-6 pt-6 border-t border-border">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <Phone className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Phone</p>
                          <p className="font-medium">{selectedCustomer.mobile}</p>
                        </div>
                      </div>
                      {selectedCustomer.email && (
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                            <Mail className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Email</p>
                            <p className="font-medium truncate">{selectedCustomer.email}</p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <Calendar className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Customer Since</p>
                          <p className="font-medium">{format(new Date(selectedCustomer.createdAt), 'MMM yyyy')}</p>
                        </div>
                      </div>
                      {selectedCustomer.age && (
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Age</p>
                            <p className="font-medium">{selectedCustomer.age} years</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg gradient-primary shadow-md">
                        <Eye className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{prescriptions.length}</p>
                        <p className="text-xs text-muted-foreground">Prescriptions</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-success/10 to-success/5">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg gradient-success shadow-md">
                        <ShoppingBag className="h-6 w-6 text-success-foreground" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{invoices.length}</p>
                        <p className="text-xs text-muted-foreground">Orders</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-warning/10 to-warning/5">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-warning shadow-md">
                        <Receipt className="h-6 w-6 text-warning-foreground" />
                      </div>
                      <div>
                        <p className="text-lg font-bold">{formatCurrency(totalSpent)}</p>
                        <p className="text-xs text-muted-foreground">Total Spent</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* History Tabs */}
                <Tabs defaultValue="prescriptions">
                  <TabsList className="w-full justify-start bg-muted/50 p-1 rounded-lg">
                    <TabsTrigger
                      value="prescriptions"
                      className="gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-md"
                    >
                      <Eye className="h-4 w-4" />
                      Prescriptions ({prescriptions.length})
                    </TabsTrigger>
                    <TabsTrigger
                      value="sales"
                      className="gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-md"
                    >
                      <FileText className="h-4 w-4" />
                      Sales History ({invoices.length})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="prescriptions" className="mt-4">
                    <Card className="overflow-hidden">
                      <CardContent className="p-0">
                        {prescriptions.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow className="bg-muted/30 hover:bg-muted/30">
                                <TableHead className="font-semibold">Date</TableHead>
                                <TableHead className="font-semibold">Doc No</TableHead>
                                <TableHead className="font-semibold">Doctor</TableHead>
                                <TableHead className="font-semibold">Right Eye</TableHead>
                                <TableHead className="font-semibold">Left Eye</TableHead>
                                <TableHead className="text-right font-semibold">Action</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {prescriptions.map((rx, index) => (
                                <TableRow key={rx.id} className="hover:bg-accent/30 animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                                  <TableCell>
                                    <div>
                                      <p className="font-medium">{format(new Date(rx.date), 'dd MMM yyyy')}</p>
                                      <p className="text-xs text-muted-foreground">{format(new Date(rx.date), 'EEEE')}</p>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="font-mono text-xs">{rx.documentNo}</Badge>
                                  </TableCell>
                                  <TableCell className="text-muted-foreground">{rx.doctor}</TableCell>
                                  <TableCell>
                                    <span className="font-mono text-sm bg-primary/5 rounded px-2 py-1">
                                      {rx.rightEye.sph} / {rx.rightEye.cyl} × {rx.rightEye.axis}
                                    </span>
                                  </TableCell>
                                  <TableCell>
                                    <span className="font-mono text-sm bg-success/5 rounded px-2 py-1">
                                      {rx.leftEye.sph} / {rx.leftEye.cyl} × {rx.leftEye.axis}
                                    </span>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <Button
                                      size="sm"
                                      onClick={() => handleUsePrescription(rx.id)}
                                      className="gap-1 gradient-primary hover:opacity-90"
                                    >
                                      Use
                                      <ArrowRight className="h-3 w-3" />
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-16">
                            <Eye className="h-12 w-12 text-muted-foreground/30" />
                            <p className="mt-4 text-lg font-medium text-muted-foreground">No prescriptions</p>
                            <p className="text-sm text-muted-foreground">Create an eye test to add prescriptions</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="sales" className="mt-4">
                    <Card className="overflow-hidden">
                      <CardContent className="p-0">
                        {invoices.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow className="bg-muted/30 hover:bg-muted/30">
                                <TableHead className="font-semibold">Date</TableHead>
                                <TableHead className="font-semibold">Invoice No</TableHead>
                                <TableHead className="font-semibold">Items</TableHead>
                                <TableHead className="font-semibold">Payment</TableHead>
                                <TableHead className="text-right font-semibold">Amount</TableHead>
                                <TableHead className="font-semibold">Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {invoices.map((invoice, index) => (
                                <TableRow key={invoice.id} className="hover:bg-accent/30 animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                                  <TableCell>
                                    <div>
                                      <p className="font-medium">{format(new Date(invoice.date), 'dd MMM yyyy')}</p>
                                      <p className="text-xs text-muted-foreground">{format(new Date(invoice.date), 'hh:mm a')}</p>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="font-mono text-xs">{invoice.invoiceNo}</Badge>
                                  </TableCell>
                                  <TableCell>
                                    <span className="text-muted-foreground">{invoice.items.length} item(s)</span>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="secondary" className="uppercase text-xs">
                                      {invoice.paymentMethod.replace('_', ' ')}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <span className="font-mono font-semibold">{formatCurrency(invoice.netAmount)}</span>
                                  </TableCell>
                                  <TableCell>
                                    <Badge className={`capitalize ${invoice.status === 'completed' ? 'bg-success/10 text-success border-success/20' : 'bg-muted'}`}>
                                      {invoice.status}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-16">
                            <FileText className="h-12 w-12 text-muted-foreground/30" />
                            <p className="mt-4 text-lg font-medium text-muted-foreground">No sales history</p>
                            <p className="text-sm text-muted-foreground">Create an invoice to start tracking</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            ) : (
              <Card className="h-full min-h-[500px]">
                <CardContent className="flex h-full flex-col items-center justify-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                    <User className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <p className="mt-6 text-xl font-semibold text-muted-foreground">Select a customer</p>
                  <p className="mt-2 text-sm text-muted-foreground text-center max-w-xs">
                    Choose a customer from the list to view their complete profile and history
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
