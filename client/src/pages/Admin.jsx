import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import Field from '../components/Field.jsx';
import { BUSINESS, formatDate, rupees, telLink } from '../config.js';

const STATUSES = ['New', 'Confirmed', 'Completed', 'Cancelled'];

export default function Admin() {
  const [signedIn, setSignedIn] = useState(true); // the first request answers 401 if this is wrong
  const [tab, setTab] = useState('bookings');
  const onSignedOut = useCallback(() => setSignedIn(false), []);

  if (!signedIn) return <Login onDone={() => setSignedIn(true)} />;

  return (
    <section className="wrap page">
      <title>{`Admin | ${BUSINESS.name}`}</title>
      <div className="admin-head">
        <h1>Admin</h1>
        <div className="actions">
          <button className="button plain" aria-pressed={tab === 'bookings'} onClick={() => setTab('bookings')}>Bookings</button>
          <button className="button plain" aria-pressed={tab === 'enquiries'} onClick={() => setTab('enquiries')}>Enquiries</button>
          <button className="link" onClick={() => api('admin/logout', { method: 'POST' }).catch(() => {}).finally(onSignedOut)}>Sign out</button>
        </div>
      </div>
      {tab === 'bookings' ? <Bookings onSignedOut={onSignedOut} /> : <Enquiries onSignedOut={onSignedOut} />}
    </section>
  );
}

function Login({ onDone }) {
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await api('admin/login', { method: 'POST', body: { password: new FormData(e.currentTarget).get('password') } });
      onDone();
    } catch (err) {
      setError(err.status === 401 ? 'That password is not correct.' : err.fields?.password ?? err.message);
    }
  }
  return (
    <section className="wrap page narrow">
      <title>{`Admin sign in | ${BUSINESS.name}`}</title>
      <h1>Admin sign in</h1>
      <form className="stack" onSubmit={submit} noValidate>
        <Field label="Password" name="password" type="password" autoComplete="current-password" error={error} />
        <button className="button">Sign in</button>
      </form>
    </section>
  );
}

function Bookings({ onSignedOut }) {
  const [filter, setFilter] = useState({ status: '', search: '', page: 1 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ page: filter.page, search: filter.search });
    if (filter.status) query.set('status', filter.status);
    // A short delay avoids a request for every letter typed in the search box.
    const timer = setTimeout(() => {
      api(`admin/bookings?${query}`, { signal: controller.signal })
        .then((d) => { setData(d); setError(''); })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          if (err.status === 401) onSignedOut();
          else setError(err.message);
        });
    }, filter.search ? 250 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [filter, onSignedOut]);

  const replace = (b) => setData((d) => ({ ...d, items: d.items.map((x) => (x.id === b.id ? b : x)) }));
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <div className="filters">
        <Field label="Search" name="search" type="search" placeholder="Reference, name, phone or pincode" value={filter.search}
          onChange={(e) => setFilter({ ...filter, search: e.target.value, page: 1 })} />
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value, page: 1 })}>
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {data && <p className="small">{data.total} {data.total === 1 ? 'booking' : 'bookings'}</p>}
      {data?.total === 0 && <p>No bookings match. New bookings from the website appear here.</p>}
      <ul className="admin-list">
        {data?.items.map((b) => <BookingRow key={b.id} booking={b} onChange={replace} onSignedOut={onSignedOut} />)}
      </ul>
      {pages > 1 && (
        <div className="actions">
          <button className="button plain" disabled={filter.page === 1} onClick={() => setFilter({ ...filter, page: filter.page - 1 })}>Previous</button>
          <span>Page {filter.page} of {pages}</span>
          <button className="button plain" disabled={filter.page >= pages} onClick={() => setFilter({ ...filter, page: filter.page + 1 })}>Next</button>
        </div>
      )}
    </>
  );
}

function BookingRow({ booking: b, onChange, onSignedOut }) {
  const [technician, setTechnician] = useState(b.technician ?? '');
  const [status, setStatus] = useState(b.status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const changed = status !== b.status || technician.trim() !== (b.technician ?? '');

  async function save() {
    setBusy(true);
    setError('');
    try {
      onChange(await api(`admin/bookings/${b.id}`, { method: 'PATCH', body: { status, technician } }));
    } catch (err) {
      if (err.status === 401) onSignedOut();
      else setError(err.fields.status ?? err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li>
      <div>
        <strong>{formatDate(b.visitDate)}, {b.slot}</strong>
        <p>{b.service}, {b.option.toLowerCase()}, {rupees(b.priceInr)}</p>
        <p className="small">{b.reference} <span className={`status ${b.status.toLowerCase()}`}>{b.status}</span></p>
      </div>
      <div>
        <strong>{b.customerName}</strong> <a href={telLink(`+91${b.phone}`)}>{b.phone}</a>
        <p>{b.address}, {b.pincode}</p>
        {b.notes && <p className="small">Note: {b.notes}</p>}
      </div>
      <div className="row-edit">
        <div className="field">
          <label htmlFor={`tech-${b.id}`}>Technician</label>
          <input id={`tech-${b.id}`} value={technician} maxLength={80} onChange={(e) => setTechnician(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`status-${b.id}`}>Status</label>
          <select id={`status-${b.id}`} value={status} disabled={!b.nextStatuses.length} onChange={(e) => setStatus(e.target.value)}>
            {[b.status, ...b.nextStatuses].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <button className="button" disabled={!changed || busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </li>
  );
}

function Enquiries({ onSignedOut }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const fail = useCallback((err) => {
    if (err.name === 'AbortError') return;
    if (err.status === 401) onSignedOut();
    else setError(err.message);
  }, [onSignedOut]);

  useEffect(() => {
    const controller = new AbortController();
    api('admin/enquiries', { signal: controller.signal }).then(setItems).catch(fail);
    return () => controller.abort();
  }, [fail]);

  async function toggle(item) {
    setError('');
    try {
      await api(`admin/enquiries/${item.id}`, { method: 'PATCH', body: { handled: !item.handled } });
      setItems((list) => list.map((x) => (x.id === item.id ? { ...x, handled: !item.handled } : x)));
    } catch (err) {
      fail(err);
    }
  }

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      {items?.length === 0 && <p>No enquiries yet. Callback requests and technician applications appear here.</p>}
      <ul className="admin-list">
        {items?.map((e) => (
          <li key={e.id}>
            <div>
              <strong>{e.type === 'Callback' ? 'Call back' : 'Technician'}</strong>
              <p className="small">{new Date(e.createdAtUtc).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })}</p>
            </div>
            <div>
              <strong>{e.name}</strong> <a href={telLink(`+91${e.phone}`)}>{e.phone}</a>
              {e.message && <p>{e.message}</p>}
            </div>
            <label className="check"><input type="checkbox" checked={e.handled} onChange={() => toggle(e)} /> Handled</label>
          </li>
        ))}
      </ul>
    </>
  );
}
