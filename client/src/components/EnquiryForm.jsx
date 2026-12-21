import { useState } from 'react';
import { api } from '../api.js';
import Field from './Field.jsx';

/** Used for both callback requests and technicians who want to work with us. */
export default function EnquiryForm({ type, messageLabel, submitLabel, doneText }) {
  const [state, setState] = useState({ busy: false, done: false, error: '', fields: {} });

  async function submit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setState({ busy: true, done: false, error: '', fields: {} });
    try {
      await api('enquiries', { method: 'POST', body: { type, ...form } });
      setState({ busy: false, done: true, error: '', fields: {} });
    } catch (err) {
      setState({ busy: false, done: false, error: err.message, fields: err.fields });
    }
  }

  if (state.done) return <p className="notice good" role="status">{doneText}</p>;

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <Field label="Your name" name="name" autoComplete="name" maxLength={80} error={state.fields.name} />
      <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" maxLength={20} error={state.fields.phone} />
      <Field label={messageLabel} name="message" as="textarea" rows={3} maxLength={500} error={state.fields.message} />
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button className="button" disabled={state.busy}>{state.busy ? 'Sending…' : submitLabel}</button>
    </form>
  );
}
