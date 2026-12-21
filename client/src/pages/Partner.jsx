import EnquiryForm from '../components/EnquiryForm.jsx';
import { BUSINESS } from '../config.js';

export default function Partner() {
  return (
    <section className="wrap page split">
      <title>{`Work with us | ${BUSINESS.name}`}</title>
      <div>
        <h1>Repair appliances? Work with us</h1>
        <p>We are looking for technicians and small service shops in {BUSINESS.city} who can take home visits.</p>
        <p>Tell us which appliances you repair, how long you have done it and the areas you can reach. We will call you to talk it through.</p>
      </div>
      <EnquiryForm type="Partner" messageLabel="Appliances, experience and areas" submitLabel="Send my details"
        doneText="Thanks. We have your details and will call you." />
    </section>
  );
}
