export const ease = [0.25, 0.46, 0.45, 0.94] as const

export const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.2, ease } },
}

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.25, ease } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.15, ease } },
}

export const staggerContainer = {
  visible: { transition: { staggerChildren: 0.05 } },
}
