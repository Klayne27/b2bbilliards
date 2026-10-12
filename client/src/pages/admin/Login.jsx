import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import Field from '../../components/ui/Field.jsx';
import Button from '../../components/ui/Button.jsx';
import Alert from '../../components/ui/Alert.jsx';
import { useAdminMe, useLogin } from '../../hooks/useAdminAuth.js';
import { content } from '../../lib/content.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';

export default function Login() {
  const [values, setValues] = useState({ username: '', password: '' });
  const { data: admin } = useAdminMe();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  usePageTitle('Admin log in');

  // Go back to the admin page the owner was trying to open, or to the dashboard.
  const destination = location.state?.from?.startsWith('/admin') ? location.state.from : '/admin';

  if (admin) return <Navigate to={destination} replace />;

  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  function handleSubmit(event) {
    event.preventDefault();
    login.mutate(values, { onSuccess: () => navigate(destination, { replace: true }) });
  }

  return (
    <main className="container-page flex min-h-dvh max-w-md flex-col justify-center gap-8 py-10">
      <div>
        <p className="label text-muted">{content.hallName} · Admin</p>
        <h1 className="display mt-3 text-[clamp(2.25rem,8vw,4.5rem)]">
          Log in<span className="text-accent">.</span>
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={60}
          value={values.username}
          onChange={set('username')}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={72}
          value={values.password}
          onChange={set('password')}
        />

        {login.isError && <Alert>{login.error.message}</Alert>}

        <Button type="submit" disabled={login.isPending} className="w-full">
          {login.isPending ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      <Link to="/" className="label min-h-11 text-muted hover:text-text">
        ← Back to the website
      </Link>
    </main>
  );
}
