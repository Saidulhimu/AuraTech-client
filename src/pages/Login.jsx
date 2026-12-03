import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { isFirebaseConfigured } from '../firebase-config/firebase';
import GoogleLogin from '../components/login-registration/GoogleLogin';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSending, setResetSending] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const { loginUser, resetPassword } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const getErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Invalid email or password.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Check your internet connection.';
      default:
        return 'Sign in failed. Please check your credentials.';
    }
  };

  const onSubmit = async (data) => {
    setError('');
    setSubmitting(true);
    try {
      await loginUser(data.email, data.password);
      toast.success('Signed in successfully');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.code ? getErrorMessage(err.code) : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSending(true);
    try {
      await resetPassword(resetEmail.trim());
      toast.success('Password reset email sent. Check your inbox.');
      setResetOpen(false);
      setResetEmail('');
    } catch (err) {
      toast.error(err.message || 'Could not send reset email');
    } finally {
      setResetSending(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800">
        <div className="hidden lg:flex flex-col justify-between p-8 bg-zinc-950 border-r border-zinc-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              AuraTech Account
            </span>
          </div>

          <div className="space-y-4">
            <img
              src="/logo.jpg"
              alt="AuraTech"
              className="w-full h-44 object-cover rounded-xl border border-zinc-800"
            />
            <h1 className="text-2xl font-bold text-zinc-100 leading-snug">
              Track orders, save wishlists, and manage hardware listings.
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Sign in with your verified email or Google account to continue to checkout or open your dashboard.
            </p>
          </div>

          <p className="text-xs text-zinc-500">
            Official Warranty • Verified Sellers • Nationwide Delivery
          </p>
        </div>

        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-zinc-100">Sign In</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Enter your email and password to access your account.
              </p>
            </div>

            {!isFirebaseConfigured && (
              <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 p-3 rounded-lg text-xs">
                Firebase keys are not set yet. Copy <span className="font-mono">.env.example</span> to{' '}
                <span className="font-mono">.env.local</span> and add your Firebase config to enable Sign In &amp; Google Login.
              </div>
            )}

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-lg text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register('email', { required: 'Email is required' })}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
                />
                {errors.email && (
                  <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-medium text-zinc-300">Password</label>
                  <button
                    type="button"
                    onClick={() => setResetOpen(true)}
                    className="text-xs text-indigo-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    {...register('password', { required: 'Password is required' })}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 pr-12 text-sm text-zinc-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 text-xs"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-rose-400 text-xs mt-1">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-zinc-900 px-3 text-zinc-500">Or</span>
              </div>
            </div>

            <GoogleLogin
              onError={(err) =>
                setError(
                  err?.response?.data?.message ||
                    (err?.code ? getErrorMessage(err.code) : err?.message || 'Google sign-in failed.')
                )
              }
            />

            <p className="text-center text-xs text-zinc-400 pt-1">
              New to AuraTech?{' '}
              <Link to="/register" className="text-indigo-400 hover:underline font-medium">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>

      {resetOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-zinc-100">Reset Password</h3>
            <p className="text-xs text-zinc-400">
              Enter your account email to receive a Firebase password reset link.
            </p>
            <form onSubmit={handlePasswordReset} className="space-y-3">
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-400 hover:text-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetSending}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg"
                >
                  {resetSending ? 'Sending...' : 'Send Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
