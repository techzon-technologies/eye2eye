import { Eye, FileText, Users, LayoutDashboard, Package } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

const navigationItems = [
    { title: 'Dashboard', url: '/', icon: LayoutDashboard },
    { title: 'Products', url: '/products', icon: Package },
    { title: 'Sales', url: '/sales', icon: FileText },
    { title: 'Customers', url: '/customers', icon: Users },
];

export function MobileNav() {
    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/80 backdrop-blur-xl md:hidden pb-safe">
            <div className="flex h-20 items-center justify-around px-2 pb-2">
                {navigationItems.map((item) => (
                    <NavLink
                        key={item.title}
                        to={item.url}
                        end={item.url === '/'}
                        className={({ isActive }) => cn(
                            "flex flex-col items-center justify-center gap-1 min-w-[64px] h-full transition-all duration-300 relative",
                            isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <div className="absolute -top-[1px] h-[2px] w-12 bg-primary shadow-[0_0_10px_#00FFFF] rounded-full" />
                                )}
                                <div className={cn(
                                    "p-2 rounded-xl transition-all duration-300",
                                    isActive ? "bg-primary/10 shadow-[0_0_15px_rgba(0,255,255,0.15)]" : ""
                                )}>
                                    <item.icon className={cn("h-5 w-5", isActive && "drop-shadow-[0_0_5px_rgba(0,255,255,0.5)]")} />
                                </div>
                                <span className={cn("text-[10px] font-medium leading-none", isActive ? "text-primary" : "")}>{item.title}</span>
                            </>
                        )}
                    </NavLink>
                ))}
            </div>
        </div>
    );
}
