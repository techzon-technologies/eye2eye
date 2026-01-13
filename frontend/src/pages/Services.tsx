import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useOptical } from '@/contexts/OpticalContext';
import { serviceAPI } from '@/services/api';
import { Service, ServiceStatus } from '@/types/optical';
import { format } from 'date-fns';
import {
    Plus,
    Search,
    Filter,
    Wrench,
    CheckCircle2,
    Clock,
    Truck,
    XCircle,
    AlertCircle,
    Printer,
    MoreHorizontal,
    FileText,
    Receipt
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AddServiceDialog } from '@/components/service/AddServiceDialog';
import { toast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Services() {
    const { user } = useOptical();
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [activeTab, setActiveTab] = useState('active');
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

    useEffect(() => {
        fetchServices();
    }, [activeTab, statusFilter]);

    const fetchServices = async () => {
        setLoading(true);
        try {
            let statuses = undefined;
            if (activeTab === 'active') {
                statuses = 'pending,in_progress';
            } else if (activeTab === 'completed') {
                statuses = 'completed,delivered'; // 'ready' if added later
            }

            // If explicit filter is set (not 'all'), it overrides the tab logic or combines 
            // For now, let's keep it simple: filter dropdown works globally or within tabs. 
            // Let's make the filter dropdown refine the current view.

            const response = await serviceAPI.getAll({
                search: searchQuery,
                status: statusFilter !== 'all' ? statusFilter : statuses
            });
            if (response && response.data) {
                setServices(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch services:', error);
            toast({
                title: "Error",
                description: "Failed to load service jobs.",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchServices();
    };

    const handleStatusUpdate = async (id: string, newStatus: ServiceStatus) => {
        try {
            await serviceAPI.updateStatus(id, newStatus);
            toast({ title: "Status Updated", description: `Service job marked as ${newStatus.replace('_', ' ')}` });
            fetchServices();
        } catch (error) {
            console.error('Failed to update status:', error);
            toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
        }
    };

    const getStatusBadge = (status: ServiceStatus) => {
        switch (status) {
            case 'pending':
                return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-yellow-200"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
            case 'in_progress':
                return <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200"><Wrench className="w-3 h-3 mr-1" /> In Progress</Badge>;
            case 'completed':
                return <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" /> Ready</Badge>;
            case 'delivered':
                return <Badge variant="secondary" className="bg-gray-100 text-gray-800 hover:bg-gray-200 border-gray-200"><Truck className="w-3 h-3 mr-1" /> Delivered</Badge>;
            case 'cancelled':
                return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Cancelled</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <AppLayout>
            <div className="space-y-6 container mx-auto max-w-[1400px] p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card/50 p-6 rounded-xl border border-border/50 backdrop-blur-sm shadow-sm">
                    {/* ... (rest of the header content) ... */}
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Service & Repair</h1>
                        <p className="text-muted-foreground mt-1">Manage repairs, job cards, and service status.</p>
                    </div>
                    <Button onClick={() => setIsAddDialogOpen(true)} className="shadow-lg shadow-primary/20 transition-all hover:scale-105 text-primary-foreground">
                        <Plus className="h-4 w-4 mr-2" />
                        New Job
                    </Button>
                </div>

                <div className="grid gap-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
                            <TabsList className="grid w-full grid-cols-3 md:w-[400px]">
                                <TabsTrigger value="active">Active Jobs</TabsTrigger>
                                <TabsTrigger value="completed">Completed</TabsTrigger>
                                <TabsTrigger value="all">All History</TabsTrigger>
                            </TabsList>
                        </Tabs>

                        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
                            <div className="relative flex-1 md:w-[300px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search Service No, Customer, or Item..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9 bg-background/50"
                                />
                            </div>
                            <Button type="submit" variant="secondary">Search</Button>
                        </form>
                    </div>

                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-md overflow-hidden">
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow>
                                        <TableHead className="w-[140px]">Service No</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Item Details</TableHead>
                                        <TableHead>Linked Sale</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Est. Cost</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loading ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="h-48 text-center">
                                                <div className="flex flex-col items-center justify-center text-muted-foreground">
                                                    <Loader2 className="h-8 w-8 animate-spin mb-2 text-primary" />
                                                    Loading services...
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : services.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="h-48 text-center">
                                                <div className="flex flex-col items-center justify-center text-muted-foreground opacity-50">
                                                    <Wrench className="h-10 w-10 mb-2" />
                                                    <p>No service jobs found.</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        services.map((service) => (
                                            <TableRow key={service.id} className="group hover:bg-muted/50 transition-colors">
                                                <TableCell className="font-mono font-medium text-primary">
                                                    {service.serviceNo}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm">{format(new Date(service.receivedDate), 'dd MMM yyyy')}</span>
                                                        {service.expectedDeliveryDate && (
                                                            <span className="text-xs text-muted-foreground">Due: {format(new Date(service.expectedDeliveryDate), 'dd MMM')}</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium">{service.customerName || 'Unknown'}</span>
                                                        <span className="text-xs text-muted-foreground">{service.customerMobile}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium">{service.itemName}</div>
                                                    <div className="text-xs text-muted-foreground line-clamp-1 max-w-[200px]" title={service.issueDescription}>
                                                        {service.issueDescription}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {service.invoiceNo ? (
                                                        <Badge variant="outline" className="font-mono text-xs flex w-fit items-center gap-1 hover:bg-primary/10 cursor-pointer">
                                                            <Receipt className="h-3 w-3" />
                                                            {service.invoiceNo}
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>{getStatusBadge(service.status)}</TableCell>
                                                <TableCell className="font-mono">
                                                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(service.estimatedCost)}
                                                    {service.advancePaid > 0 && (
                                                        <div className="text-xs text-green-600">Ad: {service.advancePaid}</div>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-background">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="w-[160px]">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuItem>
                                                                <FileText className="mr-2 h-4 w-4" /> View Details
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem>
                                                                <Printer className="mr-2 h-4 w-4" /> Print Job Card
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuSub>
                                                                <DropdownMenuSubTrigger>
                                                                    <Wrench className="mr-2 h-4 w-4" /> Update Status
                                                                </DropdownMenuSubTrigger>
                                                                <DropdownMenuSubContent>
                                                                    <DropdownMenuRadioGroup value={service.status} onValueChange={(val) => handleStatusUpdate(service.id, val as ServiceStatus)}>
                                                                        <DropdownMenuRadioItem value="pending">Pending</DropdownMenuRadioItem>
                                                                        <DropdownMenuRadioItem value="in_progress">In Progress</DropdownMenuRadioItem>
                                                                        <DropdownMenuRadioItem value="completed">Ready</DropdownMenuRadioItem>
                                                                        <DropdownMenuRadioItem value="delivered">Delivered</DropdownMenuRadioItem>
                                                                        <DropdownMenuRadioItem value="cancelled">Cancelled</DropdownMenuRadioItem>
                                                                    </DropdownMenuRadioGroup>
                                                                </DropdownMenuSubContent>
                                                            </DropdownMenuSub>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>

                <AddServiceDialog
                    isOpen={isAddDialogOpen}
                    onClose={() => setIsAddDialogOpen(false)}
                    onSuccess={() => {
                        fetchServices();
                    }}
                />
            </div>
        </AppLayout>
    );
}

function Loader2(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
    )
}
