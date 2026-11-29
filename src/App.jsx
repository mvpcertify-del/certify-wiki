import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import {
  ArrowRight, Award, BookOpen, CheckCircle2, ClipboardCheck, ExternalLink, FileText, GraduationCap, HardHat,
  Leaf, Lock, Menu, Moon, Search, ShieldCheck, Sun, Wrench, X,
} from 'lucide-react';
import { STANDARDS, GLOSSARY, COURSES, NEXT, LINKS } from './data.js';
import { useAuth } from './auth.jsx';
import { Academy, ModulePage, Login, ReferralRedirect } from './academy.jsx';
import Alerts from './alerts.jsx';

const ICONS = { 'iso-9001': Award, 'iso-14001': Leaf, 'iso-45001': HardHat, 'iso-iec-27001': Lock };

function Page({ title, desc, children }) {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = title ? `${title} | Certify.wiki™` : 'Certify.wiki™ | ISO standards knowledge hub by Certify.cx™';
    if (desc) document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = `https://certify.wiki${pathname === '/' ? '' : pathname}`;
    window.scrollTo(0, 0);
  }, [title, desc, pathname]);
  return children;
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark');
  const flip = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('certifywiki-theme', next); } catch { /* storage may be blocked */ }
  };
  return (
    <button className="iconbtn" onClick={flip} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const items = [['/standards', 'Standards'], ['/learn', 'Learn'], ['/academy', 'Academy'], ['/tools', 'Tools'], ['/glossary', 'Glossary'], ['/updates', 'Updates']];
  const { session, isAcademyUser } = useAuth();
  return (
    <header className="hdr">
      <div className="wrap hdr__in">
        <Link to="/" className="brand" aria-label="Certify.wiki™ home">
          <img src="/logo-square.png" alt="" width="30" height="30" />
          <span className="brand__t"><b>Certify<i>.wiki</i><sup className="tm">™</sup></b><small>Knowledge hub of Certify.cx™</small></span>
        </Link>
        <nav className={`nav ${open ? 'is-open' : ''}`} aria-label="Main">
          {items.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          {session && <NavLink to="/alerts">Alerts</NavLink>}
          <a className="nav__ext" href={LINKS.home}>Certify.cx™ <ExternalLink size={13} /></a>
        </nav>
        <div className="hdr__act">
          <ThemeToggle />
          {session
            ? <Link className="btn btn--solid btn--sm" to={isAcademyUser ? '/academy' : '/alerts'}>{isAcademyUser ? 'My Academy' : 'Audit alerts'}</Link>
            : <Link className="btn btn--solid btn--sm" to="/login">Sign in</Link>}
          <button className="iconbtn burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr__in">
        <div className="ftr__brand">
          <Link to="/" className="brand"><img src="/logo-square.png" alt="" width="28" height="28" /><span className="brand__t"><b>Certify<i>.wiki</i><sup className="tm">™</sup></b></span></Link>
          <p>The free knowledge hub of <a href={LINKS.home}>Certify.cx™</a>. Plain-English guides, training and tools on ISO standards.</p>
        </div>
        <div><h4>Explore</h4><Link to="/standards">Standards library</Link><Link to="/learn">Learn</Link><Link to="/tools">Tools</Link><Link to="/glossary">Glossary</Link><Link to="/updates">Updates</Link></div>
        <div><h4>Standards</h4>{STANDARDS.map((s) => <Link key={s.slug} to={`/standards/${s.slug}`}>{s.code}</Link>)}</div>
        <div><h4>Certify.cx™</h4><a href={LINKS.home}>Home</a><a href={LINKS.hub}>ISO certification</a><a href={LINKS.gap}>Free gap analysis</a><a href={LINKS.login}>Client login</a></div>
      </div>
      <div className="wrap ftr__base">
        <span>© {new Date().getFullYear()} Certify.cx™. Certify.wiki™ is general reference material, not legal or certification advice. Certificates are issued by independent accredited certification bodies.</span>
      </div>
    </footer>
  );
}

function StandardCards() {
  return (
    <div className="cards">{STANDARDS.map((s) => {
      const Icon = ICONS[s.slug] || Award;
      return (
        <Link key={s.slug} to={`/standards/${s.slug}`} className="card card--std" style={{ '--a': s.accent }}>
          <span className="card__icon"><Icon size={22} /></span>
          <span className="chip">{s.code}</span>
          <h3>{s.name}</h3>
          <p>{s.summary}</p>
          <span className="more">Read the guide <ArrowRight size={14} /></span>
        </Link>
      );
    })}</div>
  );
}

function SectionHead({ eyebrow, title, text }) {
  return (
    <div className="sechead">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function Home() {
  const [q, setQ] = useState('');
  const t = q.trim().toLowerCase();
  const stds = t ? STANDARDS.filter((s) => `${s.code} ${s.name} ${s.summary}`.toLowerCase().includes(t)) : [];
  const terms = t ? GLOSSARY.filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(t)) : [];
  const topics = ['Corrective action', 'Internal audit', 'Gap analysis', 'Nonconformity (NC)'];
  return (
    <Page desc="Certify.wiki™ is the free knowledge hub of Certify.cx™: plain-English guides to ISO 9001, 14001, 45001 and 27001, a glossary, training and tools.">
      <section className="hero">
        <div className="wrap hero__grid">
          <div>
            <span className="pill"><ShieldCheck size={14} /> Free knowledge hub by Certify.cx™</span>
            <h1>Understand ISO standards <em>in plain English</em></h1>
            <p className="hero__lead">Guides, a glossary, training and tools to help you prepare for ISO certification, written by the team behind Certify.cx™.</p>
            <div className="search" role="search">
              <Search size={18} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search standards and terms, for example corrective action" aria-label="Search standards and terms" />
              {q && <button className="search__x" onClick={() => setQ('')} aria-label="Clear search"><X size={16} /></button>}
            </div>
            {t ? (
              <div className="results">
                {!stds.length && !terms.length && <p>No match. Try another word, or browse the <Link to="/standards">standards library</Link>.</p>}
                {stds.map((s) => <Link key={s.slug} to={`/standards/${s.slug}`}><b>{s.code}</b><span>{s.name}</span></Link>)}
                {terms.map(([a, b]) => <Link key={a} to="/glossary"><b>{a}</b><span>{b}</span></Link>)}
              </div>
            ) : (
              <div className="topics"><span>Popular:</span>{topics.map((x) => <button key={x} onClick={() => setQ(x.replace(/ \(.*\)/, ''))}>{x.replace(/ \(.*\)/, '')}</button>)}</div>
            )}
            <div className="hero__cta">
              <Link className="btn btn--solid" to="/learn"><GraduationCap size={17} /> Start learning</Link>
              <a className="btn btn--ghost" href={LINKS.gap}>Free gap analysis <ArrowRight size={16} /></a>
            </div>
          </div>

          <div className="hero__art" aria-hidden="true">
            <div className="art__card art__card--main">
              <div className="art__bar"><i /><i /><i /><span>certify.wiki / standards</span></div>
              <ul>
                {STANDARDS.map((s) => { const Icon = ICONS[s.slug]; return (
                  <li key={s.slug} style={{ '--a': s.accent }}><span><Icon size={16} /></span><b>{s.code}</b><small>{s.name}</small><CheckCircle2 size={16} /></li>
                ); })}
              </ul>
            </div>
            <div className="art__card art__card--float"><ClipboardCheck size={18} /><div><b>Gap analysis</b><small>See what is missing</small></div></div>
            <div className="art__card art__card--float2"><FileText size={18} /><div><b>Audit-ready records</b><small>Know what auditors expect</small></div></div>
          </div>
        </div>
      </section>

      <section className="strip"><div className="wrap strip__in">
        <div><b>{STANDARDS.length}</b><span>Standards guides</span></div>
        <div><b>{GLOSSARY.length}</b><span>Glossary terms</span></div>
        <div><b>Free</b><span>To read and use</span></div>
        <div><b>Independent</b><span>Accredited audits</span></div>
      </div></section>

      <section className="sec"><div className="wrap">
        <SectionHead eyebrow="Standards library" title="Popular standards" text="What each standard covers, who needs it and which records auditors expect." />
        <StandardCards />
      </div></section>

      <section className="sec sec--alt"><div className="wrap">
        <SectionHead eyebrow="Your path" title="From learning to certification" text="Use the hub at your own pace. Certify.cx™ is there when you are ready for the next step." />
        <div className="steps">
          <div className="step"><span className="step__n">1</span><h3>Learn the basics</h3><p>Read the standard guides and the glossary, or take a free awareness course.</p><Link to="/standards">Browse standards <ArrowRight size={14} /></Link></div>
          <div className="step"><span className="step__n">2</span><h3>Check your gaps</h3><p>Compare your current practice with the standard and see what is missing.</p><a href={LINKS.gap}>Free gap analysis <ArrowRight size={14} /></a></div>
          <div className="step"><span className="step__n">3</span><h3>Get certified</h3><p>Certify.cx™ guides you through to an audit by an independent accredited body.</p><a href={LINKS.hub}>See ISO certification <ArrowRight size={14} /></a></div>
        </div>
      </div></section>

      <section className="sec"><div className="wrap trio">
        <Link to="/learn" className="tile"><span className="tile__i"><GraduationCap size={22} /></span><b>Learn</b><span>Awareness courses and role-based training for learners, clients and affiliates.</span></Link>
        <Link to="/tools" className="tile"><span className="tile__i"><Wrench size={22} /></span><b>Tools</b><span>Free gap analysis now, certificate verification and templates next.</span></Link>
        <Link to="/glossary" className="tile"><span className="tile__i"><BookOpen size={22} /></span><b>Glossary</b><span>Audit and ISO terms explained simply.</span></Link>
      </div></section>

      <section className="band"><div className="wrap band__in">
        <div><h2>Ready to get certified?</h2><p>Certify.cx™ takes you from gap analysis to an independent audit.</p></div>
        <a className="btn btn--light" href={LINKS.home}>Go to Certify.cx™ <ArrowRight size={16} /></a>
      </div></section>
    </Page>
  );
}

function PageHero({ eyebrow, title, text }) {
  return (
    <section className="phero"><div className="wrap">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </div></section>
  );
}

function Standards() {
  return (
    <Page title="ISO standards library" desc="Plain-English guides to ISO 9001, ISO 14001, ISO 45001 and ISO/IEC 27001: what each covers, who needs it and the records auditors expect.">
      <PageHero eyebrow="Library" title="Standards library" text="Pick a standard to see what it covers, who it is for and which records auditors expect." />
      <section className="sec"><div className="wrap"><StandardCards /></div></section>
    </Page>
  );
}

function Standard() {
  const { slug } = useParams();
  const s = STANDARDS.find((x) => x.slug === slug);
  if (!s) return <Page title="Not found"><PageHero title="Page not found" text="That page does not exist." /><section className="sec"><div className="wrap"><Link className="btn btn--solid" to="/standards">Back to the standards library</Link></div></section></Page>;
  const Icon = ICONS[s.slug] || Award;
  const others = STANDARDS.filter((x) => x.slug !== s.slug);
  return (
    <Page title={`${s.code} explained: ${s.name}`} desc={`${s.code} in plain English: ${s.summary}`}>
      <section className="phero phero--std" style={{ '--a': s.accent }}><div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/standards">Standards</Link><span>/</span>{s.code}</nav>
        <div className="std__title"><span className="card__icon card__icon--lg"><Icon size={28} /></span><div><span className="chip">{s.code}</span><h1>{s.name}</h1></div></div>
        <p>{s.summary}</p>
      </div></section>
      <section className="sec"><div className="wrap std">
        <article className="prose" style={{ '--a': s.accent }}>
          <h2 id="who">Who it is for</h2><p>{s.who}</p>
          <h2 id="covers">What it covers</h2>
          <ul className="checks">{s.clauses.map((c) => <li key={c}><CheckCircle2 size={18} />{c}</li>)}</ul>
          <h2 id="records">Records auditors expect</h2>
          <ul className="checks">{s.records.map((c) => <li key={c}><FileText size={18} />{c}</li>)}</ul>
          <div className="callout"><b>Want help getting certified to {s.code}?</b><p>Certify.cx™ offers a free gap analysis and expert guidance. The audit itself is done by an independent accredited certification body.</p>
            <div className="hero__cta"><a className="btn btn--solid" href={s.cx}>{s.code} on Certify.cx™ <ArrowRight size={16} /></a><a className="btn btn--ghost" href={LINKS.gap}>Free gap analysis</a></div></div>
        </article>
        <aside className="side">
          <div className="side__box"><h4>On this page</h4><a href="#who">Who it is for</a><a href="#covers">What it covers</a><a href="#records">Records auditors expect</a></div>
          <div className="side__box"><h4>Other standards</h4>{others.map((o) => <Link key={o.slug} to={`/standards/${o.slug}`}>{o.code}: {o.name}</Link>)}</div>
        </aside>
      </div></section>
    </Page>
  );
}

function Learn() {
  const { session } = useAuth();
  return (
    <Page title="Learn" desc="Free ISO awareness courses and role-based training for learners, affiliates and clients on Certify.wiki™.">
      <PageHero eyebrow="Training" title="Learn" text="Short courses by standard, plus onboarding for clients and affiliates. One Certify.cx™ account gives access to everything." />
      <section className="sec"><div className="wrap">
        <div className="feature">
          <span className="card__icon card__icon--lg"><GraduationCap size={28} /></span>
          <div>
            <span className="chip">Affiliates · Available now</span>
            <h2>Affiliate Academy</h2>
            <p>Nine short modules on registering clients, using the ready email templates in different countries, booking meetings with Calendly and recording the results, and marketing the services. Sign in with your Certify.cx™ account.</p>
          </div>
          <Link className="btn btn--solid" to={session ? '/academy' : '/login'}>{session ? 'Open the Academy' : 'Sign in to start'} <ArrowRight size={16} /></Link>
        </div>
        <h2 className="subhead">More courses</h2>
        <div className="cards">{COURSES.map((c) => (
          <div key={c.title} className="card card--static"><div className="card__row"><span className="chip">{c.level}</span><span className={`status status--${c.status === 'Opening soon' ? 'soon' : 'plan'}`}>{c.status}</span></div><h3>{c.title}</h3><p>{c.text}</p></div>))}</div>
      </div></section>
    </Page>
  );
}

function Tools() {
  return (
    <Page title="Tools" desc="Free tools: ISO gap-analysis self-assessment, with certificate verification and templates on the way.">
      <PageHero eyebrow="Tools" title="Free tools" text="Practical tools to check where you stand. More are on the way." />
      <section className="sec"><div className="wrap">
        <div className="cards">
          <a className="card card--std" href={LINKS.gap} style={{ '--a': '#3ecf8e' }}><span className="card__icon"><ClipboardCheck size={22} /></span><span className="chip">Available</span><h3>Gap analysis</h3><p>Compare your current practice with an ISO standard and see what is missing.</p><span className="more">Start on Certify.cx™ <ArrowRight size={14} /></span></a>
          {NEXT.map(([t, d]) => <div key={t} className="card card--static"><span className="chip">Coming soon</span><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </div></section>
    </Page>
  );
}

function Glossary() {
  const [q, setQ] = useState('');
  const t = q.trim().toLowerCase();
  const list = GLOSSARY.filter(([a, b]) => !t || `${a} ${b}`.toLowerCase().includes(t));
  return (
    <Page title="Glossary of ISO and audit terms" desc="Plain-English definitions of common ISO and audit terms: nonconformity, corrective action, surveillance audit and more.">
      <PageHero eyebrow="Reference" title="Glossary" text="Common ISO and audit terms, explained simply." />
      <section className="sec"><div className="wrap narrow">
        <div className="search search--flat"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter terms" aria-label="Filter glossary terms" /></div>
        <dl className="gl">{list.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        {!list.length && <p className="muted">No term matches that search.</p>}
      </div></section>
    </Page>
  );
}

function Updates() {
  return (
    <Page title="Updates" desc="Standards and regulatory news by standard and country, from Certify.wiki™.">
      <PageHero eyebrow="News" title="Updates" text="Standards and regulatory news will be published here. Nothing is posted yet." />
      <section className="sec"><div className="wrap narrow">
        <div className="callout"><b>For the latest on certification</b><p>See the ISO pages on Certify.cx™.</p><a className="btn btn--solid" href={LINKS.hub}>ISO certification on Certify.cx™</a></div>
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
          <Route path="/login" element={<Login />} />
          <Route path="/academy" element={<Academy />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/academy/:slug" element={<ModulePage />} />
          <Route path="/referral/:slug" element={<ReferralRedirect />} />
          <Route path="*" element={<Page title="Not found"><PageHero title="Page not found" text="That page does not exist." /><section className="sec"><div className="wrap"><Link className="btn btn--solid" to="/">Back to Certify.wiki™</Link></div></section></Page>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
