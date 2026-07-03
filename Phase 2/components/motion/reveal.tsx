'use client'

import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'

type RevealProps = {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
} & Omit<HTMLMotionProps<'div'>, 'children'>

/**
 * Lightweight scroll-reveal wrapper used across the site pages.
 * Keeps the existing luxury feel with a soft fade + rise on enter.
 */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  ...props
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}
