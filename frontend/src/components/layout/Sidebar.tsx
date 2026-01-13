import { Eye, FileText, Users, Settings, LayoutDashboard, LogOut, Package, UserCog, Receipt, Wrench } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useOptical } from '@/contexts/OpticalContext';

export function Sidebar() {
    const { user, logout } = useOptical();

    const navigationItems = [
        { title: 'Dashboard', url: '/', icon: LayoutDashboard },
        { title: 'Products', url: '/products', icon: Package },
        { title: 'Prescriptions', url: '/prescriptions', icon: Eye },
        { title: 'Sales & Billing', url: '/sales', icon: FileText },
        { title: 'Sales Receipts', url: '/receipts', icon: Receipt },
        { title: 'Customers', url: '/customers', icon: Users },
        { title: 'Service & Repair', url: '/services', icon: Wrench },
        { title: 'Settings', url: '/settings', icon: Settings },
    ];

    // Add Manage Users for admins
    if (user?.role === 'admin') {
        navigationItems.push({ title: 'Manage Users', url: '/users', icon: UserCog });
    }

    return (
        <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-white/10 bg-background/80 backdrop-blur-xl z-50 transition-all duration-300">
            {/* Logo Section */}
            <div className="h-20 flex items-center px-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                    <img src="/favicon.png" alt="Logo" className="h-8 w-8 object-contain" />
                    <div className="flex flex-col">
                        <span className="text-xl font-bold tracking-tight text-foreground">Eye2Eye</span>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
                {navigationItems.map((item) => (
                    <NavLink
                        key={item.url}
                        to={item.url}
                        className={({ isActive }) => cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                            isActive
                                ? "bg-primary/10 text-primary shadow-[0_0_20px_rgba(0,255,255,0.1)] border border-primary/20"
                                : "text-muted-foreground hover:text-accent-foreground hover:bg-accent hover:border-accent/10"
                        )}
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_10px_#00FFFF] rounded-r-full" />
                                )}
                                <item.icon className={cn("h-5 w-5 transition-colors", isActive ? "text-primary drop-shadow-[0_0_5px_rgba(0,255,255,0.5)]" : "group-hover:text-accent-foreground")} />
                                <span className={cn("font-medium tracking-wide", isActive ? "font-semibold" : "")}>{item.title}</span>
                                {isActive && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-50" />
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer / User Profile */}
            <div className="p-4 border-t border-white/5">
                <div className="glass-card rounded-xl p-4 flex items-center gap-3">
                    <UserAvatar
                        size="lg"
                        initials={user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'AD'}
                    />
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{user?.fullName || 'User'}</p>
                        <p className="text-xs text-muted-foreground truncate">{user?.email || 'user@example.com'}</p>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={logout}
                    >
                        <LogOut className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </aside>
    );
}
