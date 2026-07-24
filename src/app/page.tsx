import Link from "next/link";
import { Logo } from "@/components/logo";

export default function Home() {
  const marquee = "Temperature proof · Service hard blocks · Labor-safe schedules · Inventory velocity · Solana devnet evidence · ";
  return (
    <main>
      <section className="hero">
        <nav className="landing-nav shell" aria-label="Main navigation">
          <Logo />
          <div className="landing-links" style={{ display:"flex", gap:26, fontSize:14, color:"var(--muted)" }}><a href="#system">System</a><a href="#proof">Evidence</a><a href="#operators">Operators</a></div>
          <Link href="/app" className="button">Open live demo <span aria-hidden="true">→</span></Link>
        </nav>
        <div className="shell hero-grid">
          <div className="hero-copy">
            <div className="eyebrow" style={{ color:"var(--signal)", marginBottom:24 }}>Restaurant compliance, under control</div>
            <h1 className="display balance" style={{ margin:0 }}>Know before the inspector does.</h1>
            <p>ServeTrace turns every critical reading, corrective action, schedule decision, and stock movement into operational proof your team can act on.</p>
            <div className="hero-actions"><Link href="/app" className="button danger">Run the safety workflow</Link><Link href="/kitchen" className="button secondary">Open kitchen board</Link></div>
            <div className="hero-proof"><div className="proof-stat"><strong>&lt; 1 sec</strong><span>block-to-board target</span></div><div className="proof-stat"><strong>0 toggles</strong><span>manual unblock paths</span></div><div className="proof-stat"><strong>1 chain</strong><span>tamper-evident audit trail</span></div></div>
          </div>
          <div className="demo-window" aria-label="ServeTrace product preview">
            <div className="demo-screen"><div className="demo-bar"><span className="demo-dot"/><span className="demo-dot"/><span className="demo-dot"/></div><div className="demo-content">
              <div className="eyebrow">Friday service · Harbor House</div><h2 style={{ fontSize:34, letterSpacing:"-.05em", margin:"12px 0 4px" }}>Line control</h2><p style={{ color:"var(--muted)", margin:0 }}>One failed reading becomes a clear operational decision.</p>
              <div className="demo-alert"><div className="eyebrow">Service blocked</div><strong style={{ display:"block", fontSize:23, marginTop:8 }}>Main walk-in · 46°F</strong><span style={{ display:"block", opacity:.78, marginTop:6 }}>2 dependent menu items removed from service.</span></div>
              <div className="demo-row"><div><strong>Hot holding well</strong><div style={{ color:"var(--muted)", fontSize:13, marginTop:4 }}>149°F · logged 12 min ago</div></div><span className="status safe">Available</span></div>
              <div className="demo-row"><div><strong>Prep freezer</strong><div style={{ color:"var(--muted)", fontSize:13, marginTop:4 }}>Reading due in 9 min</div></div><span className="status due">Due soon</span></div>
              <div style={{ marginTop:22, padding:16, borderRadius:14, background:"#e7f2ed", color:"var(--safe)" }}><span className="eyebrow">Evidence chain</span><div style={{ fontFamily:"var(--font-geist-mono)", marginTop:7, fontSize:12 }}>8f2c91d0…4e19 · ready for devnet</div></div>
            </div></div>
          </div>
        </div>
      </section>
      <div className="marquee"><div className="marquee-track"><span>{marquee.repeat(4)}</span><span>{marquee.repeat(4)}</span></div></div>
      <section className="section shell" id="system">
        <div className="section-head"><div className="eyebrow">A hard-control operating layer</div><h2 className="balance">A dashboard should not merely report risk. It should stop it.</h2></div>
        <div className="bento">
          <article className="feature-card panel signal"><span className="card-number">01 · SAFETY</span><h3>Unsafe food leaves service automatically.</h3><p>Out-of-range equipment readings block every dependent menu item in the same server transaction. Recovery requires a compliant recheck and a corrective action note.</p></article>
          <article className="feature-card panel"><span className="card-number">02 · SCHEDULING</span><h3>AI drafts. Rules decide.</h3><p>Availability grounds the draft; an independent publish gate rejects minor-hour, break, and availability violations even when someone bypasses the interface.</p></article>
          <article className="feature-card panel wide dark" id="proof"><span className="card-number">03 · EVIDENCE</span><h3>Every operational claim carries its history.</h3><p>Append-only events link through SHA-256 hashes. High-value audit checkpoints can be anchored as Solana devnet memos without putting staff or customer data on-chain.</p></article>
          <article className="feature-card panel"><span className="card-number">04 · INVENTORY</span><h3>Reorder from usage, not hunches.</h3><p>Each stock movement updates velocity, days remaining, and threshold alerts while preserving who changed what and when.</p></article>
          <article className="feature-card panel"><span className="card-number">05 · KITCHEN</span><h3>Designed for heat, glare, and gloves.</h3><p>Large targets, explicit labels, and a dedicated status board make the most important decision readable from across the line.</p></article>
        </div>
      </section>
      <section className="shell" id="operators"><div className="final-cta"><div><div className="eyebrow" style={{ color:"#ff917a" }}>Built for independent operators</div><h2>Replace paper confidence with verifiable control.</h2></div><Link href="/app" className="button danger">Enter ServeTrace <span>→</span></Link></div></section>
      <footer className="footer shell"><Logo/><span>Food-safety controls · Scheduling guardrails · Evidence integrity</span><span>ServeTrace MVP · 2026</span></footer>
    </main>
  );
}
