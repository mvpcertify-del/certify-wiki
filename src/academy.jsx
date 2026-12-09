import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Award, CheckCircle2, Circle, Clock, GraduationCap, Lightbulb, Lock, LogOut, Mail, RotateCcw,
} from 'lucide-react';
import { supabase, supabaseReady } from './lib/supabase.js';
import { useAuth } from './auth.jsx';
import { LINKS } from './data.js';

const CX = 'Certify.cx™';
const WIKI = 'Certify.wiki™';
const PASS_MARK = 70;

// Old Certify.cx(TM) dashboard links point at /referral/<slug>[-pdf]; send them to the matching module.
export const REFERRAL_SLUG_MAP = {
  'getting-started': 'getting-started', 'getting-started-pdf': 'getting-started',
  'adding-a-client': 'registering-leads', 'adding-a-client-pdf': 'registering-leads',
  'sending-the-invitation': 'registering-leads', 'sending-the-invitation-pdf': 'registering-leads',
  'discount-code-and-link': 'registering-leads', 'discount-code-and-link-pdf': 'registering-leads',
  'sending-a-proposal': 'email-templates', 'sending-a-proposal-pdf': 'email-templates',
  'commissions-and-payouts': 'commissions-and-compliance', 'commissions-and-payouts-pdf': 'commissions-and-compliance',
};

export function ReferralRedirect() {
  const { slug } = useParams();
  const target = REFERRAL_SLUG_MAP[slug];
  return <Navigate to={target ? `/academy/${target}` : '/academy'} replace />;
}

/* ---------------------------------------------------------------- sign in */
export function Login() {
  const { session, profile, isAcademyUser, signInPassword, sendCode, verifyCode } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const next = loc.state?.from || (isAcademyUser ? '/academy' : '/alerts');
  const [mode, setMode] = useState('code');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { document.title = `Sign in | ${WIKI}`; }, []);
  useEffect(() => { if (session && profile) nav(next, { replace: true }); }, [session, profile, nav, next]);

  const fail = (m) => { setErr(m); setBusy(false); };
  const onSendCode = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const { error } = await sendCode(email.trim().toLowerCase());
    if (error && /rate|seconds|too many/i.test(error.message)) return fail('Please wait a minute before asking for another code.');
    // No account is reported as success so we never reveal which emails are registered.
    setSent(true); setBusy(false);
  };
  const onVerify = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const { error } = await verifyCode(email.trim().toLowerCase(), code.trim());
    if (error) return fail('That code is incorrect or has expired. Request a new one and try again.');
    setBusy(false);
  };
  const onPassword = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const { error } = await signInPassword(email.trim().toLowerCase(), password);
    if (error) return fail('Incorrect email or password.');
    setBusy(false);
  };

  if (!supabaseReady) return <section className="sec"><div className="wrap narrow"><h1>Sign in</h1><p className="muted">Sign-in is not configured on this site yet.</p></div></section>;

  return (
    <section className="sec"><div className="wrap">
      <div className="authbox">
        <span className="card__icon"><GraduationCap size={22} /></span>
        <h1>Affiliate Academy</h1>
        <p className="muted">Sign in with the account you created on {CX}. There is no separate registration for {WIKI}.</p>

        {mode === 'code' ? (
          !sent ? (
            <form onSubmit={onSendCode} className="form">
              <label>Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" /></label>
              <button className="btn btn--solid" disabled={busy}><Mail size={16} /> {busy ? 'Sending' : 'Email me a code'}</button>
            </form>
          ) : (
            <form onSubmit={onVerify} className="form">
              <p className="notice">If that email has an account, a code is on its way to <b>{email}</b>.</p>
              <label>Code<input inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="6-digit code" /></label>
              <button className="btn btn--solid" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button>
              <button type="button" className="linkbtn" onClick={() => { setSent(false); setCode(''); }}>Use a different email</button>
            </form>
          )
        ) : (
          <form onSubmit={onPassword} className="form">
            <label>Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Password<input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button className="btn btn--solid" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
          </form>
        )}
        {err && <p className="formerr" role="alert">{err}</p>}
        <button type="button" className="linkbtn" onClick={() => { setMode(mode === 'code' ? 'password' : 'code'); setErr(''); setSent(false); }}>
          {mode === 'code' ? 'Use a password instead' : 'Email me a code instead'}
        </button>
        <hr />
        <p className="muted small">New affiliate? <a href={`${LINKS.home}/register/referral`}>Register on {CX}</a>, then come back here.</p>
      </div>
    </div></section>
  );
}

/* ---------------------------------------------------------------- gate */
function Gate({ children }) {
  const { loading, profileReady, session, profile, isAcademyUser, signOut } = useAuth();
  const loc = useLocation();
  if (loading || (session && !profileReady)) return <section className="sec"><div className="wrap"><p className="muted">Loading</p></div></section>;
  if (!session) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (!isAcademyUser) {
    return (
      <section className="sec"><div className="wrap narrow">
        <div className="callout"><b><Lock size={16} /> The Academy is for affiliates</b>
          <p>You are signed in, but this account is not an affiliate account. To join the affiliate programme, register on {CX}.</p>
          <div className="hero__cta"><a className="btn btn--solid" href={`${LINKS.home}/register/referral`}>Register as an affiliate</a><button className="btn" onClick={signOut}><LogOut size={16} /> Sign out</button></div></div>
      </div></section>
    );
  }
  return children;
}

/* ---------------------------------------------------------------- list */
function useModules() {
  const { session } = useAuth();
  const [state, setState] = useState({ loading: true, modules: [], progress: {}, error: '' });
  useEffect(() => {
    let alive = true;
    (async () => {
      const [m, pr] = await Promise.all([
        supabase.from('training_modules').select('slug,position,title,summary,minutes,lessons,quiz').order('position'),
        supabase.from('training_progress').select('module_slug,completed_lessons,quiz_score,completed_at').eq('user_id', session.user.id),
      ]);
      if (!alive) return;
      if (m.error) { setState({ loading: false, modules: [], progress: {}, error: 'The training could not be loaded. Please try again shortly.' }); return; }
      const progress = {};
      (pr.data || []).forEach((r) => { progress[r.module_slug] = r; });
      setState({ loading: false, modules: m.data || [], progress, error: '' });
    })();
    return () => { alive = false; };
  }, [session.user.id]);
  return state;
}

export function Academy() {
  return <Gate><AcademyInner /></Gate>;
}

function AcademyInner() {
  const { profile, signOut } = useAuth();
  const { loading, modules, progress, error } = useModules();
  useEffect(() => { document.title = `Affiliate Academy | ${WIKI}`; window.scrollTo(0, 0); }, []);
  const done = modules.filter((m) => progress[m.slug]?.completed_at).length;
  const pct = modules.length ? Math.round((done / modules.length) * 100) : 0;
  return (
    <>
      <section className="phero"><div className="wrap">
        <span className="eyebrow">Affiliate Academy</span>
        <h1>Welcome{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</h1>
        <p>Short modules that show you how to register clients, use the ready letters, book meetings and market {CX}.</p>
        {modules.length > 0 && (
          <div className="progress"><div className="progress__bar"><i style={{ width: `${pct}%` }} /></div><span>{done} of {modules.length} modules complete</span></div>
        )}
      </div></section>
      <section className="sec sec--video" id="quick-start"><div className="wrap">
        <div className="qs">
          <div className="qs__text">
            <span className="eyebrow">Start here · 90 seconds</span>
            <h2>Quick start: your dashboard and your contacts</h2>
            <p>Watch this first. It shows how to move around the dashboard and how to add the clients, certification bodies and auditors you contact.</p>
            <ul className="plain">
              <li>Find your way around the dashboard</li>
              <li>Add a client, a certification body and an auditor</li>
              <li>Keep each contact up to date with a status and notes</li>
            </ul>
          </div>
          <video className="qs__video" controls preload="metadata" playsInline poster="/videos/affiliate-quick-start-poster.jpg" aria-label="Certify.cx™ affiliate quick start video">
            <source src="/videos/affiliate-quick-start.mp4" type="video/mp4" />
            Your browser cannot play this video. <a href="/videos/affiliate-quick-start.mp4">Download it</a>.
          </video>
        </div>
      </div></section>
      <section className="sec"><div className="wrap">
        {loading && <p className="muted">Loading modules</p>}
        {error && <p className="formerr">{error}</p>}
        {!loading && !error && modules.length === 0 && <div className="callout"><b>No modules yet</b><p>The training is being published. Please check back soon.</p></div>}
        <div className="cards">
          {modules.map((m) => {
            const p = progress[m.slug];
            const n = p?.completed_lessons?.length || 0;
            const status = p?.completed_at ? 'Completed' : n > 0 ? 'In progress' : 'Not started';
            return (
              <Link key={m.slug} to={`/academy/${m.slug}`} className="card card--std">
                <div className="card__row"><span className="chip">Module {m.position}</span><span className={`status ${p?.completed_at ? 'status--soon' : 'status--plan'}`}>{status}</span></div>
                <h3>{m.title}</h3><p>{m.summary}</p>
                <span className="meta"><Clock size={14} /> {m.minutes} min · {m.lessons.length} lessons · quiz</span>
                <span className="more">{p?.completed_at ? 'Review module' : n > 0 ? 'Continue' : 'Start module'} <ArrowRight size={14} /></span>
              </Link>
            );
          })}
        </div>
        <p className="muted small acct">Signed in as {profile?.email} · <button className="linkbtn" onClick={signOut}>Sign out</button></p>
      </div></section>
    </>
  );
}

/* ---------------------------------------------------------------- module */
function Blocks({ blocks }) {
  return blocks.map((b, i) => {
    if (b.t === 'steps') return <ol key={i} className="steps-ol">{b.items.map((x, j) => <li key={j}>{x}</li>)}</ol>;
    if (b.t === 'list') return <ul key={i} className="plain">{b.items.map((x, j) => <li key={j}>{x}</li>)}</ul>;
    if (b.t === 'tip') return <div key={i} className="note note--tip"><Lightbulb size={18} /><p>{b.text}</p></div>;
    if (b.t === 'warn') return <div key={i} className="note note--warn"><AlertTriangle size={18} /><p>{b.text}</p></div>;
    return <p key={i}>{b.text}</p>;
  });
}

export function ModulePage() {
  return <Gate><ModuleInner /></Gate>;
}

function ModuleInner() {
  const { slug } = useParams();
  const { session } = useAuth();
  const uid = session.user.id;
  const [mod, setMod] = useState(null);
  const [state, setState] = useState('loading');
  const [done, setDone] = useState([]);
  const [score, setScore] = useState(null);
  const [completedAt, setCompletedAt] = useState(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saveErr, setSaveErr] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      const [m, pr] = await Promise.all([
        supabase.from('training_modules').select('*').eq('slug', slug).maybeSingle(),
        supabase.from('training_progress').select('*').eq('user_id', uid).eq('module_slug', slug).maybeSingle(),
      ]);
      if (!alive) return;
      if (m.error || !m.data) { setState('missing'); return; }
      setMod(m.data);
      const d = pr.data?.completed_lessons || [];
      setDone(d); setScore(pr.data?.quiz_score ?? null); setCompletedAt(pr.data?.completed_at || null);
      const first = m.data.lessons.findIndex((_, i) => !d.includes(i));
      setIdx(first === -1 ? 0 : first);
      setState('ready');
      document.title = `${m.data.title} | ${WIKI}`;
      window.scrollTo(0, 0);
    })();
    return () => { alive = false; };
  }, [slug, uid]);

  const total = mod?.lessons.length || 0;
  const allLessons = total > 0 && done.length >= total;
  const quizOpen = idx >= total; // the quiz is the step after the last lesson

  const save = async (nextDone, nextScore) => {
    const passed = nextDone.length >= total && nextScore !== null && nextScore >= PASS_MARK;
    const at = passed ? (completedAt || new Date().toISOString()) : null;
    const { error } = await supabase.from('training_progress').upsert(
      { user_id: uid, module_slug: slug, completed_lessons: nextDone, quiz_score: nextScore, completed_at: at, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,module_slug' },
    );
    if (error) { setSaveErr('Your progress could not be saved. Please check your connection and try again.'); return false; }
    setSaveErr(''); setCompletedAt(at); return true;
  };

  const completeLesson = async () => {
    const nextDone = done.includes(idx) ? done : [...done, idx].sort((a, b) => a - b);
    setDone(nextDone);
    await save(nextDone, score);
    setIdx(idx + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitQuiz = async () => {
    const correct = mod.quiz.filter((qq, i) => answers[i] === qq.answer).length;
    const s = mod.quiz.length ? Math.round((correct / mod.quiz.length) * 100) : 100;
    setScore(s); setSubmitted(true);
    await save(done, s);
  };

  const retake = () => { setAnswers({}); setSubmitted(false); };

  if (state === 'loading') return <section className="sec"><div className="wrap"><p className="muted">Loading</p></div></section>;
  if (state === 'missing') return <section className="sec"><div className="wrap narrow"><h1>Module not found</h1><Link className="btn btn--solid" to="/academy">Back to the Academy</Link></div></section>;

  const lesson = mod.lessons[idx];
  const passed = score !== null && score >= PASS_MARK;
  const quizReady = allLessons || done.length >= total;

  return (
    <>
      <section className="phero"><div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/academy">Academy</Link><span>/</span>Module {mod.position}</nav>
        <h1>{mod.title}</h1><p>{mod.summary}</p>
      </div></section>
      <section className="sec"><div className="wrap std">
        <article className="prose lesson">
          {!quizOpen && lesson && (
            <>
              <span className="eyebrow">Lesson {idx + 1} of {total}</span>
              <h2 className="lesson__t">{lesson.title}</h2>
              <Blocks blocks={lesson.blocks} />
              <div className="lesson__nav">
                <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}><ArrowLeft size={16} /> Previous</button>
                <button className="btn btn--solid" onClick={completeLesson}>
                  {idx + 1 < total ? 'Mark complete and continue' : 'Mark complete and go to the quiz'} <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
          {quizOpen && (
            <>
              <span className="eyebrow">Quiz</span>
              <h2 className="lesson__t">Check what you learned</h2>
              {!quizReady && <div className="note note--warn"><AlertTriangle size={18} /><p>Complete every lesson first. Use the list on the right to open one you skipped.</p></div>}
              {quizReady && mod.quiz.map((qq, i) => (
                <fieldset key={i} className="qz" disabled={submitted}>
                  <legend>{i + 1}. {qq.q}</legend>
                  {qq.options.map((o, j) => {
                    const mark = submitted ? (j === qq.answer ? 'ok' : answers[i] === j ? 'bad' : '') : '';
                    return (
                      <label key={j} className={`qz__o ${mark}`}>
                        <input type="radio" name={`q${i}`} checked={answers[i] === j} onChange={() => setAnswers({ ...answers, [i]: j })} />
                        <span>{o}</span>
                      </label>
                    );
                  })}
                  {submitted && <p className="qz__why">{qq.why}</p>}
                </fieldset>
              ))}
              {quizReady && !submitted && (
                <button className="btn btn--solid" disabled={Object.keys(answers).length < mod.quiz.length} onClick={submitQuiz}>Submit answers</button>
              )}
              {submitted && (
                <div className={`callout ${passed ? 'callout--ok' : ''}`}>
                  <b>{passed ? <><Award size={16} /> Module complete. Score {score}%</> : `Score ${score}%. You need ${PASS_MARK}% to pass.`}</b>
                  <p>{passed ? 'Your progress has been saved to your account.' : 'Review the lessons and try again.'}</p>
                  <div className="hero__cta">
                    {passed ? <Link className="btn btn--solid" to="/academy">Back to the Academy</Link> : <button className="btn btn--solid" onClick={retake}><RotateCcw size={16} /> Retake the quiz</button>}
                  </div>
                </div>
              )}
              {!submitted && completedAt && <p className="muted small">You have already completed this module (score {score}%). You can retake the quiz any time.</p>}
            </>
          )}
          {saveErr && <p className="formerr" role="alert">{saveErr}</p>}
        </article>

        <aside className="side">
          <div className="side__box">
            <h4>In this module</h4>
            {mod.lessons.map((l, i) => (
              <button key={i} className={`navlesson ${!quizOpen && i === idx ? 'is-on' : ''}`} onClick={() => setIdx(i)}>
                {done.includes(i) ? <CheckCircle2 size={16} className="ok" /> : <Circle size={16} />}<span>{l.title}</span>
              </button>
            ))}
            <button className={`navlesson ${quizOpen ? 'is-on' : ''}`} onClick={() => setIdx(total)}>
              {passed ? <CheckCircle2 size={16} className="ok" /> : <Circle size={16} />}<span>Quiz</span>
            </button>
          </div>
          <div className="side__box"><h4>Need the dashboard?</h4><a href={`${LINKS.home}/referral-dashboard`}>Open {CX} dashboard</a></div>
        </aside>
      </div></section>
    </>
  );
}

export function useAcademyLink() {
  const { session } = useAuth();
  return useMemo(() => (session ? '/academy' : '/login'), [session]);
}
