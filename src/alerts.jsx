import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowRight, Bell, CalendarClock, ClipboardCheck } from 'lucide-react';
import { supabase } from './lib/supabase.js';
import { useAuth } from './auth.jsx';
import { LINKS } from './data.js';

const CX = 'Certify.cx™';
const WIKI = 'Certify.wiki™';

// Internal audit alerts for a signed-in client, on Certify.wiki(TM). They are the same in-app notifications the daily
// engine on Certify.cx(TM) writes (event ids starting "audit_"); the same reminders also go out by email and WhatsApp.
// Row-level security means each person only ever reads their own.
function when(iso) {
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function Alerts() {
  const { loading, session } = useAuth();
  const loc = useLocation();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { document.title = `Audit alerts | ${WIKI}`; window.scrollTo(0, 0); }, []);
  useEffect(() => {
    if (!session) return undefined;
    let alive = true;
    supabase.from('notifications').select('id,title,message,link,created_at')
      .like('event_id', 'audit_%').order('created_at', { ascending: false }).limit(50)
      .then(({ data, error: e }) => {
        if (!alive) return;
        if (e) setError('Your alerts could not be loaded. Please try again shortly.'); else setItems(data || []);
      });
    return () => { alive = false; };
  }, [session]);

  if (loading) return <section className="sec"><div className="wrap"><p className="muted">Loading</p></div></section>;
  if (!session) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;

  return (
    <>
      <section className="phero"><div className="wrap">
        <span className="eyebrow">Internal audits</span>
        <h1>Audit alerts</h1>
        <p>Reminders about your ISO 9001:2026 internal audits and corrective actions. The same alerts reach you on {CX}, by email and on WhatsApp.</p>
      </div></section>
      <section className="sec"><div className="wrap narrow">
        <div className="hero__cta" style={{ marginTop: 0, marginBottom: 24 }}>
          <a className="btn btn--solid" href={`${LINKS.home}/client/internal-audits`}><ClipboardCheck size={16} /> Plan or update audits on {CX}</a>
          <Link className="btn btn--ghost" to="/standards/iso-9001">ISO 9001 guide <ArrowRight size={16} /></Link>
        </div>
        {error && <p className="formerr">{error}</p>}
        {items === null && !error && <p className="muted">Loading alerts</p>}
        {items && items.length === 0 && (
          <div className="callout"><b><Bell size={16} /> No alerts yet</b>
            <p>When an internal audit or a corrective action is coming up or late, the reminder appears here.</p></div>
        )}
        {items && items.length > 0 && (
          <ul className="alertlist">
            {items.map((n) => (
              <li key={n.id}>
                <span className="alertlist__i"><CalendarClock size={18} /></span>
                <div>
                  <b>{n.title}</b>
                  <p>{n.message}</p>
                  <small>{when(n.created_at)}{n.link ? <> · <a href={`${LINKS.home}${n.link}`}>Open on {CX}</a></> : null}</small>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div></section>
    </>
  );
}
