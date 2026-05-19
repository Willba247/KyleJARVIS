'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { fadeUp } from '@/lib/animation'

interface PageTransitionProps {
  children: React.ReactNode
}

export function PageTransition({ children }: PageTransitionProps): JSX.Element {
  const reduced = useReducedMotion()

  if (reduced) {
    return <div>{children}</div>
  }

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {children}
    </motion.div>
  )
}
