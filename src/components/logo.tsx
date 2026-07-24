export function Logo({ compact = false }: { compact?: boolean }) {
  return <span className="brand" aria-label="ServeTrace"><span className="brand-mark" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none"><path d="M7 7.5C7 4.46 9.46 2 12.5 2S18 4.46 18 7.5c0 2.05-1.12 3.84-2.78 4.79V18a4.72 4.72 0 1 1-5.44 0v-5.71A5.5 5.5 0 0 1 7 7.5Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/><path d="M12.5 7v9.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg></span>{!compact&&<span>ServeTrace</span>}</span>;
}
