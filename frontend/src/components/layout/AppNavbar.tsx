import { Eye, FileText, Users, Settings, LayoutDashboard, LogOut, User } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useOptical } from '@/contexts/OpticalContext';
import { useNavigate } from 'react-router-dom';

const navigationItems = [
    { title: 'Dashboard', url: '/', icon: LayoutDashboard },
    { title: 'Prescriptions', url: '/prescriptions', icon: Eye },
    { title: 'Sales & Billing', url: '/sales', icon: FileText },
    { title: 'Customers', url: '/customers', icon: Users },
];

export function AppNavbar() {
    const { user, logout } = useOptical();
    const navigate = useNavigate();
    
    const handleLogout = () => {
        logout();
        navigate('/login');
    };
    
    return (
        <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <div className="flex h-16 items-center px-4 container mx-auto gap-4">
                {/* Logo Section */}
                <div className="flex items-center gap-2 mr-4">
                    <img src="/favicon.png" alt="Logo" className="h-8 w-8 shrink-0 object-contain" />
                    <div className="flex flex-col overflow-hidden transition-all duration-300">
                        <span className="truncate text-sm font-bold text-foreground leading-none">OptiVision</span>
                        <span className="truncate text-[10px] font-medium text-foreground/60 leading-none mt-1">Optical Manager</span>
                    </div>
                </div>

                {/* Navigation Items */}
                {/* Navigation Items - Hidden on mobile, handled by Bottom Nav */}
                <div className="hidden md:flex flex-1 items-center justify-start gap-1 overflow-x-auto no-scrollbar">
                    {navigationItems.map((item) => (
                        <NavLink
                            key={item.title}
                            to={item.url}
                            end={item.url === '/'}
                            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground transition-all duration-200 rounded-lg hover:bg-accent hover:text-accent-foreground whitespace-nowrap"
                            activeClassName="bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary font-semibold"
                        >
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                        </NavLink>
                    ))}
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 ml-auto">
                    {user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full overflow-hidden">
                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                        <User className="h-4 w-4 text-primary" />
                                    </div>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                <div className="p-2 border-b border-border">
                                    <p className="text-sm font-medium">{user.fullName || user.username}</p>
                                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                                    <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                                </div>
                                <DropdownMenuItem onClick={() => navigate('/settings')}>
                                    <Settings className="mr-2 h-4 w-4" />
                                    <span>Settings</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleLogout}>
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                            Login
                        </Button>
                    )}
                    <Button variant="ghost" size="icon" asChild>
                        <NavLink to="/settings" className="text-muted-foreground hover:text-foreground md:hidden">
                            <Settings className="h-5 w-5" />
                            <span className="sr-only">Settings</span>
                        </NavLink>
                    </Button>
                </div>
            </div>
        </nav>
    );
}
