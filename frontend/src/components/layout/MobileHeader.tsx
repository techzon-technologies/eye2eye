import { LogOut, User } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useOptical } from '@/contexts/OpticalContext';
import { useNavigate } from 'react-router-dom';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function MobileHeader() {
    const { user, logout } = useOptical();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-white/5 bg-background/80 backdrop-blur-xl md:hidden px-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <img src="/favicon.png" alt="Logo" className="h-8 w-8 object-contain" />
                <span className="text-lg font-bold tracking-tight text-foreground">Eye2Eye</span>
            </div>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <div className="cursor-pointer">
                        <UserAvatar
                            size="md"
                            initials={user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'AD'}
                        />
                    </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-background/95 backdrop-blur-xl border-white/10">
                    <DropdownMenuLabel>
                        <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none text-foreground">{user?.fullName || 'User'}</p>
                            <p className="text-xs leading-none text-muted-foreground">{user?.email || 'authenticated'}</p>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem
                        onClick={() => navigate('/settings')}
                        className="focus:bg-white/5 cursor-pointer"
                    >
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile Settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={handleLogout}
                        className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
