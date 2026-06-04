import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../store/authSlice';
import type { AppDispatch, RootState } from '../store';

export default function Register() {
  const [role, setRole] = useState<'Candidate' | 'Organization'>('Candidate');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    if (error) dispatch(clearError());

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    const resultAction = await dispatch(registerUser({ email, password, fullName, role }));
    if (registerUser.fulfilled.match(resultAction)) {
      navigate('/feed');
    }
  };

  return (
    <div className="bg-surface-bright min-h-screen flex flex-col md:flex-row">
      {/* Hero / Visual Section (Split Screen) */}
      <div className="hidden md:flex md:w-1/2 lg:w-3/5 bg-primary-container relative overflow-hidden flex-col justify-between p-xl">
        {/* Abstract Pattern Background */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-white rounded-full mix-blend-overlay blur-3xl"></div>
          <div className="absolute top-1/2 -right-24 w-64 h-64 bg-secondary-container rounded-full mix-blend-overlay blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <h1 className="font-headline-md text-headline-md text-on-primary-container font-bold mb-md">AIJob</h1>
          <div className="mt-xxl">
            <h2 className="font-display-lg text-display-lg text-white max-w-[32rem] mb-lg">Precision hiring powered by intelligence.</h2>
            <p className="font-body-lg text-body-lg text-primary-fixed max-w-[28rem]">Join a community of high-tier talent and innovative organizations. Leverage AI to find the perfect professional match in seconds.</p>
          </div>
        </div>
        <div className="relative z-10 grid grid-cols-2 gap-gutter max-w-[28rem]">
          <div className="bg-white/10 backdrop-blur-md p-md rounded-xl border border-white/20">
            <p className="font-headline-sm text-headline-sm text-white mb-xs">98%</p>
            <p className="font-label-sm text-label-sm text-primary-fixed">Match Accuracy</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md p-md rounded-xl border border-white/20">
            <p className="font-headline-sm text-headline-sm text-white mb-xs">12k+</p>
            <p className="font-label-sm text-label-sm text-primary-fixed">Active Roles</p>
          </div>
        </div>
        <img className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity" alt="Background" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD11TlymhK0vkBfNZrxe3RRdzrtoQC9-4V0sBwrPjrFL2RVex0EpgQqZ6wjZyQIQo_yNyz1ur_RhX2mBLmSiho5FlwuLA6rvOR17jqmlZa5xbWKRI1TR7DAp7bjOMzqvQUqx7MRIRmHeWfiTUUVG7nMslc-pqimzWCmONiIxevkqOZjMJj0krx4S8-_nG-UWn-N46qhiEsSx9wg28ykvUh6FcO-ePhRZPjpuHYpVvRy3h7ibjVKfRs_wrIxFIW5zZf6XXBep1r_GgzV" />
      </div>

      {/* Registration Form Section */}
      <main className="w-full md:w-1/2 lg:w-2/5 flex flex-col justify-center items-center p-gutter md:p-xl bg-surface">
        <div className="w-full max-w-[440px]">
          {/* Header for Mobile */}
          <div className="md:hidden flex justify-center mb-xl">
            <h1 className="font-headline-md text-headline-md text-primary font-bold">AIJob</h1>
          </div>
          <div className="mb-xl text-center md:text-left">
            <h3 className="font-headline-lg text-headline-lg text-on-surface mb-xs">Get started today</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Create your account to join the elite marketplace.</p>
          </div>
          
          <form className="space-y-lg" onSubmit={handleSubmit}>
            {(error || localError) && <div className="text-error bg-error-container p-sm rounded-md font-body-sm text-center">{error || localError}</div>}
            
            {/* Role Selection */}
            <div className="space-y-md">
              <label className="font-label-md text-label-md text-on-surface">I am a...</label>
              <div className="grid grid-cols-2 gap-sm">
                <label className="relative group cursor-pointer">
                  <input className="peer sr-only" name="role" type="radio" value="Candidate" checked={role === 'Candidate'} onChange={() => setRole('Candidate')} />
                  <div className="flex flex-col items-center justify-center p-md rounded-lg border-2 border-outline-variant bg-surface-container-lowest transition-all group-hover:border-primary peer-checked:border-primary peer-checked:bg-primary-container/5 peer-checked:ai-glow">
                    <span className="material-symbols-outlined text-primary mb-xs">person</span>
                    <span className="font-label-md text-label-md text-on-surface">Candidate</span>
                  </div>
                </label>
                <label className="relative group cursor-pointer">
                  <input className="peer sr-only" name="role" type="radio" value="Organization" checked={role === 'Organization'} onChange={() => setRole('Organization')} />
                  <div className="flex flex-col items-center justify-center p-md rounded-lg border-2 border-outline-variant bg-surface-container-lowest transition-all group-hover:border-primary peer-checked:border-primary peer-checked:bg-primary-container/5 peer-checked:ai-glow">
                    <span className="material-symbols-outlined text-primary mb-xs">corporate_fare</span>
                    <span className="font-label-md text-label-md text-on-surface">Organization</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Input Fields */}
            <div className="space-y-md">
              <div className="space-y-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="full_name">{role === 'Candidate' ? 'Full Name' : 'Company Name'}</label>
                <div className="relative">
                  <input className="w-full px-md py-sm rounded-lg border border-outline-variant bg-white text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body-md text-body-md" id="full_name" placeholder={role === 'Candidate' ? 'John Doe' : 'Acme Corp'} required type="text" value={fullName} onChange={e => setFullName(e.target.value)} />
                </div>
              </div>
              <div className="space-y-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="email">Email Address</label>
                <input className="w-full px-md py-sm rounded-lg border border-outline-variant bg-white text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body-md text-body-md" id="email" placeholder="name@company.com" required type="email" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                <div className="space-y-xs">
                  <label className="font-label-md text-label-md text-on-surface" htmlFor="password">Password</label>
                  <input className="w-full px-md py-sm rounded-lg border border-outline-variant bg-white text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body-md text-body-md" id="password" placeholder="••••••••" required type="password" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                <div className="space-y-xs">
                  <label className="font-label-md text-label-md text-on-surface" htmlFor="confirm_password">Confirm Password</label>
                  <input className={`w-full px-md py-sm rounded-lg border bg-white text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body-md text-body-md ${confirmPassword && confirmPassword !== password ? 'border-error' : 'border-outline-variant'}`} id="confirm_password" placeholder="••••••••" required type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                </div>
              </div>
            </div>

            {/* Terms */}
            <div className="flex items-start gap-sm">
              <div className="pt-1">
                <input className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary" id="terms" required type="checkbox" />
              </div>
              <label className="font-body-sm text-body-sm text-on-surface-variant" htmlFor="terms">
                I agree to the <a className="text-primary hover:underline" href="#">Terms of Service</a> and <a className="text-primary hover:underline" href="#">Privacy Policy</a>.
              </label>
            </div>

            {/* Action Button */}
            <button className="w-full flex items-center justify-center bg-primary-container text-on-primary-container py-md rounded-lg font-label-md text-label-md font-bold hover:opacity-90 active:scale-[0.98] transition-all shadow-sm disabled:opacity-70" type="submit" disabled={isLoading}>
              {isLoading ? <span className="material-symbols-outlined animate-spin mr-sm">progress_activity</span> : null}
              {isLoading ? 'Creating...' : 'Create Account'}
            </button>

            {/* Social Register */}
            <div className="relative py-sm flex items-center">
              <div className="flex-grow border-t border-outline-variant"></div>
              <span className="flex-shrink mx-md font-label-sm text-label-sm text-on-surface-variant">OR REGISTER WITH</span>
              <div className="flex-grow border-t border-outline-variant"></div>
            </div>
            <div className="grid grid-cols-2 gap-md">
              <button className="flex items-center justify-center gap-sm px-md py-sm rounded-lg border border-outline-variant bg-white hover:bg-surface-container-low transition-colors font-label-md text-label-md text-on-surface" type="button">
                <img alt="Google Logo" className="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAzFaMQq5t-Rlbbq8WsF1witocUOZFdPr3yAwgtn_Ps42XZeXxb72cvvcxMj1nfmtWy0dcZJo9Rdq_RsS4KBgTtlwGK9_ZOQPpblmH5o0x3deEIzPmyKNbnaivor8B_b1vsc11uHskVoS073xwMbJpFqOUeKUHXCPJajcKgtgd5XJ1wSIHoXeTwl1INfIZ0IXtk60sO3yImt3O-inOJ6LXCfRb57tZaR-RUoZFyN1qyUHZ0U4op1_vk5nITVEUbV_gidiQDhkes0bUR"/>
                Google
              </button>
              <button className="flex items-center justify-center gap-sm px-md py-sm rounded-lg border border-outline-variant bg-white hover:bg-surface-container-low transition-colors font-label-md text-label-md text-on-surface" type="button">
                <span className="material-symbols-outlined text-lg">terminal</span>
                GitHub
              </button>
            </div>

            {/* Login Redirect */}
            <div className="text-center mt-xl">
              <p className="font-body-md text-body-md text-on-surface-variant">
                Already have an account? <Link className="text-primary font-bold hover:underline" to="/login">Log in</Link>
              </p>
            </div>
          </form>
        </div>
        
        {/* Footer Links */}
        <footer className="mt-xxl w-full max-w-[440px] flex flex-wrap justify-center gap-md font-label-sm text-label-sm text-on-surface-variant">
          <span>© 2024 AIJob Platform</span>
          <a className="hover:text-primary transition-colors" href="#">Privacy Policy</a>
          <a className="hover:text-primary transition-colors" href="#">Help Center</a>
        </footer>
      </main>
    </div>
  );
}
