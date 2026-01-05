import { Eye, FileText, Users, LayoutDashboard } from 'lucide-react';
import { NavLink } from '@/components/NavLink';

const navigationItems = [
    { title: 'Dashboard', url: '/', icon: LayoutDashboard },
    { title: 'Prescriptions', url: '/prescriptions', icon: Eye },
    { title: 'Sales', url: '/sales', icon: FileText },
    { title: 'Customers', url: '/customers', icon: Users },
];

export function MobileNav() {
    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
            <div className="flex h-16 items-center justify-around px-2">
                {navigationItems.map((item) => (
                    <NavLink
                        key={item.title}
                        to={item.url}
                        end={item.url === '/'}
                        className="flex flex-col items-center justify-center gap-1 min-w-[64px] h-full text-muted-foreground transition-colors hover:text-foreground"
                        activeClassName="text-primary font-medium"
                    >
                        <item.icon className="h-5 w-5" />
                        <span className="text-[10px] leading-none">{item.title}</span>
                    </NavLink>
                ))}
            </div>
        </div>
    );
}
