import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "../../utils/cn"

const Progress = React.forwardRef(({ className, value, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("relative h-4 w-full overflow-hidden rounded-full bg-secondary/20 dark:bg-gray-800", className)}
        {...props}
    >
        <motion.div
            className="h-full w-full flex-1 bg-primary transition-all rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${value || 0}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
        />
    </div>
))
Progress.displayName = "Progress"

export { Progress }
