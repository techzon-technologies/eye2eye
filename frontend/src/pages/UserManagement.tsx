import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import {
    Users,
    UserPlus,
    Shield,
    Mail,
    Calendar,
    UserCheck,
    UserX,
    Trash2,
    MoreVertical,
    Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { authAPI } from '@/services/api';
import { Badge } from '@/components/ui/badge';
import { useOptical } from '@/contexts/OpticalContext';
import { format } from 'date-fns';

export default function UserManagement() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddUserOpen, setIsAddUserOpen] = useState(false);
    const { toast } = useToast();
    const { user: currentUser } = useOptical();

    // Form state
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        fullName: '',
        role: 'staff'
    });

    const loadUsers = async () => {
        try {
            setLoading(true);
            // We don't have a dedicated getAll users endpoint in authAPI yet, 
            // but we can assume we'll need it or use a generic one if available.
            // For now, let's assume we can fetch all users from the backend.
            const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/users`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setUsers(data.data);
            }
        } catch (error) {
            console.error('Failed to load users:', error);
            toast({
                title: 'Error',
                description: 'Failed to load user list',
                variant: 'destructive'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await authAPI.register(formData);
            if (response.success) {
                toast({
                    title: 'Success',
                    description: 'User created successfully',
                });
                setIsAddUserOpen(false);
                setFormData({
                    username: '',
                    email: '',
                    password: '',
                    fullName: '',
                    role: 'staff'
                });
                loadUsers();
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to create user',
                variant: 'destructive'
            });
        }
    };

    const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
        toast({
            title: 'Note',
            description: 'Deactivation functionality coming soon',
        });
    };

    const getRoleBadge = (role: string) => {
        const variants: Record<string, string> = {
            admin: 'bg-red-500/20 text-red-400 border-red-500/30',
            manager: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
            staff: 'bg-green-500/20 text-green-400 border-green-500/30'
        };
        return (
            <Badge className={`${variants[role] || ''} border capitalize px-2 py-0.5`}>
                {role}
            </Badge>
        );
    };

    return (
        <AppLayout>
            <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                            <Users className="h-8 w-8 text-primary shadow-primary/20" />
                            User Management
                        </h1>
                        <p className="text-muted-foreground">Manage staff accounts and permissions</p>
                    </div>

                    <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20">
                                <UserPlus className="h-4 w-4 mr-2" />
                                Add New User
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px] glass-panel border-border bg-background/95 backdrop-blur-2xl text-foreground">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                                    <Plus className="h-5 w-5 text-primary" />
                                    Create Staff Account
                                </DialogTitle>
                                <DialogDescription className="text-muted-foreground">
                                    Enter details for the new staff member. Default role is Staff.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleCreateUser} className="space-y-4 py-4">
                                <div className="grid gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="fullName" className="text-foreground">Full Name</Label>
                                        <Input
                                            id="fullName"
                                            placeholder="John Doe"
                                            value={formData.fullName}
                                            onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                                            required
                                            className="bg-background border-input text-foreground focus:border-primary/50"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="username" className="text-foreground">Username</Label>
                                        <Input
                                            id="username"
                                            placeholder="johndoe"
                                            value={formData.username}
                                            onChange={e => setFormData({ ...formData, username: e.target.value })}
                                            required
                                            className="bg-background border-input text-foreground focus:border-primary/50"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email" className="text-foreground">Email Address</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="john@example.com"
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            required
                                            className="bg-background border-input text-foreground focus:border-primary/50"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="password" className="text-foreground">Password</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            placeholder="••••••••"
                                            value={formData.password}
                                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                                            required
                                            className="bg-background border-input text-foreground focus:border-primary/50"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="role" className="text-foreground">Role</Label>
                                        <Select
                                            value={formData.role}
                                            onValueChange={val => setFormData({ ...formData, role: val })}
                                        >
                                            <SelectTrigger className="bg-background border-input text-foreground focus:border-primary/50">
                                                <SelectValue placeholder="Select role" />
                                            </SelectTrigger>
                                            <SelectContent className="bg-background border-border text-foreground">
                                                <SelectItem value="staff">Staff</SelectItem>
                                                <SelectItem value="manager">Manager</SelectItem>
                                                <SelectItem value="admin">Admin</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                                        Create Account
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <Card className="glass-panel border-border overflow-hidden bg-card/40 backdrop-blur-md">
                    <Table>
                        <TableHeader className="bg-muted/50">
                            <TableRow className="border-border hover:bg-transparent">
                                <TableHead className="text-muted-foreground font-semibold">User</TableHead>
                                <TableHead className="text-muted-foreground font-semibold">Role</TableHead>
                                <TableHead className="text-muted-foreground font-semibold">Status</TableHead>
                                <TableHead className="text-muted-foreground font-semibold">Joined</TableHead>
                                <TableHead className="text-right text-muted-foreground font-semibold">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-12">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                            <span className="text-muted-foreground font-mono">Loading users...</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : users && users.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-12">
                                        <span className="text-muted-foreground">No users found.</span>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users && users.map((u) => (
                                    <TableRow key={u.id} className="border-border hover:bg-muted/50 transition-colors">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center border border-border">
                                                    <span className="text-primary font-bold">{u.fullName?.split(' ').map((n: string) => n[0]).join('')}</span>
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-foreground font-medium">{u.fullName}</span>
                                                    <span className="text-xs text-muted-foreground">@{u.username} • {u.email}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>{getRoleBadge(u.role)}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className={`h-2 w-2 rounded-full ${u.isActive ? 'bg-green-500 shadow-sm' : 'bg-slate-500'}`} />
                                                <span className={u.isActive ? 'text-green-600 dark:text-green-400 text-sm' : 'text-muted-foreground text-sm'}>
                                                    {u.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {u.createdAt ? format(new Date(u.createdAt), 'MMM dd, yyyy') : 'N/A'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="bg-background border-border text-foreground">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuSeparator className="bg-border" />
                                                    <DropdownMenuItem
                                                        className="flex items-center gap-2 cursor-pointer focus:bg-muted"
                                                        onClick={() => toggleUserStatus(u.id, u.isActive)}
                                                        disabled={u.id === currentUser?.id}
                                                    >
                                                        {u.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                                                        {u.isActive ? 'Deactivate' : 'Activate'}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10 flex items-center gap-2 cursor-pointer" disabled={u.id === currentUser?.id}>
                                                        <Trash2 className="h-4 w-4" />
                                                        Delete User
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
            </div>
        </AppLayout>
    );
}
