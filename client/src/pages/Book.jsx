import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { NotFound } from '../App.jsx';
import { api } from '../api.js';
import Field from '../components/Field.jsx';
import { BUSINESS, formatDate, rupees, upcomingDates } from '../config.js';

const DAYS_SHOWN = 31; // today plus the 30 days the API accepts

export default function Book({ services }) {
  const { slug } = useParams();
  if (!services) return <section className="wrap page"><p>Loading…</p></section>;
  const service = services.find((s) => s.slug === slug);
  return service ? <BookingForm service={service} /> : <NotFound />;
}

function BookingForm({ service }) {
  const [dates] = useState(() => upcomingDates(DAYS_SHOWN));
  const [params] = useSearchParams();
  // A price card on the home page links here with ?option=<id> to start on that job.
  const [optionId, setOptionId] = useState(() => {
    const wanted = Number(params.get('option'));
    return service.options.some((o) => o.id === wanted) ? wanted : service.options[0].id;
  });
  const [date, setDate] = useState(dates[1]);
  const [slots, setSlots] = useState(null);
  const [slot, setSlot] = useState(null);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [booking, setBooking] = useState(null);
  const formRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    setSlots(null);
    setSlot(null);
    api(`bookings/slots?date=${date}`, { signal: controller.signal })
      .then(setSlots)
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setSlots([]);
        setFields((f) => ({ ...f, slotStartHour: err.message }));
      });
    return () => controller.abort();
  }, [date, reload]);

  // After a failed submit, move to the first problem so it is not missed on a phone.
  useEffect(() => {
    if (Object.keys(fields).length) formRef.current?.querySelector('[aria-invalid], .error')?.scrollIntoView({ block: 'center' });
  }, [fields]);

  if (booking) return <Confirmation booking={booking} />;

  const option = service.options.find((o) => o.id === optionId);

  function pickDate(next) {
    setDate(next);
    setFields(({ slotStartHour, ...rest }) => rest);
  }

  async function submit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setError('');
    if (slot === null) {
      setFields({ slotStartHour: 'Choose a time for the visit.' });
      return;
    }
    setFields({});
    setBusy(true);
    try {
      const { customerName, phone, address, pincode, notes } = form;
      setBooking(await api('bookings', {
        method: 'POST',
        body: { serviceOptionId: optionId, visitDate: date, slotStartHour: slot, customerName, phone, address, pincode, notes },
      }));
    } catch (err) {
      setError(err.message);
      setFields(err.fields);
      if (err.fields.slotStartHour) setReload((n) => n + 1); // someone else took it, so refresh the times
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="wrap page booking" ref={formRef} onSubmit={submit} noValidate>
      <title>{`${service.name} service | ${BUSINESS.name}`}</title>
      <div className="booking-head">
        <h1>{service.name}</h1>
        <p>{service.summary}</p>
      </div>

      <div className="booking-main">
        <fieldset>
          <legend>What do you need?</legend>
          <div className="options">
            {service.options.map((o) => (
              <label key={o.id} className="choice option">
                <input type="radio" name="option" checked={o.id === optionId} onChange={() => setOptionId(o.id)} />
                <span className="name">{o.name}</span>
                <span className="price">{rupees(o.priceInr)}</span>
                <span className="summary">{o.includes}. About {o.minutes} minutes.</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Which day?</legend>
          <div className="dates">
            {dates.map((d, i) => (
              <label key={d} className="choice date">
                <input type="radio" name="date" checked={d === date} onChange={() => pickDate(d)} />
                <span>{i === 0 ? 'Today' : formatDate(d, { weekday: 'short' })}</span>
                <strong>{formatDate(d, { day: 'numeric' })}</strong>
                <span>{formatDate(d, { month: 'short' })}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset aria-describedby={fields.slotStartHour ? 'slot-error' : undefined}>
          <legend>What time?</legend>
          <div className="slots">
            {slots ? slots.map((s) => (
              <label key={s.startHour} className="choice slot">
                <input type="radio" name="slot" disabled={!s.available} checked={s.startHour === slot}
                  onChange={() => { setSlot(s.startHour); setFields(({ slotStartHour, ...rest }) => rest); }} />
                <span>{s.label}</span>
                {!s.available && <small>Not available</small>}
              </label>
            )) : <p>Checking times…</p>}
          </div>
          {fields.slotStartHour && <p className="error" id="slot-error" role="alert">{fields.slotStartHour}</p>}
        </fieldset>

        <fieldset className="stack">
          <legend>Where should we come?</legend>
          <div className="pair">
            <Field label="Your name" name="customerName" autoComplete="name" maxLength={80} error={fields.customerName} />
            <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" maxLength={20} error={fields.phone} />
          </div>
          <Field label="Address" name="address" as="textarea" rows={2} autoComplete="street-address" maxLength={300} error={fields.address} />
          <Field label="Pincode" name="pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} error={fields.pincode} />
          <Field label="Brand, model or problem (optional)" name="notes" as="textarea" rows={2} maxLength={500} error={fields.notes} />
        </fieldset>
      </div>

      <aside className="summary-card">
        <h2>Your visit</h2>
        <dl>
          <div><dt>Service</dt><dd>{service.name}, {option.name.toLowerCase()}</dd></div>
          <div><dt>When</dt><dd>{formatDate(date)}{slot !== null && slots ? `, ${slots.find((s) => s.startHour === slot)?.label}` : ''}</dd></div>
          <div className="total"><dt>Price</dt><dd>{rupees(option.priceInr)}</dd></div>
        </dl>
        <p className="small">Parts, if needed, are quoted separately before they are fitted.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button" disabled={busy}>{busy ? 'Booking…' : 'Book this visit'}</button>
      </aside>
    </form>
  );
}

function Confirmation({ booking }) {
  const heading = useRef(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <section className="wrap page confirm">
      <title>{`Booked | ${BUSINESS.name}`}</title>
      <h1 ref={heading} tabIndex={-1}>Your visit is booked</h1>
      <p className="reference"><span>Booking reference</span><strong>{booking.reference}</strong></p>
      <p>{booking.service}, {booking.option.toLowerCase()} on {formatDate(booking.visitDate)}, {booking.slot}. Price {rupees(booking.priceInr)}.</p>
      <p>Note down the reference. You need it with your mobile number to check or cancel the booking.</p>
      <Link className="button" to="/track" state={{ reference: booking.reference }}>View my booking</Link>
    </section>
  );
}
