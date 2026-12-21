import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApplianceIcon from '../components/ApplianceIcon.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import Field from '../components/Field.jsx';
import { BUSINESS, rupees, telLink, whatsappLink } from '../config.js';

const BADGES = [
  ['Prices shown upfront', 'See the price before you book'],
  ['Two-hour time slots', 'Pick the day and window that suit you'],
  ['Quote before any repair', 'Nothing extra is done without your OK'],
  [`All of ${BUSINESS.city}`, 'Home visits to any 600 pincode'],
];

// Each option of each appliance lands in the first group whose test matches its name.
const GROUPS = [
  { id: 'repair', title: 'Repairs', text: 'The technician finds the fault and quotes before any repair.', test: /fault|refill/i },
  { id: 'installation', title: 'Installation', text: 'Fitting, mounting and connecting new appliances.', test: /install|mount/i },
  { id: 'cleaning', title: 'Cleaning and servicing', text: 'Regular care that keeps appliances working well.', test: /./ },
];

const REASONS = [
  ['Book in a minute', 'Choose the appliance, the work and a two-hour slot online. You get a booking reference straight away.'],
  ['The price you see is the price you pay', 'Every job shows its price before you book. Parts, if needed, are quoted before they are fitted.'],
  ['Technicians who arrive on time', 'Each slot takes a limited number of visits, so we never overbook a technician.'],
  ['Know who is coming', 'The name of your technician appears in My booking once the visit is confirmed.'],
  ['Track or cancel online', 'Open My booking with your reference and mobile number. No phone call needed.'],
  ['Your details stay private', 'A booking only opens with both its reference and your mobile number.'],
];

const FAQ = [
  ['What if I do not know what is wrong?', 'Book a fault check. The technician finds the cause and gives you a quote. You decide whether to go ahead with the repair.'],
  ['Are spare parts included in the price?', 'No. The price covers the work listed for that visit. Parts are quoted separately before they are fitted.'],
  ['Can I cancel?', 'Yes, until the visit is completed. Open My booking with your reference and mobile number, then choose Cancel booking.'],
  ['Which areas do you cover?', `Any address with a ${BUSINESS.city} pincode starting with 600.`],
];

const fromPrice = (service) => Math.min(...service.options.map((o) => o.priceInr));

function groupJobs(services) {
  const groups = GROUPS.map((g) => ({ ...g, jobs: [] }));
  for (const service of services)
    for (const option of service.options)
      groups.find((g) => g.test.test(option.name)).jobs.push({ service, option });
  return groups.filter((g) => g.jobs.length);
}

export default function Home({ services }) {
  return (
    <>
      <title>{`${BUSINESS.name} | Appliance repair and service in ${BUSINESS.city}`}</title>

      <section className="hero">
        <div className="wrap hero-inner">
          <p className="eyebrow">Home appliance service in {BUSINESS.city}</p>
          <h1>What needs fixing at home?</h1>
          <p className="hero-lead">Pick the appliance, choose a two-hour slot and see the price before you book.</p>
          <QuickBook services={services} />
          <p className="hero-contact">
            Prefer to talk? <a href={telLink(BUSINESS.phone)}>Call {BUSINESS.phone}</a> or{' '}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.
          </p>
        </div>
      </section>

      <section className="badges" aria-label="Why book with us">
        <ul className="wrap">
          {BADGES.map(([title, text]) => <li key={title}><strong>{title}</strong>{text}</li>)}
        </ul>
      </section>

      <section id="services" className="wrap section">
        <h2>Choose your appliance</h2>
        {services ? (
          <ul className="appliance-grid">
            {services.map((s) => (
              <li key={s.slug}>
                <Link className="appliance-card" to={`/book/${s.slug}`}>
                  <ApplianceIcon slug={s.slug} />
                  <span className="name">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p>Loading services…</p>}
      </section>

      {services && (
        <section id="prices" className="prices">
          <div className="wrap section">
            <h2>Popular jobs and prices</h2>
            {groupJobs(services).map((group) => (
              <div key={group.id} className="job-group">
                <h3>{group.title}</h3>
                <p className="small">{group.text}</p>
                <ul className="card-grid jobs">
                  {group.jobs.map(({ service, option }) => (
                    <li key={option.id}>
                      <Link className="card job" to={`/book/${service.slug}?option=${option.id}`}>
                        <ApplianceIcon slug={service.slug} job={option.name} />
                        <span className="name">{service.name}</span>
                        <span className="summary">{option.name}</span>
                        <span className="price">{rupees(option.priceInr)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="wrap section">
        <h2>Why customers book with {BUSINESS.name}</h2>
        <ul className="reasons">
          {REASONS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ul>
      </section>

      <section className="steps">
        <div className="wrap section">
          <h2>How a visit works</h2>
          <ol>
            <li><h3>Book a slot</h3><p>Choose the work, the date and a two-hour window. You get a booking reference straight away.</p></li>
            <li><h3>We confirm</h3><p>We assign a technician. Their name appears in My booking.</p></li>
            <li><h3>Agree the quote first</h3><p>If the appliance needs parts or extra work, you get the price before anything is done.</p></li>
          </ol>
        </div>
      </section>

      <section className="wrap section split">
        <div>
          <h2>Common questions</h2>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
        <div id="callback">
          <h2>Rather talk to someone?</h2>
          <p>Leave your number and we will call you back between {BUSINESS.hours}.</p>
          <EnquiryForm type="Callback" messageLabel="What is the problem? (optional)" submitLabel="Request a call"
            doneText="Thanks. We have your number and will call you back." />
        </div>
      </section>
    </>
  );
}

/** The booking box in the hero: choose an appliance, then continue on its booking page. */
function QuickBook({ services }) {
  const navigate = useNavigate();
  const [slug, setSlug] = useState('');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    if (slug) navigate(`/book/${slug}`);
    else setError('Choose an appliance first.');
  }

  return (
    <form className="quick-book" onSubmit={submit} noValidate>
      <Field label="Which appliance needs service?" name="service" as="select" value={slug} error={error} disabled={!services}
        onChange={(e) => { setSlug(e.target.value); setError(''); }}>
        <option value="">{services ? 'Choose an appliance' : 'Loading…'}</option>
        {services?.map((s) => <option key={s.slug} value={s.slug}>{s.name}, from {rupees(fromPrice(s))}</option>)}
      </Field>
      <button className="button">Book now</button>
    </form>
  );
}
