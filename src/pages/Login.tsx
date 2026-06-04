import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../store/authSlice';
import type { AppDispatch, RootState } from '../store';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (error) dispatch(clearError());

    const resultAction = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(resultAction)) {
      navigate('/feed');
    }
  };

  return (
    <div className="bg-background min-h-screen flex flex-col">
      {/* Hero Background Section */}
      <div className="fixed inset-0 z-0">
        <img className="w-full h-full object-cover opacity-15 grayscale" alt="Background" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJJkaQj-7KtKieEpZ6NoEEr_7V_7g7lDfVYgXmp7x2I3PO0i950sJfsDp_68WFH5ZxF6lakxxRit_tOGCBH3WN2WAME8zme0aVkStR_tJvzDBoabkU8YgEfdhrrVEJh_DO_tiYA7jguU2pqiymChtPcfP9CWQ4SSTbrTDFBunB5ga89O6KD3ybbWWZx1FeVJhiUeMMfEqhih0UblSGbYKzwMIGZbaLG2CZzdSF_d1ToYP8ciJrGBV7tWv8nIz4QWwB1O-xLHJmizgT" />
        <div className="absolute inset-0 bg-gradient-to-tr from-surface via-transparent to-surface-container-low/50"></div>
      </div>
      
      {/* Content Wrapper */}
      <main className="relative z-10 flex-grow flex items-center justify-center px-gutter py-xxl">
        {/* Login Card */}
        <div className="w-full max-w-[440px] glass-panel rounded-xl shadow-xl overflow-hidden border border-outline-variant/30 flex flex-col">
          {/* Card Header */}
          <div className="pt-xl px-xl pb-lg text-center">
            <div className="flex justify-center mb-md">
              <div className="bg-primary rounded-lg p-sm flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-[32px]">rocket_launch</span>
              </div>
            </div>
            <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight mb-xs">Welcome back to AIJob</h1>
            <p className="font-body-md text-body-md text-on-surface-variant">Intelligent career matching at your fingertips.</p>
          </div>
          
          {/* Card Body */}
          <div className="px-xl pb-xl">
            <form className="space-y-lg" onSubmit={handleSubmit}>
              {error && <div className="text-error bg-error-container p-sm rounded-md font-body-sm text-center">{error}</div>}
              {/* Email Field */}
              <div className="space-y-xs">
                <label className="font-label-md text-label-md text-on-surface-variant px-xs" htmlFor="email">Email Address</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">mail</span>
                  <input className="w-full pl-[48px] pr-md py-md bg-white border border-outline-variant rounded-lg font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-outline" id="email" placeholder="manager@organization.com" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
                </div>
              </div>
              
              {/* Password Field */}
              <div className="space-y-xs">
                <label className="font-label-md text-label-md text-on-surface-variant px-xs" htmlFor="password">Password</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">lock</span>
                  <input className="w-full pl-[48px] pr-[48px] py-md bg-white border border-outline-variant rounded-lg font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-outline" id="password" placeholder="••••••••" type={showPassword ? "text" : "password"} required value={password} onChange={e => setPassword(e.target.value)} />
                  <button className="absolute right-md top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors" type="button" onClick={() => setShowPassword(!showPassword)}>
                    <span className="material-symbols-outlined">{showPassword ? "visibility_off" : "visibility"}</span>
                  </button>
                </div>
              </div>
              
              {/* Actions Row */}
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-sm cursor-pointer group">
                  <div className="relative flex items-center">
                    <input className="peer h-5 w-5 rounded border-outline-variant text-primary focus:ring-primary/20 cursor-pointer transition-all" type="checkbox" />
                  </div>
                  <span className="font-label-md text-label-md text-on-surface-variant group-hover:text-on-surface transition-colors">Remember me</span>
                </label>
                <a className="font-label-md text-label-md text-primary hover:text-primary-container transition-colors" href="#">Forgot password?</a>
              </div>
              
              {/* Sign In Button */}
              <button className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md py-md rounded-lg shadow-lg shadow-primary/20 transition-all transform active:scale-[0.98] flex items-center justify-center space-x-sm disabled:opacity-70" type="submit" disabled={isLoading}>
                {isLoading ? <span className="material-symbols-outlined animate-spin mr-sm">progress_activity</span> : null}
                <span>{isLoading ? 'Signing in...' : 'Sign In'}</span>
                {!isLoading && <span className="material-symbols-outlined text-[18px]">arrow_forward</span>}
              </button>
            </form>
            
            {/* Divider */}
            <div className="relative my-xl">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-outline-variant/50"></div>
              </div>
              <div className="relative flex justify-center text-label-sm">
                <span className="bg-surface px-md font-label-sm text-on-surface-variant uppercase tracking-widest">Or continue with</span>
              </div>
            </div>
            
            {/* Social Logins */}
            <div className="grid grid-cols-2 gap-md">
              <button className="flex items-center justify-center space-x-sm py-md px-md border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-all active:bg-surface-container">
                <img alt="Google" className="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCowjZ7_cZ-pa69e3VUBPZo91agcB_odJPGEA3r27pG9GuCdhT2KD7qBr2d_v3FPYIY5eCVXcro6PfIip77djEXF9JlNajyvcVJgZ77pf8QqdMvZP-ddmqYGCZSTGvj5aZ922w20sxoG52ltXmVZ9G0UbLV7XGWUxMduco755yeoRdCtt34kT-XM7yLEx0vCpQ7cu-Vu8pb_O0LNyLv1I2ZaiWkwcFRRrTpH2F7OP3xnlrUfit-3jHN3Vbyfa3I7g49zH4rQovezN9V" />
                <span>Google</span>
              </button>
              <button className="flex items-center justify-center space-x-sm py-md px-md border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-all active:bg-surface-container">
                <svg className="w-5 h-5 text-[#0A66C2]" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"></path></svg>
                <span>LinkedIn</span>
              </button>
            </div>
            
            {/* Sign Up Link */}
            <div className="mt-xl text-center">
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Don't have an account? 
                <Link className="text-primary font-label-md text-label-md hover:underline decoration-2 underline-offset-4 ml-xs" to="/register">Sign up</Link>
              </p>
            </div>
          </div>
          
          {/* Footer for Card (AI Prompting) */}
          <div className="bg-secondary/5 px-xl py-md border-t border-secondary/10 flex items-center justify-center space-x-sm">
            <span className="material-symbols-outlined text-secondary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
            <span className="font-label-sm text-label-sm text-secondary">AI-enhanced verification active</span>
          </div>
        </div>
      </main>
      
      {/* Global Footer */}
      <footer className="relative z-10 w-full py-md px-gutter flex flex-row justify-between items-center max-w-container-max mx-auto border-t border-outline-variant/30">
        <div className="flex items-center space-x-md">
          <span className="font-label-md text-label-md font-black text-on-surface-variant uppercase tracking-tighter">AIJob Platform</span>
          <span className="font-label-sm text-label-sm text-on-surface-variant/60">© 2024. All rights reserved.</span>
        </div>
        <div className="hidden md:flex items-center space-x-xl">
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-secondary transition-colors" href="#">Privacy Policy</a>
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-secondary transition-colors" href="#">Terms of Service</a>
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-secondary transition-colors" href="#">Help Center</a>
        </div>
      </footer>
    </div>
  );
}
