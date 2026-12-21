import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { BUSINESS, telLink, whatsappLink } from './config.js';
import Home from './pages/Home.jsx';
import Book from './pages/Book.jsx';
import Track from './pages/Track.jsx';
import Partner from './pages/Partner.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const { pathname, hash } = useLocation();
  const [catalogue, setCatalogue] = useState({ services: null, error: '' });

  const load = useCallback((signal) => {
    setCatalogue({ services: null, error: '' });
    api('services', { signal })
      .then((services) => setCatalogue({ services, error: '' }))
      .catch((err) => err.name !== 'AbortError' && setCatalogue({ services: null, error: err.message }));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  // Links such as /#services scroll to that section; other pages start at the top.
  const ready = Boolean(catalogue.services);
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, ready]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap">
          <Link to="/" className="brand"><img src="/icon.svg" alt="" width="34" height="34" />{BUSINESS.name}</Link>
          <nav aria-label="Main">
            <Link to="/#services">Services</Link>
            <NavLink to="/track">My booking</NavLink>
            <NavLink to="/partner">Work with us</NavLink>
          </nav>
          <a className="button header-call" href={telLink(BUSINESS.phone)}>Call {BUSINESS.phone}</a>
        </div>
      </header>

      <main id="main">
        {catalogue.error && (
          <div className="wrap notice bad" role="alert">
            <span>{catalogue.error}</span>
            <button type="button" onClick={() => load()}>Try again</button>
          </div>
        )}
        <Routes>
          <Route path="/" element={<Home services={catalogue.services} />} />
          <Route path="/book/:slug" element={<Book key={pathname} services={catalogue.services} />} />
          <Route path="/track" element={<Track />} />
          <Route path="/partner" element={<Partner />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div>
            <p className="brand-line">{BUSINESS.name}</p>
            <p>Home appliance repair, cleaning and installation in {BUSINESS.city}.</p>
          </div>
          <div>
            <h2>Services</h2>
            <ul>
              {catalogue.services?.map((s) => <li key={s.slug}><Link to={`/book/${s.slug}`}>{s.name}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2>Help</h2>
            <ul>
              <li><Link to="/track">My booking</Link></li>
              <li><Link to="/#prices">Prices</Link></li>
              <li><Link to="/#callback">Request a call</Link></li>
              <li><Link to="/partner">Work with us</Link></li>
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li><a href={telLink(BUSINESS.phone)}>{BUSINESS.phone}</a></li>
              <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp {BUSINESS.whatsapp}</a></li>
              <li>{BUSINESS.hours}</li>
            </ul>
          </div>
          <p className="small footer-note">Demo project. The business name, phone numbers and prices are samples.</p>
        </div>
      </footer>

      {pathname !== '/admin' && (
        <a className="whatsapp-float" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M8.5 9.5c.3 2.6 3.4 5.7 6 6l1.3-1.6-2-1-1 .8a5 5 0 0 1-2.5-2.5l.8-1-1-2Z" fill="currentColor" />
          </svg>
          WhatsApp us
        </a>
      )}
    </>
  );
}

export function NotFound() {
  return (
    <section className="wrap page">
      <title>{`Page not found | ${BUSINESS.name}`}</title>
      <h1>This page does not exist</h1>
      <p>The link may be old or mistyped.</p>
      <Link className="button" to="/#services">See all services</Link>
    </section>
  );
}
