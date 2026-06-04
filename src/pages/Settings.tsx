import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState, AppDispatch } from '../store';
import { fetchUserProfile, updateUserProfile } from '../store/userSlice';

export default function Settings() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { profile, isLoading } = useSelector((state: RootState) => state.user);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    role: '',
    headline: '',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    if (!profile) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, profile]);

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        email: profile.email || '',
        role: profile.role || '',
        headline: profile.headline || '',
      });
    }
  }, [profile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;

    setIsSaving(true);
    setSaveMessage('');

    try {
      await dispatch(updateUserProfile({ id: profile.id, data: formData })).unwrap();
      setSaveMessage('Profile updated successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error: any) {
      setSaveMessage(error || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading && !profile) {
    return (
      <main className="max-w-container-max mx-auto px-lg py-xl flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </main>
    );
  }

  return (
    <main className="max-w-container-max mx-auto px-lg py-xl animate-in fade-in duration-500">
      <div className="bg-surface-container-lowest rounded-2xl p-xl shadow-lg border border-surface-variant max-w-2xl mx-auto">
        <div className="flex items-center gap-sm mb-lg">
          <button 
            onClick={() => navigate(-1)}
            className="p-sm hover:bg-surface-container-low rounded-full transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-headline-md font-headline-md font-bold text-on-surface">Account Settings</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-lg">
          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block font-label-md text-label-md text-on-surface mb-xs">
              Full Name
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full bg-surface border border-outline-variant rounded-lg px-md py-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-body-md text-on-surface transition-colors"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block font-label-md text-label-md text-on-surface mb-xs">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full bg-surface border border-outline-variant rounded-lg px-md py-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-body-md text-on-surface transition-colors"
              required
            />
          </div>

          {/* Role */}
          <div>
            <label htmlFor="role" className="block font-label-md text-label-md text-on-surface mb-xs">
              Current Role
            </label>
            <input
              type="text"
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full bg-surface border border-outline-variant rounded-lg px-md py-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-body-md text-on-surface transition-colors"
              placeholder="e.g., Software Engineer, Product Manager"
            />
          </div>

          {/* Headline */}
          <div>
            <label htmlFor="headline" className="block font-label-md text-label-md text-on-surface mb-xs">
              Profile Headline
            </label>
            <textarea
              id="headline"
              name="headline"
              value={formData.headline}
              onChange={handleChange}
              rows={3}
              className="w-full bg-surface border border-outline-variant rounded-lg px-md py-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-body-md text-on-surface transition-colors resize-none"
              placeholder="A brief description of your professional expertise..."
            />
          </div>

          <div className="pt-md border-t border-surface-variant flex items-center justify-between">
            <div>
              {saveMessage && (
                <span className={`text-label-md ${saveMessage.includes('successfully') ? 'text-primary' : 'text-error'}`}>
                  {saveMessage}
                </span>
              )}
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-primary hover:bg-primary/90 text-on-primary px-xl py-sm rounded-full font-label-md font-bold shadow-sm transition-colors flex items-center gap-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-on-primary border-t-transparent"></div>
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
