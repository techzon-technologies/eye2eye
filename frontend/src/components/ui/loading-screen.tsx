
import { Loader2 } from 'lucide-react';

export function LoadingScreen() {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="relative flex flex-col items-center gap-4 p-8 rounded-2xl bg-card/50 border border-border/50 shadow-2xl backdrop-blur-xl">
                {/* Glowing Effect Background */}
                <div className="absolute inset-0 rounded-2xl bg-primary/5 blur-3xl -z-10 animate-pulse" />

                {/* Animated Icon */}
                <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                    <Loader2 className="w-12 h-12 text-primary animate-spin relative z-10" />
                </div>

                {/* Text Content */}
                <div className="text-center space-y-1">
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">
                        Loading System
                    </h3>
                    <p className="text-sm text-muted-foreground animate-pulse">
                        Please wait while we fetch your data...
                    </p>
                </div>

                {/* Optional Progress Bar (Visual only for now) */}
                <div className="w-48 h-1 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary animate-progress-indeterminate origin-left" />
                </div>
            </div>
        </div>
    );
}
