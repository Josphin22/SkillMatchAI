import * as React from "react"
import { cn } from "../../utils/cn"

const Badge = React.forwardRef(({ className, variant = "default", ...props }, ref) => {
    return (
        <div
            ref={ref}
            className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                variant === "default" && "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
                variant === "secondary" && "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
                variant === "destructive" && "border-transparent bg-red-500 text-white hover:bg-red-500/80",
                variant === "outline" && "text-foreground",
                variant === "success" && "border-transparent bg-green-500/10 text-green-700 dark:bg-green-500/20 dark:text-green-400",
                variant === "warning" && "border-transparent bg-orange-500/10 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400",
                variant === "primary" && "border-transparent bg-primary/10 text-primary dark:bg-primary/20",
                className
            )}
            {...props}
        />
    )
})
Badge.displayName = "Badge"

export { Badge }
