import { cn } from "@/lib/utils";

interface UserAvatarProps {
    className?: string;
    size?: "sm" | "md" | "lg";
    initials?: string;
}

export function UserAvatar({ className, size = "md", initials = "AD" }: UserAvatarProps) {
    const sizeClasses = {
        sm: "h-8 w-8",
        md: "h-9 w-9",
        lg: "h-10 w-10",
    };

    return (
        <div className={cn("rounded-full bg-gradient-to-tr from-primary to-secondary p-0.5", sizeClasses[size], className)}>
            <div className="h-full w-full rounded-full bg-background flex items-center justify-center">
                <span className="font-bold text-primary text-xs">{initials}</span>
            </div>
        </div>
    );
}
