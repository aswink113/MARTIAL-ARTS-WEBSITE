import { useState } from 'react';
import { authClient } from './auth';

export default function AccountAuth() {
  const { data: session, isPending, error: sessionError } = authClient.useSession();
  const [mode, setMode] = useState('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [verifiedUser, setVerifiedUser] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await authClient.signUp.email({
          email: email.trim(),
          password,
          name: name.trim(),
        });
        if (signUpError) throw new Error(signUpError.message || 'Sign-up failed.');
        setVerifiedUser(data?.user || null);
        setMessage('Account created and signed in.');
      } else {
        const { data, error: signInError } = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (signInError) throw new Error(signInError.message || 'Sign-in failed.');
        setVerifiedUser(data?.user || null);
        setMessage('Signed in successfully.');
      }
      setPassword('');
    } catch (err) {
      setError(err?.message || 'Authentication error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const { error: signOutError } = await authClient.signOut();
      if (signOutError) throw new Error(signOutError.message || 'Sign-out failed.');
      setVerifiedUser(null);
      setMessage('Signed out.');
    } catch (err) {
      setError(err?.message || 'Unable to sign out.');
    } finally {
      setBusy(false);
    }
  }

  async function handleReadCurrentUser() {
    setBusy(true);
    setError('');
    try {
      const { data, error: readError } = await authClient.getSession();
      if (readError) throw new Error(readError.message || 'Failed to read session.');
      setVerifiedUser(data?.user || null);
      setMessage(data?.user ? `Current user verified: ${data.user.email}` : 'No active session.');
    } catch (err) {
      setError(err?.message || 'Unable to read current user.');
    } finally {
      setBusy(false);
    }
  }

  const activeUser = session?.user || verifiedUser;

  return (
    <>
      <section className="page-intro">
        <div className="wrap">
          <p className="eyebrow">MEMBER PORTAL</p>
          <h1>{activeUser ? `Welcome, ${activeUser.name || activeUser.email}` : 'Create your dojo account.'}</h1>
          <p>Sign up with your email and password to access your Greentrack member profile.</p>
        </div>
      </section>

      <section className="gt-section">
        <div className="wrap" style={{ maxWidth: '640px' }}>
          <div className="form-card">
            {isPending ? (
              <p>Checking session…</p>
            ) : activeUser ? (
              <div>
                <h2 style={{ marginBottom: '0.75rem' }}>Signed-In Member</h2>
                <p><strong>Name:</strong> {activeUser.name || '—'}</p>
                <p><strong>Email:</strong> {activeUser.email}</p>
                <p><strong>User ID:</strong> <code>{activeUser.id}</code></p>
                {message && <p className="form-ok" style={{ marginTop: '1rem' }}>{message}</p>}
                {(error || sessionError) && (
                  <p className="form-err" style={{ marginTop: '1rem' }}>
                    {error || sessionError?.message}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-dojo-primary"
                    disabled={busy}
                    onClick={handleReadCurrentUser}
                  >
                    <span>{busy ? 'Checking…' : 'Verify Current User'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-dojo-ghost"
                    style={{ color: '#111827', borderColor: 'rgba(17,24,39,0.2)' }}
                    disabled={busy}
                    onClick={handleSignOut}
                  >
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  <button
                    type="button"
                    className={mode === 'signup' ? 'btn-dojo-primary' : 'btn-dojo-ghost'}
                    style={mode === 'signup' ? undefined : { color: '#111827', borderColor: 'rgba(17,24,39,0.2)' }}
                    onClick={() => { setMode('signup'); setError(''); setMessage(''); }}
                  >
                    <span>Sign Up</span>
                  </button>
                  <button
                    type="button"
                    className={mode === 'signin' ? 'btn-dojo-primary' : 'btn-dojo-ghost'}
                    style={mode === 'signin' ? undefined : { color: '#111827', borderColor: 'rgba(17,24,39,0.2)' }}
                    onClick={() => { setMode('signin'); setError(''); setMessage(''); }}
                  >
                    <span>Sign In</span>
                  </button>
                </div>

                <div className="form-grid">
                  {mode === 'signup' && (
                    <label className="field wide">
                      <span>Full Name</span>
                      <input
                        name="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aswin"
                        required
                      />
                    </label>
                  )}
                  <label className="field wide">
                    <span>Email</span>
                    <input
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                    />
                  </label>
                  <label className="field wide">
                    <span>Password</span>
                    <input
                      name="password"
                      type="password"
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      required
                    />
                  </label>
                </div>

                {message && <p className="form-ok" style={{ marginTop: '1rem' }}>{message}</p>}
                {(error || sessionError) && (
                  <p className="form-err" style={{ marginTop: '1rem' }}>
                    {error || sessionError?.message}
                  </p>
                )}

                <button type="submit" className="btn-dojo-primary" disabled={busy} style={{ marginTop: '1.25rem' }}>
                  <span>{busy ? 'Please wait…' : mode === 'signup' ? 'Create Account' : 'Sign In'}</span>
                  <span className="btn-arrow">&rarr;</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
