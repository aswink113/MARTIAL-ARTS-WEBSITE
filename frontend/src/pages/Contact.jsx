import { useState } from 'react';
import { PageIntro, Field, FormMessage, sendForm } from '../shared';

export default function Contact({ data }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await sendForm('/api/enquiries/', form);
      setMessage('Your message has reached our team. We’ll reply shortly.');
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageIntro kicker="COME SAY HELLO" title="Let’s talk training." text="Questions about classes, schedules or getting started? We’re happy to help." />
      <section className="gt-section">
        <div className="wrap contact-layout">
          <div className="contact-details">
            <p><b>Call the dojo</b><a href={`tel:${data.settings?.phone}`}>{data.settings?.phone}</a></p>
            <p><b>Email</b><a href={`mailto:${data.settings?.email}`}>{data.settings?.email}</a></p>
            <p><b>Visit us</b><span>{data.settings?.address}</span></p>
            <p><b>Hours</b><span>{data.settings?.opening_hours}</span></p>
            {data.settings?.map_url && (
              <a className="text-link" href={data.settings.map_url} target="_blank" rel="noreferrer">
                Get directions <span>&rarr;</span>
              </a>
            )}
          </div>
          <form className="form-card" onSubmit={submit}>
            <div className="form-grid">
              <Field label="Your name"><input name="name" value={form.name} onChange={change} required /></Field>
              <Field label="Phone"><input name="phone" type="tel" value={form.phone} onChange={change} required /></Field>
              <Field label="Email (optional)"><input name="email" type="email" value={form.email} onChange={change} /></Field>
              <Field label="Subject"><input name="subject" value={form.subject} onChange={change} required /></Field>
              <Field label="Message" wide><textarea name="message" rows="5" value={form.message} onChange={change} required /></Field>
            </div>
            <FormMessage message={message} error={error} />
            <button className="btn-dojo-primary" disabled={busy}>
              <span>{busy ? 'Sending…' : 'Send message'}</span>
              <span className="btn-arrow">&rarr;</span>
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

