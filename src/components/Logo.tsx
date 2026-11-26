export function Logo() {
  return (
    <div className="logo">
      <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <g stroke="var(--gold)" strokeWidth="1.6" strokeLinecap="round">
          <path d="M16 6L7 14M16 6l9 8M7 14l5 12M25 14l-5 12M12 26h8M7 14h18" />
        </g>
        <g fill="var(--surface)" stroke="var(--gold)" strokeWidth="1.8">
          <circle cx="16" cy="6" r="3" />
          <circle cx="7" cy="14" r="3" />
          <circle cx="25" cy="14" r="3" />
          <circle cx="12" cy="26" r="3" />
          <circle cx="20" cy="26" r="3" />
        </g>
      </svg>
      <span className="logo__text">STORM</span>
    </div>
  )
}
