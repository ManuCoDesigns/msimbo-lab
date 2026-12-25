import { Link } from '@tanstack/react-router'
import { Logo } from '../components/ui'

export function NotFound() {
  return (
    <div className="min-h-dvh grid place-items-center px-5">
      <div className="ruled rounded-[var(--radius-card)] border border-rule pl-[60px] pr-8 py-8 max-w-[460px] w-full">
        <Logo compact />
        <p className="hand text-[34px] text-margin leading-none mt-5">Page not found</p>
        <p className="mt-3 text-ink-2">This page doesn't exist, or the exercise has moved.</p>
        <Link to="/" className="btn btn-pen mt-5">
          Go to the lab
        </Link>
      </div>
    </div>
  )
}
