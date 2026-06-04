import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchUserProfile, fetchUserSkills } from '../store/userSlice';

export default function Profile() {
  const dispatch = useDispatch<AppDispatch>();
  const { profile, skills, isLoading } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    dispatch(fetchUserProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile?.id) {
      dispatch(fetchUserSkills(profile.id));
    }
  }, [dispatch, profile?.id]);

  const defaultAvatar = "https://lh3.googleusercontent.com/aida-public/AB6AXuCVSgLreOYQGsojaowInuX4U02Fnd4jf7BfQXrFe-qiqbmP49ucp-vZbyWSwYFfxa_9aBAnTUtuTr19weNdcdOlqcl8rJD5_9fl-L6Dpv7fkgl_VS2mN8z_9oNmuy19jri7VP0egnpmDPdhqOZHOB_HKtGNBBNTbViqWD9jmMFReyGskGzRdxvokYh3D8FxJEBg7gXdOTwDBpdg2pD9xadk1iC7D9GwexOisTfqq5uJgLFxGbSN2NF6bCpkb0cUEn94p6rwH63zd9Je";

  if (isLoading && !profile) {
    return (
      <main className="max-w-container-max mx-auto px-lg py-xl flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </main>
    );
  }

  return (
    <main className="max-w-container-max mx-auto px-lg py-xl">
      <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-lg border border-surface-variant relative animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Cover Photo */}
        <div className="h-48 bg-gradient-to-r from-primary to-tertiary relative">
          <div className="absolute inset-0 bg-black/10"></div>
        </div>

        {/* Profile Info */}
        <div className="px-xl pb-xl relative">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end -mt-16 md:-mt-20 mb-lg">
            <div className="relative">
              <img 
                src={profile?.avatarUrl || defaultAvatar} 
                alt="Profile" 
                className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-surface-container-lowest object-cover shadow-md bg-white relative z-10"
              />
            </div>
            <div className="mt-md md:mt-0 flex gap-sm relative z-10">
              <button className="px-lg py-sm bg-primary text-on-primary rounded-full font-label-md font-bold shadow-sm hover:opacity-90 transition-opacity">
                Edit Profile
              </button>
            </div>
          </div>

          <div className="space-y-md">
            <div>
              <h1 className="text-display-sm font-display-sm font-bold text-on-surface">
                {profile?.fullName || 'Anonymous User'}
              </h1>
              <p className="text-headline-sm text-on-surface-variant mt-xs">
                {profile?.headline || profile?.role || 'Professional Member'}
              </p>
              <div className="flex items-center gap-sm mt-sm text-body-sm text-on-surface-variant">
                <span className="flex items-center gap-xs">
                  <span className="material-symbols-outlined text-sm">location_on</span>
                  Global
                </span>
                <span>•</span>
                <a href={`mailto:${profile?.email}`} className="text-primary hover:underline">
                  {profile?.email}
                </a>
              </div>
            </div>

            <div className="flex gap-lg border-t border-b border-surface-variant py-md">
              <div className="flex flex-col">
                <span className="text-headline-sm font-bold text-on-surface">{profile?.connectionsCount || 0}</span>
                <span className="text-label-sm text-on-surface-variant">Connections</span>
              </div>
              <div className="flex flex-col">
                <span className="text-headline-sm font-bold text-on-surface">{profile?.profileViews || 0}</span>
                <span className="text-label-sm text-on-surface-variant">Profile Views</span>
              </div>
            </div>

            {/* Skills Section */}
            <div>
              <h2 className="text-headline-sm font-headline-sm font-bold text-on-surface mb-md">Skills & Expertise</h2>
              <div className="bg-surface-container p-lg rounded-xl border border-surface-variant">
                <div className="flex flex-wrap gap-sm">
                  {skills && skills.length > 0 ? (
                    skills.map((skill: any, idx: number) => (
                      <div key={skill.id || idx} className="bg-surface-container-lowest border border-outline-variant px-md py-sm rounded-lg flex items-center gap-sm shadow-sm hover:border-primary hover:shadow-md transition-all cursor-default">
                        <span className="material-symbols-outlined text-primary text-sm">verified</span>
                        <span className="text-label-md font-bold text-on-surface">
                          {skill.name || skill.skillName || 'Skill'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-body-sm text-on-surface-variant italic">No skills added yet. Go to your feed to add some!</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
