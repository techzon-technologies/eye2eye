
import { Button } from '@/components/ui/button';
import { Home, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background overflow-hidden relative">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-slate-800/[0.04] bg-[size:32px_32px]" />
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-background/80 to-background pointer-events-none" />
      <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px]" />
      <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-secondary/10 blur-[120px]" />

      <div className="relative z-10 container max-w-lg mx-auto px-4 text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">

        {/* 404 Glitch Text */}
        <div className="relative">
          <h1 className="text-[150px] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-foreground to-foreground/50 select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center text-[150px] font-black leading-none tracking-tighter text-primary/20 blur-lg animate-pulse">
            404
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4">
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Lost in the Void
          </h2>
          <p className="text-muted-foreground text-lg">
            The page you are looking for seems to have vanished into a black hole.
            It might have been moved, deleted, or never existed.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button
            size="lg"
            variant="default"
            className="w-full sm:w-auto min-w-[160px] shadow-lg shadow-primary/20 group"
            onClick={() => navigate('/')}
          >
            <Home className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
            Return Home
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="w-full sm:w-auto min-w-[160px] border-primary/20 hover:bg-primary/5 group"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
}
