import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useEmployee } from '../../context/EmployeeContext';
import { Surface, PillBadge } from '../common/Primitives';
import { ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export function LoginPage() {
  const { signIn, error: authError, clearError, intendedDestination, setIntendedDestination } = useAuth();
  const { navigate } = useEmployee();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const validate = (): boolean => {
    const errors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedEmail) {
      errors.email = 'Corporate work email is required';
    } else if (!emailRegex.test(trimmedEmail)) {
      errors.email = 'Enter a valid corporate email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const result = await signIn({
        email: email.trim(),
        password,
      });

      if (result.success) {
        const destination = intendedDestination || '/employee/dashboard';
        setIntendedDestination(null);
        navigate(destination as any);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="login-workspace"
      className="min-h-screen w-full bg-[#fcfcfd] text-zinc-900 flex flex-col justify-between selection:bg-zinc-900 selection:text-white"
    >
      {/* Top Identity Header */}
      <header className="w-full max-w-7xl mx-auto px-6 sm:px-10 pt-8 pb-4 flex items-center justify-between border-b border-zinc-200/80">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center font-bold text-xs tracking-tight">
            ETI
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-sm font-bold tracking-tight text-zinc-900">
              Enterprise Talent Intelligence
            </span>
            <span className="text-[10px] uppercase font-mono font-semibold tracking-wider text-zinc-400">
              EMPLOYEE PORTAL
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-zinc-500">
          <span>New to the network?</span>
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="text-xs font-semibold text-zinc-900 hover:text-indigo-600 transition-colors cursor-pointer"
          >
            Create account &rarr;
          </button>
        </div>
      </header>

      {/* Main Full-Screen Asymmetric Layout */}
      <main className="w-full max-w-7xl mx-auto px-6 sm:px-10 py-12 lg:py-16 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* LEFT SIDE: Enterprise Intelligence Identity */}
          <section className="lg:col-span-7 space-y-8 pr-0 lg:pr-8">
            <div className="space-y-4">
              <PillBadge label="Enterprise Talent Intelligence" variant="neutral" size="sm" />
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 leading-[1.12]">
                Evidence-grounded capability mapping for engineering organizations.
              </h1>
              <p className="text-sm sm:text-base text-zinc-600 max-w-xl leading-relaxed">
                Connect your real experience, projects, and coursework directly to verified capability intelligence and curated internal career mobility.
              </p>
            </div>

            {/* Architecture Node Diagram */}
            <Surface className="p-6 sm:p-7 space-y-4 max-w-xl">
              {/* Node 1: Evidence */}
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-zinc-400" />
                  <span className="text-xs font-bold uppercase tracking-wider font-mono text-zinc-900">
                    Evidence
                  </span>
                </div>
                <div className="pl-5 flex flex-wrap gap-1.5 text-xs text-zinc-600">
                  <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-mono text-[11px]">Experience</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-mono text-[11px]">Projects</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-mono text-[11px]">Learning</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-mono text-[11px]">Assessment</span>
                </div>
              </div>

              {/* Vertical Connector Line */}
              <div className="pl-5 py-0.5">
                <div className="w-px h-5 bg-zinc-200" />
              </div>

              {/* Node 2: Capabilities */}
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-indigo-600" />
                  <span className="text-xs font-bold uppercase tracking-wider font-mono text-indigo-950">
                    Capabilities
                  </span>
                </div>
                <div className="pl-5 flex flex-wrap gap-1.5 text-xs text-zinc-600">
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-800 font-mono text-[11px]">Technical</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-800 font-mono text-[11px]">Domain</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-800 font-mono text-[11px]">Transferable</span>
                </div>
              </div>

              {/* Vertical Connector Line */}
              <div className="pl-5 py-0.5">
                <div className="w-px h-5 bg-zinc-200" />
              </div>

              {/* Node 3: Career Intelligence */}
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-zinc-900" />
                  <span className="text-xs font-bold uppercase tracking-wider font-mono text-zinc-900">
                    Career Intelligence
                  </span>
                </div>
                <div className="pl-5 flex flex-wrap gap-1.5 text-xs text-zinc-600">
                  <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-mono text-[11px]">Opportunities</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-mono text-[11px]">Skill Gaps</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-mono text-[11px]">Milestones</span>
                </div>
              </div>
            </Surface>
          </section>

          {/* RIGHT SIDE: Clean Sign In Interface */}
          <section className="lg:col-span-5 w-full max-w-md mx-auto lg:ml-auto">
            <Surface className="p-8 sm:p-9 space-y-7">
              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                  Sign in
                </h2>
                <p className="text-xs text-zinc-500">
                  Access your employee talent workspace.
                </p>
              </div>

              {/* Error state */}
              {authError && (
                <div
                  id="login-error-state"
                  className="p-3.5 rounded-lg border border-rose-200 bg-rose-50/70 text-xs text-rose-900 flex items-start gap-2.5"
                  role="alert"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-rose-800 leading-relaxed font-medium">
                    {authError}
                  </p>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="space-y-1">
                  <label
                    htmlFor="work-email"
                    className="block text-xs font-semibold text-zinc-700"
                  >
                    Corporate work email
                  </label>
                  <input
                    id="work-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: undefined });
                      if (authError) clearError();
                    }}
                    placeholder="you@company.com"
                    disabled={isSubmitting}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-all"
                    required
                  />
                  {fieldErrors.email && (
                    <p id="email-error" className="text-[11px] text-rose-600 font-medium">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="account-password"
                    className="block text-xs font-semibold text-zinc-700"
                  >
                    Password
                  </label>
                  <input
                    id="account-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: undefined });
                      if (authError) clearError();
                    }}
                    placeholder="•••••••••••"
                    disabled={isSubmitting}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-all"
                    required
                  />
                  {fieldErrors.password && (
                    <p id="password-error" className="text-[11px] text-rose-600 font-medium">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  id="btn-login-submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Enter Workspace</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Demo Quick Logins */}
              <div className="pt-4 border-t border-zinc-100 space-y-2 text-center">
                <span className="text-[11px] text-zinc-400 font-mono">Quick Demo Access</span>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('adithya.kumar@techcorp.internal');
                      setPassword('password123');
                    }}
                    className="px-2.5 py-1 text-[11px] rounded bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-mono transition-colors cursor-pointer"
                  >
                    Adithya (Employee)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('gokulnath.hr@techcorp.internal');
                      setPassword('password123');
                    }}
                    className="px-2.5 py-1 text-[11px] rounded bg-zinc-900 hover:bg-zinc-800 text-white font-mono transition-colors cursor-pointer"
                  >
                    Gokulnath (HR Leader)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('elena.rostova@techcorp.internal');
                      setPassword('password123');
                    }}
                    className="px-2.5 py-1 text-[11px] rounded bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-mono transition-colors cursor-pointer"
                  >
                    Elena (Staff Eng)
                  </button>
                </div>
              </div>
            </Surface>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 sm:px-10 py-6 border-t border-zinc-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
        <div>Enterprise Talent Intelligence Platform &bull; Production v2.4</div>
        <div className="flex items-center gap-4">
          <span>Security & Compliance</span>
          <span>&bull;</span>
          <span>Audit Logs</span>
        </div>
      </footer>
    </div>
  );
}
