import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api.js';
import Field from '../components/Field.jsx';
import { BUSINESS, formatDate, rupees } from '../config.js';

const STATUS_TEXT = {
  New: 'Received. We will confirm it and assign a technician.',
  Confirmed: 'Confirmed.',
  Completed: 'Completed.',
  Cancelled: 'Cancelled.',
};

export default function Track() {
  const { state } = useLocation();
  const [lookup, setLookup] = useState({ reference: state?.reference ?? '', phone: '' });
  const [found, setFound] = useState(null); // { booking, lookup } so cancel always uses the details that were checked
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState({ message: '', fields: {} });

  const change = (e) => setLookup({ ...lookup, [e.target.name]: e.target.value });

  async function send(action, details) {
    setBusy(true);
    setProblem({ message: '', fields: {} });
    try {
      setFound({ booking: await api(`bookings/${action}`, { method: 'POST', body: details }), lookup: details });
      setConfirming(false);
    } catch (err) {
      if (action === 'track') setFound(null);
      setProblem({
        message: err.status === 404 ? 'No booking matches that reference and mobile number. Check both and try again.' : err.message,
        fields: err.fields,
      });
    } finally {
      setBusy(false);
    }
  }

  const booking = found?.booking;

  return (
    <section className="wrap page split">
      <title>{`My booking | ${BUSINESS.name}`}</title>
      <div>
        <h1>My booking</h1>
        <p>Enter your reference and the mobile number you booked with.</p>
        <form className="stack" noValidate onSubmit={(e) => { e.preventDefault(); send('track', lookup); }}>
          <Field label="Booking reference" name="reference" placeholder="SV-XXXXXXXX" maxLength={20} autoCapitalize="characters"
            value={lookup.reference} onChange={change} error={problem.fields.reference} />
          <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" maxLength={20}
            value={lookup.phone} onChange={change} error={problem.fields.phone} />
          {problem.message && <p className="error" role="alert">{problem.message}</p>}
          <button className="button" disabled={busy}>{busy ? 'Checking…' : 'Find my booking'}</button>
        </form>
      </div>

      {booking && (
        <div className="summary-card" role="status">
          <h2>{booking.reference}</h2>
          <p><strong>{STATUS_TEXT[booking.status]}</strong></p>
          <dl>
            <div><dt>Service</dt><dd>{booking.service}, {booking.option.toLowerCase()}</dd></div>
            <div><dt>When</dt><dd>{formatDate(booking.visitDate)}, {booking.slot}</dd></div>
            {booking.technician && <div><dt>Technician</dt><dd>{booking.technician}</dd></div>}
            <div className="total"><dt>Price</dt><dd>{rupees(booking.priceInr)}</dd></div>
          </dl>
          {booking.canCancel && (confirming ? (
            <div className="actions">
              <button type="button" className="button danger" disabled={busy} onClick={() => send('cancel', found.lookup)}>Yes, cancel it</button>
              <button type="button" className="button plain" disabled={busy} onClick={() => setConfirming(false)}>Keep booking</button>
            </div>
          ) : <button type="button" className="button plain" onClick={() => setConfirming(true)}>Cancel booking</button>)}
        </div>
      )}
    </section>
  );
}
