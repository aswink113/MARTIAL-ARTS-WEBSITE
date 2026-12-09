import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PageIntro, Field, FormMessage, resolveBranches, sendForm } from '../shared';

const SELF_DEFENSE_TOPICS = [
  'Basic Self-Defense',
  'Personal Safety & Awareness',
  'Escape from Grabs & Holds',
  'Defensive Blocking',
  'Practical Defense Techniques',
  'Situational Self-Defense',
  'Confidence Building',
  'Fitness & Reflex Training',
  "Women's Self-Defense",
  'Kids Safety & Protection',
  'Senior Citizen Defense',
];

const ADMISSION_PROCESS = ['Enquiry', 'Registration', 'Batch Allocation', 'Training'];

function ageToDateOfBirth(ageValue) {
  const age = Number(ageValue);
  if (!Number.isFinite(age) || age < 5 || age > 60) return '';
  const today = new Date();
  const year = today.getFullYear() - age;
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function Admission({ data }) {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const defaultCourse = params.get('course') || '';
  const branches = resolveBranches(data);
  const whatsapp = data.settings?.whatsapp || '';
  const [form, setForm] = useState({
    student_name: '',
    age: '',
    guardian_name: '',
    phone: '',
    course: defaultCourse,
    preferred_branch: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ageNum = Number(form.age);
  const needsGuardian = Number.isFinite(ageNum) && ageNum > 0 && ageNum < 18;

  const change = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'age' && Number(value) >= 18 ? { guardian_name: '' } : {}),
    }));
  };

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const date_of_birth = ageToDateOfBirth(form.age);
      if (!date_of_birth) {
        throw new Error('Age must be between 5 and 60 years.');
      }
      const payload = {
        student_name: form.student_name.trim(),
        date_of_birth,
        guardian_name: needsGuardian ? form.guardian_name.trim() : '',
        phone: form.phone.trim(),
        email: '',
        course: form.course,
        preferred_time: '',
        preferred_branch: form.preferred_branch,
        experience: 'None / Complete Beginner',
        current_belt: '',
        message: `Online enquiry — Age: ${form.age}. Preferred branch: ${form.preferred_branch || 'Not specified'}.`,
        consent_given: true,
      };
      const result = await sendForm('/api/applications/', payload);
      setMessage(`Thanks. Your enquiry reference is ${result.reference}. Our team will contact you on WhatsApp.`);
      setForm({
        student_name: '',
        age: '',
        guardian_name: '',
        phone: '',
        course: defaultCourse,
        preferred_branch: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageIntro
        kicker="ADMISSION DETAILS & ONLINE ENQUIRY"
        title="Join the dojo."
        text="Eligibility, documents, and a short online enquiry — fee details are shared privately on WhatsApp."
      />

      <section className="gt-section gt-section-light gt-admission-section">
        <div className="wrap">
          <div className="gt-admission-grid">
            <div className="gt-admission-details">
              <article className="gt-admission-panel">
                <p className="eyebrow">SELF-DEFENSE FOCUS</p>
                <h2>What we train.</h2>
                <ol className="gt-admission-topics">
                  {SELF_DEFENSE_TOPICS.map((topic, index) => (
                    <li key={topic}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      {topic}
                    </li>
                  ))}
                </ol>
              </article>

              <div className="gt-admission-facts">
                <article className="gt-admission-fact">
                  <h3>Eligibility &amp; Trial</h3>
                  <p><strong>Age 5–60 years</strong></p>
                  <p>Trial class available for prospective students.</p>
                </article>
                <article className="gt-admission-fact">
                  <h3>Fee Structure</h3>
                  <p>Fee amounts are not displayed publicly on the website.</p>
                  <p>Details are shared directly with students/parents via WhatsApp after enquiry.</p>
                </article>
                <article className="gt-admission-fact">
                  <h3>Required at Admission</h3>
                  <ul>
                    <li>Aadhaar Card copy</li>
                    <li>2 passport-size photographs</li>
                  </ul>
                </article>
                <article className="gt-admission-fact">
                  <h3>Process &amp; Channels</h3>
                  <ol className="gt-admission-steps">
                    {ADMISSION_PROCESS.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <p className="gt-admission-channels">
                    Direct branch visit · Online form · WhatsApp
                  </p>
                </article>
              </div>
            </div>

            <div className="gt-admission-enquiry">
              <form className="form-card gt-admission-form" onSubmit={submit}>
                <div className="gt-admission-form-head">
                  <p className="eyebrow">ONLINE ENQUIRY</p>
                  <h2>Send your details.</h2>
                  <p>Student name, age, contact, preferred branch, and course — stored in the admin dashboard with WhatsApp follow-up.</p>
                </div>
                <div className="form-grid gt-admission-form-grid">
                  <Field label="Student name">
                    <input name="student_name" value={form.student_name} onChange={change} required autoComplete="name" />
                  </Field>
                  <Field label="Age">
                    <input
                      name="age"
                      type="number"
                      min="5"
                      max="60"
                      value={form.age}
                      onChange={change}
                      required
                      placeholder="5–60"
                    />
                  </Field>
                  <Field label="Contact number">
                    <input name="phone" type="tel" value={form.phone} onChange={change} required autoComplete="tel" />
                  </Field>
                  <Field label="Preferred branch">
                    <select name="preferred_branch" value={form.preferred_branch} onChange={change} required>
                      <option value="">Choose a branch</option>
                      {branches.map((b) => (
                        <option key={b.name} value={b.name}>{b.name}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Course selection" wide>
                    <select name="course" value={form.course} onChange={change} required>
                      <option value="">Choose a course</option>
                      {data.courses.map((c) => (
                        <option value={c.id} key={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </Field>
                  {needsGuardian && (
                    <Field label="Parent / guardian name" wide>
                      <input
                        name="guardian_name"
                        value={form.guardian_name}
                        onChange={change}
                        required
                        placeholder="Required for students under 18"
                      />
                    </Field>
                  )}
                </div>
                <FormMessage message={message} error={error} />
                <div className="gt-admission-form-actions">
                  <button className="btn-dojo-primary" disabled={busy} type="submit">
                    <span>{busy ? 'Sending…' : 'Submit enquiry'}</span>
                    <span className="btn-arrow">&rarr;</span>
                  </button>
                  {whatsapp && (
                    <a
                      className="text-link"
                      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hello GreenTrack Martial Arts, I would like admission / fee details.')}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Prefer WhatsApp? <span>&rarr;</span>
                    </a>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

