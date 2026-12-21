import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { useStore } from '../store/StoreContext.jsx'

export function SafeImage({ src, alt = '', className = '', eager = false, ...rest }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [src])

  if (!src || failed) {
    return (
      <span className={`img-fallback ${className}`.trim()} role="img" aria-label={alt || 'Photo unavailable'}>
        <Icon name="box" size={22} />
      </span>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      {...rest}
    />
  )
}

{/*  button  */}
export function Button({ variant = 'primary', size = 'md', className = '', children, ...rest }) {
  return (
    <button className={`btn btn-${variant} btn-${size} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function ButtonLink({ to, variant = 'primary', size = 'md', className = '', children, ...rest }) {
  return (
    <Link to={to} className={`btn btn-${variant} btn-${size} ${className}`} {...rest}>
      {children}
    </Link>
  )
}

{/*  price  */}
export function Price({ value, className = '' }) {
  const { money } = useStore()
  return <span className={`price ${className}`}>{money(value)}</span>
}

{/*  rating  */}
export function Rating({ value }) {
  if (typeof value !== 'number') return null
  return (
    <span className="rating" title={`${value} out of 5`}>
      <Icon name="star" size={14} />
      {value.toFixed(1)}
    </span>
  )
}

{/*  heart  */}
export function Heart({ active, onClick, label = 'Save' }) {
  return (
    <button
      type="button"
      className={`heart${active ? ' is-active' : ''}`}
      onClick={(event) => {
        event.stopPropagation()
        event.preventDefault()
        onClick()
      }}
      aria-label={label}
      aria-pressed={active}
    >
      <Icon name="heart" size={18} />
    </button>
  )
}

{/*  quantity  */}
export function Qty({ value, onChange, max = 99, small = false }) {
  const atMax = value >= max

  return (
    <div className="qty-wrap">
      <div className={`qty${small ? ' qty-sm' : ''}`}>
        <button type="button" onClick={() => onChange(value - 1)} aria-label="One less">
          <Icon name="minus" size={14} />
        </button>
        <span aria-live="polite">{value}</span>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          disabled={atMax}
          aria-label={atMax ? 'The box is full' : 'One more'}
        >
          <Icon name="plus" size={14} />
        </button>
      </div>
      {atMax && <span className="qty-note">Box full</span>}
    </div>
  )
}

{/*  steps  */}
export function Steps({ current, steps }) {
  return (
    <ol className="steps">
      {steps.map((step, index) => (
        <li
          key={step}
          className={`step${index === current ? ' is-current' : ''}${index < current ? ' is-done' : ''}`}
        >
          <span className="step-dot">{index < current ? <Icon name="check" size={12} /> : index + 1}</span>
          <span className="step-label">{step}</span>
        </li>
      ))}
    </ol>
  )
}

{/*  headings  */}
export function PageHeader({ eyebrow, title, sub, actions }) {
  return (
    <header className="page-header">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  )
}

export function SectionHead({ eyebrow, title, sub, actions }) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {actions && <div className="section-head-actions">{actions}</div>}
    </div>
  )
}

{/*  modal  */}
export function Modal({ open, title, children, onClose, actions }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <Icon name="close" size={18} />
        </button>
        {title && <h3 className="modal-title">{title}</h3>}
        <div className="modal-body">{children}</div>
        {actions && <div className="modal-actions">{actions}</div>}
      </div>
    </div>
  )
}

{/*  toast  */}
export function Toast() {
  const { toast } = useStore()
  if (!toast) return null
  return (
    <div className={`toast toast-${toast.tone || 'success'}`} key={toast.id} role="status">
      <Icon name={toast.tone === 'error' ? 'alert' : 'check'} size={16} />
      <span>{toast.text}</span>
    </div>
  )
}

{/*  skeletons  */}
export function Skeleton({ className = '' }) {
  return <span className={`skeleton ${className}`} aria-hidden="true" />
}

export function CardSkeletonGrid({ count = 8, kind = 'products' }) {
  return (
    <div className={`row g-3 skeleton-${kind}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div className="col" key={index}>
          <div className="card skeleton-card">
            <Skeleton className="skeleton-media" />
            <div className="card-body">
              <Skeleton className="skeleton-line w-75" />
              <Skeleton className="skeleton-line w-40" />
              <Skeleton className="skeleton-line w-25" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function LineSkeleton({ lines = 3 }) {
  return (
    <div className="line-skeleton">
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} className="skeleton-line" />
      ))}
    </div>
  )
}

{/*  empty and error  */}
export function EmptyState({ icon = 'sparkle', title, text, action, onAction, children }) {
  return (
    <div className="empty">
      <span className="empty-mark">
        <Icon name={icon} size={26} />
      </span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children}
      {action && onAction && <Button onClick={onAction}>{action}</Button>}
    </div>
  )
}

export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <div className="empty empty-error" role="alert">
      <span className="empty-mark">
        <Icon name="alert" size={26} />
      </span>
      <h3>{title}</h3>
      <p>{error?.message || 'Please try again in a moment.'}</p>
      {onRetry && (
        <Button onClick={onRetry}>
          <Icon name="refresh" size={16} /> Try again
        </Button>
      )}
    </div>
  )
}
