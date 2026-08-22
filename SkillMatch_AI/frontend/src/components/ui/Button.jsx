import * as React from "react"
import { cn } from "../../utils/cn"

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? React.Slot : "button"
    return (
        <Comp
            className={cn(
                "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",

                // Variants
                variant === "default" && "bg-primary text-white hover:bg-primaryDark",
                variant === "accent" && "bg-accent text-white hover:bg-accentDark",
                variant === "destructive" && "bg-red-500 text-white hover:bg-red-600",
                variant === "outline" && "border border-input bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100",
                variant === "secondary" && "bg-secondary text-white hover:bg-secondary/80",
                variant === "ghost" && "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100",
                variant === "link" && "text-primary underline-offset-4 hover:underline",
                (!variant || variant === "") && "bg-primary text-white hover:bg-primaryDark",

                // Sizes
                size === "default" && "h-10 px-4 py-2",
                size === "sm" && "h-9 rounded-md px-3",
                size === "lg" && "h-11 rounded-md px-8",
                size === "icon" && "h-10 w-10",
                (!size || size === "") && "h-10 px-4 py-2",

                className
            )}
            ref={ref}
            {...props}
        />
    )
})
Button.displayName = "Button"

export { Button }
