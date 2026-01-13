
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCcw, AlertTriangle } from 'lucide-react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    private handleReload = () => {
        window.location.reload();
    };

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 relative overflow-hidden">
                    {/* Background Effects */}
                    <div className="absolute inset-0 bg-grid-slate-800/[0.04] bg-[size:32px_32px]" />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/90 to-background pointer-events-none" />

                    {/* Error Content */}
                    <div className="relative z-10 max-w-md w-full text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
                        <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-destructive/10 mb-4 animate-pulse">
                            <AlertTriangle className="w-12 h-12 text-destructive" />
                        </div>

                        <div className="space-y-2">
                            <h1 className="text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-destructive to-orange-500">
                                SYSTEM FAILURE
                            </h1>
                            <p className="text-muted-foreground">
                                Critical error detected in the mainframe.
                            </p>
                        </div>

                        <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/20 text-left overflow-auto max-h-40">
                            <code className="text-xs font-mono text-destructive/80">
                                {this.state.error?.message || 'Unknown error occurred'}
                            </code>
                        </div>

                        <div className="pt-4">
                            <Button
                                size="lg"
                                onClick={this.handleReload}
                                className="w-full shadow-lg shadow-destructive/20 hover:shadow-destructive/40 transition-all bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                            >
                                <RefreshCcw className="w-4 h-4 mr-2" />
                                Reboot System
                            </Button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
