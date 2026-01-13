import { Eye, FileText, Users, TrendingUp, ArrowRight, Calendar, Plus, Activity, DollarSign, Clock, Building2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AppLayout } from '@/components/layout/AppLayout';
import { useOptical } from '@/contexts/OpticalContext';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { BranchSelector } from '@/components/common/BranchSelector';
import { useState, useMemo } from 'react';

export default function Index() {
  const navigate = useNavigate();
  const { user, customers, prescriptions, invoices, branches } = useOptical();
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');

  const filteredInvoices = useMemo(() => {
    if (selectedBranchId === 'all') return invoices;
    return invoices.filter(inv => inv.branchId?.toString() === selectedBranchId);
  }, [invoices, selectedBranchId]);

  const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + inv.netAmount, 0);
  const todayDate = new Date();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const stats = [
    {
      title: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      subtitle: '+12.5% from last month',
      icon: DollarSign,
      color: 'text-primary',
      bg: 'bg-primary/10',
      border: 'border-primary/20',
      glow: 'shadow-[0_0_15px_rgba(0,255,255,0.15)]',
    },
    {
      title: 'Total Customers',
      value: customers.length,
      subtitle: '+4 new today',
      icon: Users,
      color: 'text-secondary',
      bg: 'bg-secondary/10',
      border: 'border-secondary/20',
      glow: 'shadow-[0_0_15px_rgba(157,78,221,0.15)]',
    },
    {
      title: 'Prescriptions',
      value: prescriptions.length,
      subtitle: '12 pending review',
      icon: Activity,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
      border: 'border-emerald-400/20',
      glow: 'shadow-[0_0_15px_rgba(52,211,153,0.15)]',
    },
    {
      title: 'Invoices',
      value: filteredInvoices.length,
      subtitle: '8 paid today',
      icon: FileText,
      color: 'text-amber-400',
      bg: 'bg-amber-400/10',
      border: 'border-amber-400/20',
      glow: 'shadow-[0_0_15px_rgba(251,191,36,0.15)]',
    },
  ];

  const quickActions = [
    {
      title: 'New Prescription',
      description: 'Record eye test results',
      icon: Eye,
      path: '/prescriptions',
      decoration: 'from-primary/20 to-transparent',
    },
    {
      title: 'Create Invoice',
      description: 'Process new sale',
      icon: FileText,
      path: '/sales',
      decoration: 'from-secondary/20 to-transparent',
    },
    {
      title: 'Add Customer',
      description: 'Register new client',
      icon: Users,
      path: '/customers',
      decoration: 'from-emerald-400/20 to-transparent',
    },
  ];

  return (
    <AppLayout>
      <div className="h-full overflow-y-auto custom-scrollbar p-1 space-y-8 animate-fade-in-up">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
              Welcome back, {user?.fullName || user?.username || 'User'}!
            </h1>
            <p className="text-muted-foreground mt-1 text-lg">
              Overview of your optical business performance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 backdrop-blur-md bg-background/50 border border-border p-2 rounded-xl">
            <div className="flex items-center gap-3 pr-4 sm:border-r border-border/50">
              <div className="p-2 rounded-lg bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div className="pr-2">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Today</p>
                <p className="text-sm font-semibold text-foreground whitespace-nowrap">{format(todayDate, 'MMMM do, yyyy')}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-2 min-w-[200px]">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <BranchSelector
                  selectedBranchId={selectedBranchId === 'all' ? '' : selectedBranchId}
                  onSelect={(id) => setSelectedBranchId(id || 'all')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.title}
              className={cn(
                "glass-card rounded-xl p-6 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300",
                stat.glow, stat.border
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                <div className={cn("p-2 rounded-lg", stat.bg)}>
                  <stat.icon className={cn("h-5 w-5", stat.color)} />
                </div>
              </div>
              <div className="mt-2">
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <h3 className="text-3xl font-bold text-foreground mt-1 tracking-tight">{stat.value}</h3>
                <p className={cn("text-xs font-medium mt-2 flex items-center gap-1", stat.color)}>
                  <TrendingUp className="h-3 w-3" />
                  {stat.subtitle}
                </p>
              </div>
              {/* Decorative gradient blob */}
              <div className={cn("absolute -bottom-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none", stat.bg.replace('/10', '/30'))} />
            </div>
          ))}
        </div>

        {/* Quick Actions & Recent Activity Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Quick Actions Column */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Quick Actions
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {quickActions.map((action) => (
                <div
                  key={action.title}
                  onClick={() => navigate(action.path)}
                  className="glass-card p-0 rounded-xl cursor-pointer group hover:border-primary/50 relative overflow-hidden"
                >
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500", action.decoration)} />
                  <div className="p-6 relative z-10 flex flex-col items-center text-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20 group-hover:shadow-[0_0_15px_rgba(0,255,255,0.3)]">
                      <action.icon className="h-6 w-6 text-foreground group-hover:text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{action.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{action.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Sales Table */}
            <div className="glass-panel rounded-xl overflow-hidden mt-8">
              <div className="p-6 border-b border-border flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-foreground">Recent Transactions</h3>
                  <p className="text-sm text-muted-foreground">Latest financial activity</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigate('/sales')} className="bg-transparent border-border hover:bg-accent/10 hover:text-foreground">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
              <div className="p-0">
                {invoices.slice(0, 5).length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                        <tr>
                          <th className="px-6 py-3 font-medium">Invoice #</th>
                          <th className="px-6 py-3 font-medium">Customer</th>
                          <th className="px-6 py-3 font-medium">Amount</th>
                          <th className="px-6 py-3 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredInvoices.slice(0, 5).map((invoice) => {
                          const customer = customers.find(c => c.id === invoice.customerId);
                          const branch = branches.find(b => b.id === invoice.branchId);
                          return (
                            <tr key={invoice.id} className="hover:bg-muted/50 transition-colors">
                              <td className="px-6 py-4 font-mono text-xs">
                                <div className="flex flex-col">
                                  <span>{invoice.invoiceNo}</span>
                                  <span className="text-[10px] text-muted-foreground">{branch?.name || 'Main Branch'}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 font-medium text-foreground">{customer?.name}</td>
                              <td className="px-6 py-4 font-bold text-emerald-400">{formatCurrency(invoice.netAmount)}</td>
                              <td className="px-6 py-4">
                                <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20">Paid</Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">No recent transactions found.</div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Prescriptions Column */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Eye className="h-5 w-5 text-secondary" />
              Latest Eye Tests
            </h2>
            <div className="glass-panel rounded-xl p-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto max-h-[500px] custom-scrollbar">
                {prescriptions.length > 0 ? (
                  <div className="divide-y divide-border">
                    {prescriptions.slice(0, 5).map((rx) => {
                      const customer = customers.find(c => c.id === rx.customerId);
                      return (
                        <div key={rx.id} className="p-4 hover:bg-muted/50 transition-colors group cursor-pointer" onClick={() => navigate('/prescriptions')}>
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-secondary/10 flex items-center justify-center text-secondary font-bold text-xs ring-1 ring-secondary/20">
                                {customer?.name.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{customer?.name}</p>
                                <p className="text-xs text-muted-foreground">{rx.doctor}</p>
                              </div>
                            </div>
                            <span className="text-[10px] text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">{format(new Date(rx.date), 'MMM dd')}</span>
                          </div>
                          <div className="ml-11 grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-muted/30 p-1.5 rounded text-center border border-border">
                              <span className="text-muted-foreground block text-[10px] uppercase">Right Eye</span>
                              <span className="font-mono text-foreground">{rx.rightEye.sph} / {rx.rightEye.cyl}</span>
                            </div>
                            <div className="bg-muted/30 p-1.5 rounded text-center border border-border">
                              <span className="text-muted-foreground block text-[10px] uppercase">Left Eye</span>
                              <span className="font-mono text-foreground">{rx.leftEye.sph} / {rx.leftEye.cyl}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">No recent prescriptions.</div>
                )}
              </div>
              <div className="p-3 border-t border-border bg-muted/10 text-center">
                <Button variant="link" size="sm" onClick={() => navigate('/prescriptions')} className="text-secondary hover:text-secondary/80">
                  View All Records
                </Button>
              </div>
            </div>

            {/* Mini Promo Card */}
            <div className="glass-card rounded-xl p-6 bg-gradient-to-br from-primary/10 via-transparent to-transparent border-primary/20">
              <h3 className="font-bold text-foreground mb-2">Need Help?</h3>
              <p className="text-sm text-muted-foreground mb-4">Check the documentation or contact support for assistance with the new dashboard.</p>
              <Button size="sm" className="w-full bg-primary text-white dark:text-black hover:bg-primary/90">Contact Support</Button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

