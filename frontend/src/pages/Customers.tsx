import { useState } from 'react';
import { format } from 'date-fns';
import { Search, User, Phone, MapPin, Calendar, Eye, FileText, ArrowRight, Mail, ShoppingBag, Receipt, Filter, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card'; // We might replace Card with divs for custom glass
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
import { cn } from '@/lib/utils';

export default function Customers() {
  const navigate = useNavigate();
  const { customers, getCustomerPrescriptions, getCustomerInvoices, setSelectedCustomer, setSelectedPrescription, branches } = useOptical();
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
      <div className="flex flex-col h-full gap-6 animate-fade-in-up">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Customer <span className="text-primary">Directory</span></h1>
            <p className="text-muted-foreground mt-1 text-lg">Manage your customer database and history</p>
          </div>
          <AddCustomerDialog />
        </div>

        <div className="grid gap-6 lg:grid-cols-12 flex-1 min-h-0">
          {/* Left Column - Customer List */}
          <div className="lg:col-span-4 flex flex-col gap-4 h-full overflow-hidden">
            {/* Search */}
            <div className="relative group">
              <div className="absolute inset-0 bg-primary/20 blur-md rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground z-10" />
              <Input
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-12 bg-muted/30 border-border text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-primary/50 relative z-10 rounded-xl"
              />
            </div>

            {/* Customer List */}
            <div className="glass-panel rounded-xl flex-1 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-border bg-muted/10 flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  {filteredCustomers.length} Customers found
                </span>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
              <ul className="divide-y divide-border overflow-y-auto custom-scrollbar flex-1">
                {filteredCustomers.map((customer, index) => (
                  <li key={customer.id}>
                    <button
                      onClick={() => setSelectedCustomerId(customer.id)}
                      className={cn(
                        "flex w-full items-center gap-4 p-4 text-left transition-all duration-200 hover:bg-muted/50",
                        selectedCustomerId === customer.id ? "bg-primary/10 border-l-2 border-primary" : "border-l-2 border-transparent"
                      )}
                    >
                      <div className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all",
                        selectedCustomerId === customer.id ? "bg-primary text-black shadow-[0_0_10px_#00FFFF]" : "bg-muted text-muted-foreground"
                      )}>
                        <User className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={cn("font-medium truncate transition-colors", selectedCustomerId === customer.id ? "text-primary" : "text-foreground")}>
                          {customer.name}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {customer.mobile}
                        </p>
                      </div>
                      {customer.age && (
                        <Badge variant="outline" className="text-[10px] border-border text-muted-foreground">
                          {customer.age}y
                        </Badge>
                      )}
                    </button>
                  </li>
                ))}
                {filteredCustomers.length === 0 && (
                  <li className="p-8 text-center flex flex-col items-center">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-3">
                      <User className="h-6 w-6 text-muted-foreground/40" />
                    </div>
                    <p className="text-muted-foreground">No customers found</p>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Right Column - Customer Details */}
          <div className="lg:col-span-8 flex flex-col h-full overflow-hidden animate-slide-up" style={{ animationDelay: '100ms' }}>
            {selectedCustomer ? (
              <div className="glass-panel flex-1 rounded-xl flex flex-col overflow-hidden relative">
                {/* Background Glow */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

                {/* Profile Header */}
                <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6 border-b border-border relative z-10">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary p-0.5 shadow-2xl">
                    <div className="h-full w-full rounded-2xl bg-background/50 backdrop-blur-md flex items-center justify-center">
                      <span className="text-3xl font-bold text-foreground">{selectedCustomer.name.charAt(0)}</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h2 className="text-3xl font-bold text-foreground tracking-tight">{selectedCustomer.name}</h2>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="bg-muted text-foreground hover:bg-muted/80 border-0 font-mono text-xs">ID: {selectedCustomer.id}</Badge>
                          <span className="text-xs text-muted-foreground">Joined {format(new Date(selectedCustomer.createdAt), 'MMM yyyy')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center gap-2 text-sm text-foreground bg-muted/30 p-2 rounded-lg border border-border">
                        <Phone className="h-4 w-4 text-primary" />
                        {selectedCustomer.mobile}
                      </div>
                      {selectedCustomer.email && (
                        <div className="flex items-center gap-2 text-sm text-foreground bg-muted/30 p-2 rounded-lg border border-border col-span-2">
                          <Mail className="h-4 w-4 text-primary" />
                          {selectedCustomer.email}
                        </div>
                      )}
                      {selectedCustomer.age && (
                        <div className="flex items-center gap-2 text-sm text-foreground bg-muted/30 p-2 rounded-lg border border-border">
                          <User className="h-4 w-4 text-primary" />
                          {selectedCustomer.age} years
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Stats Row */}
                <div className="grid grid-cols-3 divide-x divide-border border-b border-border bg-muted/10">
                  <div className="p-4 text-center hover:bg-muted/20 transition-colors">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Prescriptions</p>
                    <p className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
                      <Eye className="h-4 w-4 text-primary" /> {prescriptions.length}
                    </p>
                  </div>
                  <div className="p-4 text-center hover:bg-muted/20 transition-colors">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Orders</p>
                    <p className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
                      <ShoppingBag className="h-4 w-4 text-secondary" /> {invoices.length}
                    </p>
                  </div>
                  <div className="p-4 text-center hover:bg-muted/20 transition-colors">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Spent</p>
                    <p className="text-2xl font-bold text-emerald-400 flex items-center justify-center gap-2">
                      <DollarSign className="h-4 w-4 text-emerald-400" /> {formatCurrency(totalSpent)}
                    </p>
                  </div>
                </div>

                {/* Tabs Content */}
                <div className="flex-1 overflow-hidden p-6">
                  <Tabs defaultValue="prescriptions" className="h-full flex flex-col">
                    <TabsList className="w-full justify-start bg-muted p-1 rounded-xl mb-4 border border-border">
                      <TabsTrigger value="prescriptions" className="rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:shadow-none flex-1 md:flex-none">
                        Prescriptions
                      </TabsTrigger>
                      <TabsTrigger value="sales" className="rounded-lg data-[state=active]:bg-secondary/20 data-[state=active]:text-secondary data-[state=active]:shadow-none flex-1 md:flex-none">
                        Sales History
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="prescriptions" className="flex-1 overflow-hidden data-[state=active]:flex flex-col mt-0">
                      {prescriptions.length > 0 ? (
                        <div className="overflow-y-auto custom-scrollbar rounded-xl border border-border">
                          <Table>
                            <TableHeader className="bg-muted sticky top-0 z-10 backdrop-blur-md">
                              <TableRow className="border-border hover:bg-muted/50">
                                <TableHead className="text-muted-foreground">Date</TableHead>
                                <TableHead className="text-muted-foreground">Details</TableHead>
                                <TableHead className="text-muted-foreground text-center">Right Eye</TableHead>
                                <TableHead className="text-muted-foreground text-center">Left Eye</TableHead>
                                <TableHead className="text-right text-muted-foreground">Action</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {prescriptions.map((rx) => (
                                <TableRow key={rx.id} className="border-border hover:bg-muted/30 transition-colors">
                                  <TableCell className="font-mono text-xs text-muted-foreground">
                                    <div className="font-sans text-sm text-foreground font-medium">{format(new Date(rx.date), 'dd MMM yyyy')}</div>
                                    {format(new Date(rx.date), 'EEEE')}
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="font-mono text-[10px] border-border text-muted-foreground mb-1">{rx.documentNo}</Badge>
                                    <div className="text-xs text-muted-foreground">{rx.doctor}</div>
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <div className="inline-block bg-muted rounded px-2 py-1 border border-border">
                                      <div className="text-[10px] text-muted-foreground uppercase">SPH / CYL / AXIS</div>
                                      <div className="font-mono text-xs text-foreground">{rx.rightEye.sph} / {rx.rightEye.cyl} / {rx.rightEye.axis}</div>
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <div className="inline-block bg-muted rounded px-2 py-1 border border-border">
                                      <div className="text-[10px] text-muted-foreground uppercase">SPH / CYL / AXIS</div>
                                      <div className="font-mono text-xs text-foreground">{rx.leftEye.sph} / {rx.leftEye.cyl} / {rx.leftEye.axis}</div>
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <Button size="sm" onClick={() => handleUsePrescription(rx.id)} className="bg-primary/10 text-primary hover:bg-primary hover:text-black border border-primary/20">
                                      Use <ArrowRight className="ml-2 h-3 w-3" />
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center flex-1 text-muted-foreground border border-dashed border-border rounded-xl bg-muted/20 m-4">
                          <Eye className="h-10 w-10 mb-2 opacity-50" />
                          No prescriptions found
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="sales" className="flex-1 overflow-hidden data-[state=active]:flex flex-col mt-0">
                      {invoices.length > 0 ? (
                        <div className="overflow-y-auto custom-scrollbar rounded-xl border border-border">
                          <Table>
                            <TableHeader className="bg-muted sticky top-0 z-10 backdrop-blur-md">
                              <TableRow className="border-border hover:bg-muted/50">
                                <TableHead className="text-muted-foreground">Date</TableHead>
                                <TableHead className="text-muted-foreground">Invoice</TableHead>
                                <TableHead className="text-muted-foreground">Branch</TableHead>
                                <TableHead className="text-muted-foreground">Items</TableHead>
                                <TableHead className="text-muted-foreground text-right">Amount</TableHead>
                                <TableHead className="text-muted-foreground text-center">Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {invoices.map((inv) => (
                                <TableRow key={inv.id} className="border-border hover:bg-muted/30 transition-colors">
                                  <TableCell className="text-xs text-muted-foreground">
                                    <div className="text-foreground font-medium text-sm">{format(new Date(inv.date), 'dd MMM yyyy')}</div>
                                    {format(new Date(inv.date), 'hh:mm a')}
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="font-mono text-xs border-border text-secondary">{inv.invoiceNo}</Badge>
                                  </TableCell>
                                  <TableCell className="text-xs text-muted-foreground">
                                    {branches.find(b => b.id === inv.branchId)?.name || 'Main Branch'}
                                  </TableCell>
                                  <TableCell className="text-sm text-muted-foreground">
                                    {inv.items.length} items
                                  </TableCell>
                                  <TableCell className="text-right font-mono font-bold text-emerald-400">
                                    {formatCurrency(inv.netAmount)}
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 uppercase text-[10px]">
                                      {inv.status}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center flex-1 text-muted-foreground border border-dashed border-border rounded-xl bg-muted/20 m-4">
                          <ShoppingBag className="h-10 w-10 mb-2 opacity-50" />
                          No sales history found
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center p-8">
                <div className="glass-panel p-10 rounded-2xl flex flex-col items-center text-center max-w-md animate-scale-in">
                  <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-6 shadow-inner ring-1 ring-border">
                    <User className="h-10 w-10 text-muted-foreground/50" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">Select a Customer</h2>
                  <p className="text-muted-foreground mb-6">Choose a customer from the directory to view their detailed profile, prescriptions, and transaction history.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

