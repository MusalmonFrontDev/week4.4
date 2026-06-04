import { useMemo, useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import api from '../lib/axios';

// Исходный массив вакансий (имитация базы данных)
const INITIAL_JOBS = [
  {
    id: 1,
    title: "Senior Product Designer (AI/UX)",
    company: "Innovate AI Systems",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuABCzH_GPoXPzF-fUploSUAnvKXqFw6tr4r5W8D8uHbmkW5uU7nzr4aOGZhND22PONpobtNXVcb70Tt3bOL9Qwnvuam11GGn-EpDit0yekaqRjRlw_fsLH_kBn8rg8wr1OeZSTDNNoq4VFcZyCp9QqAVDzvWeoXxfT_sScByjU7kC45cOZTjf1el4lQgpvcTMBUd7ZDpc1swGJbY3HYr5AyB8Vys0GoYApqhDUVHJvyWu0XT7sF_DH-DM9Pf78Zm3DQraLo7UgKIhMY",
    preference: "Remote",
    minSalary: 140,
    maxSalary: 180,
    experience: "Senior",
    type: "Full-time",
    matchScore: 98,
    postedTime: "2h ago",
    isNew: false,
    hasShimmer: true,
    tags: ["Stock Options"]
  },
  {
    id: 2,
    title: "Lead Experience Strategist",
    company: "Global FinTech Solutions",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuDOo7IVfp-MkN28MfmTnj_oP_lULxszYS133_ZAYW1lylctDL0BkBeh5-tjenoqOmuL0xTCNvEZgq2TII0jZzzBySN0K8EUVb9-rJiDLYe1hrd_20wSO4IwUAM3-as8oQd3KVWmLrt_JrVsRWGs5O0zOgejBdDs-KqRt3yvadHFy-RfjyP5zO4kH2nwYsFnuMPGKO1Zd9UJpYNKZtkoVZkH-RLSiYFyzI2LZnlG5rUDny2SonzxFBlftm94AMwj0vEgO0s0WrXzgJtG",
    preference: "Hybrid",
    minSalary: 165,
    maxSalary: 210,
    experience: "Executive",
    type: "Full-time",
    matchScore: 85,
    postedTime: "1d ago",
    isNew: false,
    hasShimmer: false,
    tags: []
  },
  {
    id: 3,
    title: "UX Research Lead",
    company: "Visionary Creative Lab",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuCF1D2emKUSHuWrBPH7mXcwlJhbvgFlgOF9E2RPsQ7k68Hy1gRrk_TTJs0BEwNPtqpWmZSfRI7tBNG1zRPlKGJHaV9eOlsgprzOR1kelcsNXe3YwQxkwVqQxeLdjPVC-tKvwCXZ8l5hpGIRSjtdnM0Pfz0Bmo-VmdXiAGpNxrXiZoovsV0qiycIf896Q37yqnvtzfuSV_i_svVMsRgbUfbDL35BiBvDJRmksjbvPf8lKj7yxwAGNrOGohmIdC3XWaLs3vr0J66eq3Uh",
    preference: "Remote",
    minSalary: 130,
    maxSalary: 160,
    experience: "Mid-Level",
    type: "Contract",
    matchScore: 92,
    postedTime: "Just now",
    isNew: true,
    hasShimmer: false,
    tags: []
  },
  {
    id: 4,
    title: "Junior UI/UX Designer",
    company: "SaaS StartUp Inc",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuABCzH_GPoXPzF-fUploSUAnvKXqFw6tr4r5W8D8uHbmkW5uU7nzr4aOGZhND22PONpobtNXVcb70Tt3bOL9Qwnvuam11GGn-EpDit0yekaqRjRlw_fsLH_kBn8rg8wr1OeZSTDNNoq4VFcZyCp9QqAVDzvWeoXxfT_sScByjU7kC45cOZTjf1el4lQgpvcTMBUd7ZDpc1swGJbY3HYr5AyB8Vys0GoYApqhDUVHJvyWu0XT7sF_DH-DM9Pf78Zm3DQraLo7UgKIhMY",
    preference: "On-site",
    minSalary: 60,
    maxSalary: 85,
    experience: "Entry Level",
    type: "Freelance",
    matchScore: 78,
    postedTime: "3d ago",
    isNew: false,
    hasShimmer: false,
    tags: []
  }
];

export default function AIJobPlatform() {
  const { profile } = useSelector((state: RootState) => state.user);
  
  // --- СОСТОЯНИЯ (STATES) ---
  const [jobsData, setJobsData] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [preferences, setPreferences] = useState({ Remote: true, Hybrid: false, 'On-site': false });
  const [maxSalary, setMaxSalary] = useState(250);
  const [experienceLevel, setExperienceLevel] = useState('Any Level');
  const [jobType, setJobType] = useState('');
  const [sortBy, setSortBy] = useState('Match Score');
  const [visibleCount, setVisibleCount] = useState(10);

  // Хранилище для сохраненных вакансий и откликов
  const [savedJobs, setSavedJobs] = useState<number[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Состояния для CRUD (Create, Update, Delete)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '', description: '', location: '', employmentType: '', experienceLevel: '', salary: '', organizationId: 0
  });

  const fetchJobs = async (search = '', loc = '') => {
    setIsLoading(true);
    try {
      let endpoint = '/Job';
      if (search || loc) {
        endpoint = `/Job/search?title=${encodeURIComponent(search)}&location=${encodeURIComponent(loc)}`;
      }
      const res = await api.get(endpoint);
      const data = res.data?.data || res.data || [];
      if (Array.isArray(data)) {
        const mappedJobs = data.map((job: any) => {
          let minS = 80, maxS = 150;
          if (job.salary) {
            const nums = job.salary.match(/\d+/g);
            if (nums && nums.length >= 2) { minS = parseInt(nums[0]); maxS = parseInt(nums[1]); }
            else if (nums && nums.length === 1) { minS = parseInt(nums[0]); maxS = minS + 30; }
          }
          
          let pref = 'On-site';
          const l = (job.location || '').toLowerCase();
          if (l.includes('remote')) pref = 'Remote';
          else if (l.includes('hybrid')) pref = 'Hybrid';

          const score = 70 + ((job.id || job.title?.length || 0) % 30);
          
          return {
            id: job.id, title: job.title, description: job.description, company: job.organization?.name || '',
            location: job.location, logo: job.organization?.logoUrl || "https://via.placeholder.com/150",
            preference: pref, salary: job.salary, minSalary: minS, maxSalary: maxS,
            experience: job.experienceLevel, type: job.employmentType, matchScore: score,
            postedTime: job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Just now',
            isNew: score > 90, hasShimmer: score > 95,
            tags: [job.employmentType, job.experienceLevel, job.location].filter(Boolean).slice(0, 3),
            organizationId: job.organizationId
          };
        });
        setJobsData(mappedJobs);
      }
    } catch (err) {
      console.error('Failed to load jobs', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchJobs(searchQuery, locationQuery);
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery, locationQuery]);

  // --- СБРОС ФИЛЬТРОВ ---
  const handleClearAll = () => {
    setSearchQuery('');
    setPreferences({ Remote: false, Hybrid: false, 'On-site': false });
    setMaxSalary(250);
    setExperienceLevel('Any Level');
    setJobType('Full-time');
    setSortBy('Match Score');
  };

  // --- ЛОГИКА ФИЛЬТРАЦИИ И СОРТИРОВКИ ---
  const filteredAndSortedJobs = useMemo(() => {
    let result = [...jobsData];

    // 1. Фильтр по поисковому запросу (название роли, компания)
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        job => job.title.toLowerCase().includes(query) || job.company.toLowerCase().includes(query)
      );
    }

    // 2. Фильтр по Work Preference (если выбран хотя бы один чекбокс)
    const activePrefs = Object.keys(preferences).filter(key => preferences[key]);
    if (activePrefs.length > 0) {
      result = result.filter(job => activePrefs.includes(job.preference));
    }

    // 3. Фильтр по зарплате (мин. зарплата вакансии должна быть меньше или равна ползунку)
    result = result.filter(job => job.minSalary <= maxSalary);

    // 4. Фильтр по опыту работы
    if (experienceLevel !== 'Any Level') {
      result = result.filter(job => job.experience === experienceLevel);
    }

    // 5. Фильтр по типу работы (Full-time / Contract / Freelance)
    if (jobType) {
      result = result.filter(job => job.type === jobType);
    }

    // 6. Сортировка
    if (sortBy === 'Match Score') {
      result.sort((a, b) => b.matchScore - a.matchScore);
    } else if (sortBy === 'Newest') {
      result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    } else if (sortBy === 'Relevance') {
      result.sort((a, b) => b.id - a.id);
    }

    return result;
  }, [jobsData, preferences, maxSalary, experienceLevel, jobType, sortBy]);

  const handlePreferenceChange = (key: string) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  const toggleSaveJob = (id: number) => {
    setSavedJobs(prev => prev.includes(id) ? prev.filter(jobId => jobId !== id) : [...prev, id]);
  };

  const handleQuickApply = (job: any) => {
    if (appliedJobs.includes(job.id)) return;
    alert(`Вы успешно откликнулись на вакансию: ${job.title}`);
    setAppliedJobs(prev => [...prev, job.id]);
  };

  // CRUD handlers
  const handleOpenModal = (job?: any) => {
    if (job) {
      setEditingJob(job);
      setFormData({
        title: job.title || '', description: job.description || '', location: job.location || '',
        employmentType: job.type || '', experienceLevel: job.experience || '', salary: job.salary || '',
        organizationId: job.organizationId || 0
      });
    } else {
      setEditingJob(null);
      setFormData({ title: '', description: '', location: '', employmentType: '', experienceLevel: '', salary: '', organizationId: 0 });
    }
    setIsModalOpen(true);
  };

  const handleSaveJob = async () => {
    try {
      if (editingJob) {
        await api.put(`/Job/${editingJob.id}`, formData);
      } else {
        await api.post('/Job', formData);
      }
      setIsModalOpen(false);
      fetchJobs(searchQuery, locationQuery);
    } catch (err) {
      console.error('Save failed', err);
      alert('Failed to save job');
    }
  };

  const handleDeleteJob = async (id: number) => {
    if (confirm('Are you sure you want to delete this job?')) {
      try {
        await api.delete(`/Job/${id}`);
        fetchJobs(searchQuery, locationQuery);
      } catch (err) {
        console.error('Delete failed', err);
        alert('Failed to delete job');
      }
    }
  };

  return (
    <div className="bg-[#f9f9ff] text-[#111c2d] font-sans min-h-screen">
      {/* Стили для кастомной анимации Шиммера */}
      <style dangerouslySetInnerHTML={{__html: `
        .ai-shimmer {
          background: linear-gradient(90deg, rgba(124, 58, 237, 0) 0%, rgba(124, 58, 237, 0.2) 50%, rgba(124, 58, 237, 0) 100%);
          background-size: 200% 100%;
          animation: shimmer 2.5s infinite linear;
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}} />

      {/* Ссылка на Google Material Иконки */}
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      {/* TopNavBar */}

      {/* Main Container */}
      <main className="max-w-[1280px] mx-auto px-6 py-8 flex flex-col md:flex-row gap-6">
        
        {/* Left Panel: Advanced Filters */}
        <aside className="w-full md:w-[300px] flex-shrink-0">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#c1c6d4] sticky top-[100px]">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-[#111c2d]">Filters</h2>
              <button onClick={handleClearAll} className="text-sm font-semibold text-[#004e99] hover:underline">Clear all</button>
            </div>
            
            <div className="space-y-6">
              {/* Work Preference Filter */}
              <div>
                <label className="text-sm font-semibold text-[#414752] block mb-2">Work Preference</label>
                <div className="space-y-2">
                  {Object.keys(preferences).map((pref) => (
                    <label key={pref} className="flex items-center gap-2 cursor-pointer group">
                      <input 
                        checked={preferences[pref]} 
                        onChange={() => handlePreferenceChange(pref)}
                        className="rounded text-[#004e99] focus:ring-[#004e99] h-5 w-5 border-gray-300" 
                        type="checkbox"
                      />
                      <span className="text-sm text-[#111c2d] group-hover:text-[#004e99] transition-colors">{pref}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Salary Range */}
              <div>
                <label className="text-sm font-semibold text-[#414752] block mb-2">Salary Range (Annual)</label>
                <input 
                  className="w-full h-2 bg-[#e7eeff] rounded-lg appearance-none cursor-pointer accent-[#004e99]" 
                  max="250" 
                  min="50" 
                  step="10"
                  type="range" 
                  value={maxSalary}
                  onChange={(e) => setMaxSalary(Number(e.target.value))}
                />
                <div className="flex justify-between mt-2">
                  <span className="text-xs text-[#727783]">$50k</span>
                  <span className="text-sm font-bold text-[#004e99]">${maxSalary}k+</span>
                  <span className="text-xs text-[#727783]">$250k+</span>
                </div>
              </div>

              {/* Experience Level */}
              <div>
                <label className="text-sm font-semibold text-[#414752] block mb-2">Experience</label>
                <select 
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full bg-white border border-[#c1c6d4] rounded-lg p-2 text-sm focus:ring-[#004e99] focus:border-[#004e99] outline-none"
                >
                  <option>Any Level</option>
                  <option>Entry Level</option>
                  <option>Mid-Level</option>
                  <option>Senior</option>
                  <option>Executive</option>
                </select>
              </div>

              {/* Job Type */}
              <div>
                <label className="text-sm font-semibold text-[#414752] block mb-2">Job Type</label>
                <div className="flex flex-wrap gap-2">
                  {['Full-time', 'Contract', 'Freelance'].map((type) => (
                    <button 
                      key={type}
                      onClick={() => setJobType(type)}
                      className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${
                        jobType === type 
                          ? 'bg-[#004e99] text-white' 
                          : 'bg-[#e7eeff] text-[#111c2d] hover:bg-[#d8e3fb]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Banner */}
            <div className="mt-8 pt-6 border-t border-[#c1c6d4]">
              <div className="bg-[#712ae2]/10 p-4 rounded-lg border border-[#712ae2]/20">
                <div className="flex items-center gap-2 mb-1">
                  <span className="material-symbols-outlined text-[#712ae2] text-xl font-fill">psychology</span>
                  <span className="text-sm font-semibold text-[#712ae2]">AI Insights Active</span>
                </div>
                <p className="text-xs text-[#414752]">Filters are automatically optimized based on your career trajectory.</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Panel: Search Results */}
        <section className="flex-grow">
          {/* Search Bar */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-[#c1c6d4] mb-6 flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#727783]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#f0f3ff] border border-[#c1c6d4] rounded-lg pl-12 pr-4 py-3 text-sm focus:border-[#004e99] focus:ring-2 focus:ring-[#004e99]/20 transition-all outline-none text-[#111c2d]"
                placeholder="Search by job title"
              />
            </div>
            <div className="relative flex-grow md:w-1/3">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#727783]">
                location_on
              </span>
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                className="w-full bg-[#f0f3ff] border border-[#c1c6d4] rounded-lg pl-12 pr-4 py-3 text-sm focus:border-[#004e99] focus:ring-2 focus:ring-[#004e99]/20 transition-all outline-none text-[#111c2d]"
                placeholder="Location"
              />
            </div>
            <button 
              onClick={() => handleOpenModal()} 
              className="bg-[#004e99] hover:bg-[#0a66c2] text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 whitespace-nowrap shadow-sm"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              Post Job
            </button>
          </div>

          {/* Сортировка и мета-информация */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#111c2d]">{filteredAndSortedJobs.length} Jobs found</h1>
              <p className="text-sm text-[#414752]">Based on your active filters & search</p>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#414752]">Sort by:</span>
              <div className="flex bg-[#e7eeff] rounded-lg p-1">
                {['Newest', 'Relevance', 'Match Score'].map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setSortBy(tab)}
                    className={`px-4 py-1 text-sm font-semibold rounded-md transition-all ${
                      sortBy === tab 
                        ? 'bg-white shadow-sm text-[#004e99]' 
                        : 'text-[#111c2d] hover:bg-[#d8e3fb]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Список карточек вакансий */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="bg-white border border-[#c1c6d4] rounded-xl p-12 text-center text-[#414752]">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#004e99] border-t-transparent mx-auto"></div>
                <p className="text-lg font-medium mt-4">Loading jobs...</p>
              </div>
            ) : filteredAndSortedJobs.length === 0 ? (
              <div className="bg-white border border-[#c1c6d4] rounded-xl p-12 text-center text-[#414752]">
                <span className="material-symbols-outlined text-4xl mb-2">search_off</span>
                <p className="text-lg font-medium">No jobs found matching your criteria.</p>
                <button onClick={handleClearAll} className="mt-4 text-[#004e99] font-semibold underline">Reset all filters</button>
              </div>
            ) : (
              filteredAndSortedJobs.slice(0, visibleCount).map((job) => (
                <article 
                  key={job.id} 
                  className="bg-white border border-[#c1c6d4] rounded-xl p-6 hover:shadow-md transition-shadow relative overflow-hidden group"
                >
                  {/* AI Shimmer полоска */}
                  {job.hasShimmer && (
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#712ae2] ai-shimmer"></div>
                  )}
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex gap-4">
                      <div className="w-16 h-16 rounded-xl bg-[#e7eeff] overflow-hidden flex-shrink-0 border border-[#c1c6d4]">
                        <img alt={`${job.company} Logo`} src={job.logo} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-[#111c2d] group-hover:text-[#004e99] transition-colors">
                          {job.title || 'No Title'}
                        </h3>
                        <p className="text-sm font-medium text-[#414752]">
                          {job.company ? `${job.company} • ` : ''}{job.location || 'Unknown Location'}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {job.salary && (
                            <span className="px-2 py-1 bg-[#e7eeff] text-[#414752] text-xs font-medium rounded">
                              {job.salary}
                            </span>
                          )}
                          {job.type && (
                            <span className="px-2 py-1 bg-[#e7eeff] text-[#414752] text-xs font-medium rounded">
                              {job.type}
                            </span>
                          )}
                          {job.tags.map(tag => (
                            <span key={tag} className="px-2 py-1 bg-[#e7eeff] text-[#414752] text-xs font-medium rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-end gap-4 w-full sm:w-auto justify-between sm:justify-start pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                      <div className="flex flex-col items-end">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 ${
                          job.matchScore >= 90 ? 'bg-[#eaddff] text-[#5a00c6]' : 'bg-[#d8e3fb] text-[#414752]'
                        }`}>
                          <span className="material-symbols-outlined text-[18px] font-fill">auto_awesome</span>
                          {job.matchScore}% Match
                        </span>
                        <span className="text-xs text-[#727783] mt-1">
                          {job.isNew ? 'New Opportunity' : `Updated ${job.postedTime}`}
                        </span>
                        
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => handleOpenModal(job)} className="text-[#004e99] text-xs hover:underline flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">edit</span> Edit
                          </button>
                          <button onClick={() => handleDeleteJob(job.id)} className="text-error text-xs hover:underline flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">delete</span> Delete
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 w-full sm:w-auto">
                        <button 
                          onClick={() => toggleSaveJob(job.id)}
                          className={`px-4 py-2 border rounded-lg font-semibold text-sm transition-colors ${
                            savedJobs.includes(job.id)
                              ? 'bg-green-50 border-green-500 text-green-600'
                              : 'border-[#004e99] text-[#004e99] hover:bg-[#d6e3ff]'
                          }`}
                        >
                          {savedJobs.includes(job.id) ? 'Saved' : 'Save'}
                        </button>
                        <button 
                          onClick={() => handleQuickApply(job)}
                          disabled={appliedJobs.includes(job.id)}
                          className={`${appliedJobs.includes(job.id) ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-[#004e99] hover:bg-[#0a66c2] text-white'} px-5 py-2 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap`}
                        >
                          {appliedJobs.includes(job.id) ? 'Applied' : 'Quick Apply'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            )}

            {/* Кнопка Показать еще / Пагинация */}
            {filteredAndSortedJobs.length > visibleCount && (
              <div className="flex justify-center py-6">
                <button 
                  onClick={() => setVisibleCount(prev => prev + 2)}
                  className="flex items-center gap-2 text-[#004e99] font-semibold hover:gap-4 transition-all"
                >
                  View more listings
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#d8e3fb] w-full py-12 mt-12">
        <div className="w-full px-6 max-w-[1280px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="col-span-2 md:col-span-1">
            <span className="text-xl font-bold text-[#111c2d] block mb-4">AIJob</span>
            <p className="text-sm text-[#414752] max-w-[200px]">
              The intelligent marketplace for high-tier talent and innovative organizations.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#111c2d] mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-[#414752]">
              <li><a className="hover:text-[#004e99]" href="#about">About Us</a></li>
              <li><a className="hover:text-[#004e99]" href="#careers">Careers</a></li>
              <li><a className="hover:text-[#004e99]" href="#press">Press</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#111c2d] mb-4">Solutions</h4>
            <ul className="space-y-2 text-sm text-[#414752]">
              <li><a className="hover:text-[#004e99]" href="#candidates">For Candidates</a></li>
              <li><a className="hover:text-[#004e99]" href="#employers">For Employers</a></li>
              <li><a className="hover:text-[#004e99]" href="#matching">AI Matching</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#111c2d] mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-[#414752]">
              <li><a className="hover:text-[#004e99]" href="#privacy">Privacy Policy</a></li>
              <li><a className="hover:text-[#004e99]" href="#terms">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="w-full px-6 max-w-[1280px] mx-auto border-t border-[#c1c6d4] mt-8 pt-6 flex justify-between items-center">
          <p className="text-xs text-[#414752]">© 2026 AIJob. All rights reserved.</p>
          <div className="flex gap-4 text-[#414752]">
            <span className="material-symbols-outlined cursor-pointer hover:text-[#004e99]">public</span>
            <span className="material-symbols-outlined cursor-pointer hover:text-[#004e99]">share</span>
          </div>
        </div>
      </footer>
      
      {/* CRUD Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#111c2d]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-[#e7eeff] flex justify-between items-center bg-[#f9f9ff]">
              <div>
                <h2 className="text-2xl font-bold text-[#111c2d]">{editingJob ? 'Edit Job Posting' : 'Post a New Job'}</h2>
                <p className="text-sm text-[#727783] mt-1">{editingJob ? 'Update the details of your open position' : 'Fill out the information below to find the best candidates'}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#e7eeff] text-[#414752] hover:text-[#004e99] transition-colors">
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-8 overflow-y-auto chat-scrollbar flex-grow bg-white">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Full Width Title */}
                <div className="md:col-span-2">
                  <label className="text-sm font-bold text-[#111c2d] block mb-2">Job Title <span className="text-error">*</span></label>
                  <input 
                    value={formData.title} 
                    onChange={e => setFormData({...formData, title: e.target.value})} 
                    className="w-full border border-[#c1c6d4] bg-[#f9f9ff] focus:bg-white rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#004e99]/20 focus:border-[#004e99] transition-all outline-none" 
                    placeholder="e.g. Senior Machine Learning Engineer"
                  />
                </div>

                {/* Left Column */}
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-bold text-[#111c2d] block mb-2">Location</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#727783] text-[20px]">location_on</span>
                      <input 
                        value={formData.location} 
                        onChange={e => setFormData({...formData, location: e.target.value})} 
                        className="w-full border border-[#c1c6d4] bg-[#f9f9ff] focus:bg-white rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-[#004e99]/20 focus:border-[#004e99] transition-all outline-none" 
                        placeholder="e.g. New York, Remote"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-[#111c2d] block mb-2">Employment Type</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#727783] text-[20px]">work</span>
                      <input 
                        value={formData.employmentType} 
                        onChange={e => setFormData({...formData, employmentType: e.target.value})} 
                        className="w-full border border-[#c1c6d4] bg-[#f9f9ff] focus:bg-white rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-[#004e99]/20 focus:border-[#004e99] transition-all outline-none" 
                        placeholder="e.g. Full-time, Contract"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-bold text-[#111c2d] block mb-2">Experience Level</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#727783] text-[20px]">trending_up</span>
                      <input 
                        value={formData.experienceLevel} 
                        onChange={e => setFormData({...formData, experienceLevel: e.target.value})} 
                        className="w-full border border-[#c1c6d4] bg-[#f9f9ff] focus:bg-white rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-[#004e99]/20 focus:border-[#004e99] transition-all outline-none" 
                        placeholder="e.g. Senior, Mid-Level"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-[#111c2d] block mb-2">Salary Range</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#727783] text-[20px]">payments</span>
                      <input 
                        value={formData.salary} 
                        onChange={e => setFormData({...formData, salary: e.target.value})} 
                        className="w-full border border-[#c1c6d4] bg-[#f9f9ff] focus:bg-white rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-[#004e99]/20 focus:border-[#004e99] transition-all outline-none" 
                        placeholder="e.g. $100k - $150k"
                      />
                    </div>
                  </div>
                </div>

                {/* Org ID (Usually hidden or auto-filled, but keeping for now) */}
                <div className="md:col-span-2">
                  <label className="text-sm font-bold text-[#111c2d] block mb-2">Organization ID</label>
                  <input 
                    type="number" 
                    value={formData.organizationId} 
                    onChange={e => setFormData({...formData, organizationId: parseInt(e.target.value) || 0})} 
                    className="w-full md:w-1/2 border border-[#c1c6d4] bg-[#f9f9ff] focus:bg-white rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#004e99]/20 focus:border-[#004e99] transition-all outline-none" 
                  />
                </div>

                {/* Full Width Description */}
                <div className="md:col-span-2">
                  <label className="text-sm font-bold text-[#111c2d] block mb-2">Job Description <span className="text-error">*</span></label>
                  <textarea 
                    rows={6} 
                    value={formData.description} 
                    onChange={e => setFormData({...formData, description: e.target.value})} 
                    className="w-full border border-[#c1c6d4] bg-[#f9f9ff] focus:bg-white rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#004e99]/20 focus:border-[#004e99] transition-all outline-none resize-y"
                    placeholder="Describe the responsibilities, requirements, and benefits..."
                  ></textarea>
                </div>

              </div>
            </div>
            
            {/* Modal Footer */}
            <div className="px-8 py-5 border-t border-[#e7eeff] bg-[#f9f9ff] flex justify-end gap-4 shrink-0">
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-[#414752] hover:bg-[#e7eeff] transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveJob} 
                className="px-8 py-2.5 bg-[#004e99] hover:bg-[#0a66c2] text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                disabled={!formData.title || !formData.description}
              >
                {editingJob ? 'Update Job' : 'Post Job'}
                <span className="material-symbols-outlined text-[18px]">send</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}