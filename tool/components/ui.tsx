import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from 'react'

const BUTTON_BASE =
  'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[4px] text-xs font-medium outline-none transition-all duration-150 hover:-translate-y-px active:translate-y-0 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50'

const BUTTON_VARIANTS = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  outline: 'border border-border bg-background text-foreground hover:bg-muted',
  ghost: 'text-muted-foreground hover:bg-muted hover:text-foreground',
  destructive:
    'border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20',
} as const

const BUTTON_SIZES = {
  sm: 'h-7 px-2.5 text-[11px]',
  md: 'h-9 px-3',
  icon: 'h-8 w-8',
} as const

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof BUTTON_VARIANTS
  size?: keyof typeof BUTTON_SIZES
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      {...props}
    />
  )
}

export function Card({
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-[6px] border border-border bg-card text-card-foreground ${className}`}
      {...props}
    />
  )
}

interface AlertProps {
  variant?: 'error' | 'success' | 'info'
  children: ReactNode
  className?: string
}

const ALERT_VARIANTS = {
  error: 'border-destructive/30 bg-destructive/10 text-destructive',
  success: 'border-success/30 bg-success/10 text-success',
  info: 'border-border bg-muted/60 text-muted-foreground',
} as const

export function Alert({ variant = 'error', children, className = '' }: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-[4px] border px-2.5 py-1.5 text-xs ${ALERT_VARIANTS[variant]} ${className}`}
    >
      {children}
    </div>
  )
}
