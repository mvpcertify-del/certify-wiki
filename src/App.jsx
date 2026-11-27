import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, ExternalLink, GraduationCap, Menu, Search, Wrench, X } from 'lucide-react';
import { STANDARDS, GLOSSARY, COURSES, NEXT, LINKS } from './data.js';

function Page({ title, desc, children }) {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = title ? `${title} | Certify.wiki` : 'Certify.wiki | ISO standards knowledge hub by Certify.cx';
    if (desc) document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = `https://certify.wiki${pathname === '/' ? '' : pathname}`;
    window.scrollTo(0, 0);
  }, [title, desc, pathname]);
  return children;
}

function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const items = [['/standards', 'Standards'], ['/learn', 'Learn'], ['/tools', 'Tools'], ['/glossary', 'Glossary'], ['/updates', 'Updates']];
  return (
    <header className="hdr">
      <div className="wrap hdr__in">
        <Link to="/" className="brand"><img src="/logo-square.png" alt="" width="28" height="28" /><b>Certify<span>.wiki</span></b><em>the knowledge hub of Certify.cx</em></Link>
        <nav className={`nav ${open ? 'is-open' : ''}`} aria-label="Main">
          {items.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          <a className="nav__ext" href={LINKS.home}>Visit Certify.cx <ExternalLink size={14} /></a>
          <a className="btn btn--solid" href={LINKS.login}>Client login</a>
        </nav>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr__in">
        <div><b>Certify.wiki</b><p>The knowledge hub of <a href={LINKS.home}>Certify.cx</a>. Free guides, training and tools on ISO standards.</p></div>
        <div><b>Explore</b><Link to="/standards">Standards library</Link><Link to="/learn">Learn</Link><Link to="/tools">Tools</Link><Link to="/glossary">Glossary</Link></div>
        <div><b>Certify.cx</b><a href={LINKS.home}>Home</a><a href={LINKS.hub}>ISO certification</a><a href={LINKS.gap}>Free gap analysis</a><a href={LINKS.login}>Login</a></div>
      </div>
      <div className="wrap ftr__base">Certify.wiki is general reference material, not legal or certification advice. Certification is issued by independent accredited certification bodies.</div>
    </footer>
  );
}

function StandardCards() {
  return (
    <div className="cards">{STANDARDS.map((s) => (
      <Link key={s.slug} to={`/standards/${s.slug}`} className="card" style={{ '--a': s.accent }}>
        <span className="chip">{s.code}</span><h3>{s.name}</h3><p>{s.summary}</p><span className="more">Read the guide <ArrowRight size={14} /></span>
      </Link>))}</div>
  );
}

function Home() {
  const [q, setQ] = useState('');
  const t = q.trim().toLowerCase();
  const stds = t ? STANDARDS.filter((s) => `${s.code} ${s.name} ${s.summary}`.toLowerCase().includes(t)) : [];
  const terms = t ? GLOSSARY.filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(t)) : [];
  return (
    <Page desc="Certify.wiki is the free knowledge hub of Certify.cx: plain-English guides to ISO 9001, 14001, 45001 and 27001, a glossary, training and tools.">
      <section className="hero"><div className="wrap">
        <h1>Understand ISO standards in plain English</h1>
        <p>Free guides, a glossary, training and tools from the team behind Certify.cx.</p>
        <label className="search"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search standards and terms, e.g. corrective action" aria-label="Search" /></label>
        {t && (
          <div className="results">
            {!stds.length && !terms.length && <p>No match. Try another word, or browse the <Link to="/standards">standards library</Link>.</p>}
            {stds.map((s) => <Link key={s.slug} to={`/standards/${s.slug}`}><b>{s.code}</b> {s.name}</Link>)}
            {terms.map(([a, b]) => <Link key={a} to="/glossary"><b>{a}</b>: {b}</Link>)}
          </div>
        )}
        <div className="hero__cta">
          <Link className="btn btn--solid" to="/learn"><GraduationCap size={16} /> Start learning</Link>
          <a className="btn" href={LINKS.login}>Client login</a>
        </div>
      </div></section>

      <section className="sec"><div className="wrap"><h2>Popular standards</h2><StandardCards /></div></section>

      <section className="sec sec--alt"><div className="wrap trio">
        <Link to="/learn" className="tile"><GraduationCap /><b>Learn</b><span>Free awareness courses and role-based training.</span></Link>
        <Link to="/tools" className="tile"><Wrench /><b>Tools</b><span>Free gap analysis and more tools on the way.</span></Link>
        <Link to="/glossary" className="tile"><BookOpen /><b>Glossary</b><span>Audit and ISO terms explained simply.</span></Link>
      </div></section>

      <section className="band"><div className="wrap band__in">
        <div><h2>Ready to get certified?</h2><p>Certify.cx guides you from gap analysis to an independent audit.</p></div>
        <a className="btn btn--light" href={LINKS.home}>Go to Certify.cx <ArrowRight size={16} /></a>
      </div></section>
    </Page>
  );
}

function Standards() {
  return (
    <Page title="ISO standards library" desc="Plain-English guides to ISO 9001, ISO 14001, ISO 45001 and ISO/IEC 27001: what each covers, who needs it and the records auditors expect.">
      <section className="sec"><div className="wrap">
        <h1>Standards library</h1><p className="lead">Pick a standard to see what it covers, who it is for and which records auditors expect.</p>
        <StandardCards />
      </div></section>
    </Page>
  );
}

function Standard() {
  const { slug } = useParams();
  const s = STANDARDS.find((x) => x.slug === slug);
  if (!s) return <Page title="Not found"><section className="sec"><div className="wrap"><h1>Page not found</h1><Link to="/standards">Back to the standards library</Link></div></section></Page>;
  return (
    <Page title={`${s.code} explained: ${s.name}`} desc={`${s.code} in plain English: ${s.summary}`}>
      <section className="sec" style={{ '--a': s.accent }}><div className="wrap narrow">
        <nav className="crumbs"><Link to="/">Home</Link> / <Link to="/standards">Standards</Link> / {s.code}</nav>
        <span className="chip">{s.code}</span>
        <h1>{s.code}: {s.name}</h1>
        <p className="lead">{s.summary}</p>
        <h2>Who it is for</h2><p>{s.who}</p>
        <h2>What it covers</h2><ul>{s.clauses.map((c) => <li key={c}>{c}</li>)}</ul>
        <h2>Records auditors expect</h2><ul>{s.records.map((c) => <li key={c}>{c}</li>)}</ul>
        <div className="callout"><b>Want help getting certified to {s.code}?</b><p>Certify.cx offers a free gap analysis and expert guidance. The audit itself is done by an independent accredited certification body.</p>
          <div className="hero__cta"><a className="btn btn--solid" href={s.cx}>{s.code} on Certify.cx <ArrowRight size={16} /></a><a className="btn" href={LINKS.gap}>Free gap analysis</a></div></div>
      </div></section>
    </Page>
  );
}

function Learn() {
  return (
    <Page title="Learn" desc="Free ISO awareness courses and role-based training for learners, affiliates and clients on Certify.wiki.">
      <section className="sec"><div className="wrap">
        <h1>Learn</h1><p className="lead">Short courses by standard, plus onboarding for clients and affiliates. One Certify account gives access to everything.</p>
        <div className="cards">{COURSES.map((c) => (
          <div key={c.title} className="card card--static"><span className="chip">{c.level}</span><h3>{c.title}</h3><p>{c.text}</p><span className="status">{c.status}</span></div>))}</div>
        <div className="callout"><b>Courses are being prepared.</b><p>Log in or register once on Certify.cx and the same account will unlock courses here when they open.</p>
          <a className="btn btn--solid" href={LINKS.login}>Log in or register</a></div>
      </div></section>
    </Page>
  );
}

function Tools() {
  return (
    <Page title="Tools" desc="Free tools: ISO gap-analysis self-assessment, with certificate verification and templates on the way.">
      <section className="sec"><div className="wrap">
        <h1>Tools</h1>
        <div className="cards">
          <a className="card" href={LINKS.gap} style={{ '--a': '#3ecf8e' }}><span className="chip">Available</span><h3>Gap analysis</h3><p>Compare your current practice with an ISO standard and see what is missing.</p><span className="more">Start on Certify.cx <ArrowRight size={14} /></span></a>
          {NEXT.map(([t, d]) => <div key={t} className="card card--static"><span className="chip">Coming soon</span><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </div></section>
    </Page>
  );
}

function Glossary() {
  return (
    <Page title="Glossary of ISO and audit terms" desc="Plain-English definitions of common ISO and audit terms: nonconformity, corrective action, surveillance audit and more.">
      <section className="sec"><div className="wrap narrow">
        <h1>Glossary</h1>
        <dl className="gl">{GLOSSARY.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </div></section>
    </Page>
  );
}

function Updates() {
  return (
    <Page title="Updates" desc="Standards and regulatory news by standard and country, from Certify.wiki.">
      <section className="sec"><div className="wrap narrow">
        <h1>Updates</h1><p className="lead">Standards and regulatory news will be published here. Nothing is posted yet.</p>
        <div className="callout"><b>For the latest on certification</b><p>See the ISO pages on Certify.cx.</p><a className="btn btn--solid" href={LINKS.hub}>ISO certification on Certify.cx</a></div>
      </div></section>
    </Page>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/standards" element={<Standards />} />
          <Route path="/standards/:slug" element={<Standard />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/updates" element={<Updates />} />
          <Route path="*" element={<Page title="Not found"><section className="sec"><div className="wrap"><h1>Page not found</h1><Link to="/">Back to Certify.wiki</Link></div></section></Page>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
