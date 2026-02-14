import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '../../lib/utils'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'critical' | 'high' | 'moderate' | 'low' | 'info' | 'sepsis' | 'adhf' | 'success' | 'warning'
  size?: 'sm' | 'md'
  pulse?: boolean
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', pulse = false, children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center font-medium rounded-full'
    
    const variants = {
      default: 'bg-soft-grey text-neutral-grey',
      critical: 'bg-critical-red text-white',
      high: 'bg-warning-orange text-white',
      moderate: 'bg-yellow-400 text-deep-charcoal',
      low: 'bg-success-green text-white',
      info: 'bg-info-blue text-white',
      sepsis: 'bg-chart-heart/20 text-chart-heart border border-chart-heart',
      adhf: 'bg-info-blue/20 text-info-blue border border-info-blue',
      success: 'bg-success-green/20 text-success-green border border-success-green',
      warning: 'bg-warning-orange/20 text-warning-orange border border-warning-orange',
    }

    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-3 py-1 text-sm',
    }

    return (
      <span
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          pulse && 'animate-pulse-slow',
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
)

Badge.displayName = 'Badge'

export default Badge
