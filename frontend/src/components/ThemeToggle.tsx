import { useState, useEffect } from 'react';
import { Moon, Sun, ChevronLeft, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ThemeToggle() {
    const [isOpen, setIsOpen] = useState(false);
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        if (typeof window !== 'undefined') {
            const savedTheme = localStorage.getItem('theme');
            return (savedTheme as 'light' | 'dark') || 'dark';
        }
        return 'dark';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');

        if (theme === 'light') {
            root.classList.add('light');
        } else {
            root.classList.add('dark');
        }

        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    };

    return (
        <div className="fixed right-0 top-1/2 -translate-y-1/2 z-50 group">
            <div className={cn(
                "flex items-center transition-transform duration-300 ease-out",
                isOpen ? "translate-x-0" : "translate-x-[calc(100%-2rem)] md:group-hover:translate-x-0"
            )}>

                {/* Visual Tab / Handle - Toggle Button */}
                <div
                    onClick={() => setIsOpen(!isOpen)}
                    className="bg-primary/20 backdrop-blur-md rounded-l-lg p-0 w-8 h-10 flex items-center justify-center border-y border-l border-primary/30 cursor-pointer shadow-[-5px_0_15px_rgba(0,0,0,0.1)] hover:bg-background/80 transition-colors"
                >
                    <ChevronLeft className={cn("h-4 w-4 text-primary transition-transform duration-300", isOpen && "rotate-180", "md:group-hover:rotate-180")} />
                </div>

                {/* Content Panel */}
                <div className="bg-background/90 backdrop-blur-xl border border-border rounded-bl-xl p-3 shadow-2xl flex flex-col gap-3 min-w-[60px] relative">
                    <div className="text-center">
                        <Button
                            onClick={toggleTheme}
                            variant="outline"
                            className={cn(
                                "w-full justify-center transition-all duration-300"
                            )}
                        >
                            {theme === 'dark' ? (
                                <Moon className="h-4 w-4" />
                            ) : (
                                <Sun className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
