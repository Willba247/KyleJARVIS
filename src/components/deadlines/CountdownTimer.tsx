import { differenceInCalendarDays, parseISO, startOfDay } from 'date-fns'

interface CountdownTimerProps {
  date: string
}

export function CountdownTimer({ date }: CountdownTimerProps): JSX.Element {
  const days = differenceInCalendarDays(parseISO(date), startOfDay(new Date()))

  let text: string
  let color: string

  if (days > 30) {
    text = `${days} days`
    color = 'var(--color-success)'
  } else if (days >= 7) {
    text = `${days} days`
    color = 'var(--color-warning)'
  } else if (days >= 1) {
    text = `${days} days`
    color = 'var(--color-danger)'
  } else if (days === 0) {
    text = 'Today'
    color = 'var(--color-danger)'
  } else if (days === -1) {
    text = 'Yesterday'
    color = 'rgba(239,68,68,0.5)'
  } else {
    text = `${Math.abs(days)} days ago`
    color = 'var(--color-text-muted)'
  }

  return <span style={{ color }}>{text}</span>
}
