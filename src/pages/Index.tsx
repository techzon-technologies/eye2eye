import { Eye, FileText, Users, TrendingUp, ArrowRight, Clock, Calendar, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AppLayout } from '@/components/layout/AppLayout';
import { useOptical } from '@/contexts/OpticalContext';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function Index() {
  const navigate = useNavigate();
  const { customers, prescriptions, invoices } = useOptical();

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.netAmount, 0);
  const todayDate = new Date();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const stats = [
    {
      title: 'Total Customers',
      value: customers.length,
      subtitle: 'Active accounts',
      icon: Users,
      gradient: 'from-primary/20 to-primary/5',
      iconBg: 'gradient-primary',
    },
    {
      title: 'Prescriptions',
      value: prescriptions.length,
      subtitle: 'Eye tests recorded',
      icon: Eye,
      gradient: 'from-success/20 to-success/5',
      iconBg: 'gradient-success',
    },
    {
      title: 'Invoices',
      value: invoices.length,
      subtitle: 'Sales completed',
      icon: FileText,
      gradient: 'from-warning/20 to-warning/5',
      iconBg: 'bg-warning',
    },
    {
      title: 'Revenue',
      value: formatCurrency(totalRevenue),
      subtitle: 'Total earnings',
      icon: TrendingUp,
      gradient: 'from-chart-4/20 to-chart-4/5',
      iconBg: 'bg-chart-4',
    },
  ];

  const quickActions = [
    {
      title: 'New Eye Test',
      description: 'Record a new prescription for a customer',
      icon: Eye,
      path: '/prescriptions',
      color: 'gradient-primary',
    },
    {
      title: 'Create Invoice',
      description: 'Process a new sale and billing',
      icon: FileText,
      path: '/sales',
      color: 'gradient-success',
    },
    {
      title: 'View Customers',
      description: 'Manage customer profiles and history',
      icon: Users,
      path: '/customers',
      color: 'bg-warning',
    },
  ];

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 animate-fade-in">
          <div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
              Welcome to <span className="text-gradient">OptiVision</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground mt-2">
              Your complete optical shop management solution
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 md:px-4 md:py-2 rounded-lg mt-4 lg:mt-0 w-fit">
            <Calendar className="h-4 w-4" />
            <span>{format(todayDate, 'EEEE, MMMM do, yyyy')}</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card
                key={stat.title}
                className={`overflow-hidden bg-gradient-to-br ${stat.gradient} border-0 shadow-lg animate-slide-up`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="flex flex-col sm:flex-row items-center sm:items-start gap-3 p-4 sm:p-6 text-center sm:text-left">
                  <div className={`flex h-10 w-10 sm:h-14 sm:w-14 items-center justify-center rounded-xl ${stat.iconBg} shadow-lg shrink-0`}>
                    <Icon className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="mb-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg md:text-xl font-semibold text-foreground">Quick Actions</h2>
            <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground text-xs md:text-sm">
              <Plus className="h-4 w-4" />
              New Customer
            </Button>
          </div>
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Card
                  key={action.title}
                  className="cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group overflow-hidden"
                  onClick={() => navigate(action.path)}
                >
                  <CardContent className="flex items-center justify-between p-6">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${action.color} shadow-lg transition-transform group-hover:scale-110`}>
                        <Icon className="h-7 w-7 text-primary-foreground" />
                      </div>
                      <div>
                        <p className="font-semibold text-lg text-foreground">{action.title}</p>
                        <p className="text-sm text-muted-foreground">{action.description}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-2 animate-slide-up" style={{ animationDelay: '300ms' }}>
          {/* Recent Prescriptions */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-primary/5 to-transparent">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Eye className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-base">Recent Prescriptions</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/prescriptions')} className="gap-1">
                View All
                <ArrowRight className="h-3 w-3" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {prescriptions.slice(0, 4).length > 0 ? (
                <ul className="divide-y divide-border">
                  {prescriptions.slice(0, 4).map((rx, index) => {
                    const customer = customers.find((c) => c.id === rx.customerId);
                    return (
                      <li
                        key={rx.id}
                        className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors animate-fade-in"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                            <Eye className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{customer?.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge variant="outline" className="text-[10px] font-mono">{rx.documentNo}</Badge>
                              <span className="text-xs text-muted-foreground">{rx.doctor}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{format(new Date(rx.date), 'dd MMM')}</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(rx.date), 'yyyy')}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="p-8 text-center">
                  <Eye className="h-10 w-10 mx-auto text-muted-foreground/30" />
                  <p className="mt-2 text-muted-foreground">No prescriptions yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Sales */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-success/5 to-transparent">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                  <FileText className="h-5 w-5 text-success" />
                </div>
                <CardTitle className="text-base">Recent Sales</CardTitle>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/sales')} className="gap-1">
                View All
                <ArrowRight className="h-3 w-3" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {invoices.slice(0, 4).length > 0 ? (
                <ul className="divide-y divide-border">
                  {invoices.slice(0, 4).map((invoice, index) => {
                    const customer = customers.find((c) => c.id === invoice.customerId);
                    return (
                      <li
                        key={invoice.id}
                        className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors animate-fade-in"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10">
                            <FileText className="h-5 w-5 text-success" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{customer?.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge variant="outline" className="text-[10px] font-mono">{invoice.invoiceNo}</Badge>
                              <Badge variant="secondary" className="text-[10px] uppercase">{invoice.paymentMethod}</Badge>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-semibold text-foreground">{formatCurrency(invoice.netAmount)}</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(invoice.date), 'dd MMM yyyy')}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="p-8 text-center">
                  <FileText className="h-10 w-10 mx-auto text-muted-foreground/30" />
                  <p className="mt-2 text-muted-foreground">No sales yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
