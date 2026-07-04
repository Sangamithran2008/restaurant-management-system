import Link from 'next/link'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const luxeButtonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-sm text-xs font-medium uppercase tracking-luxe transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        gold: 'bg-gold text-primary-foreground hover:bg-[var(--gold-soft)]',
        outline:
          'border border-gold/50 text-gold hover:bg-gold hover:text-primary-foreground',
        ghost: 'text-foreground hover:text-gold',
        light:
          'bg-foreground text-background hover:bg-foreground/85',
      },
      size: {
        sm: 'h-9 px-5',
        md: 'h-11 px-7',
        lg: 'h-13 px-9 text-[0.8rem]',
      },
    },
    defaultVariants: {
      variant: 'gold',
      size: 'md',
    },
  },
)

type LuxeButtonProps = VariantProps<typeof luxeButtonVariants> & {
  className?: string
  children: React.ReactNode
} & (
    | ({ href: string } & React.ComponentProps<typeof Link>)
    | ({ href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>)
  )

export function LuxeButton({
  className,
  variant,
  size,
  href,
  children,
  ...props
}: LuxeButtonProps) {
  const classes = cn(luxeButtonVariants({ variant, size }), className)

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        {...(props as Omit<React.ComponentProps<typeof Link>, 'href'>)}
      >
        {children}
      </Link>
    )
  }

  return (
    <button
      className={classes}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  )
}
