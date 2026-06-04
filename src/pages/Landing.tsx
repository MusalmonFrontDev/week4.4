import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { Bell, Search, MapPin, Sparkles, Users, LayoutDashboard, CheckCircle, Globe, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
 
export default function Landing() {
  const [scrolled, setScrolled] = useState(false);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="bg-background text-on-background font-body-md selection:bg-primary-container selection:text-on-primary-container min-h-screen">
      {/* Top Navigation */}
      <header className={`sticky top-0 z-50 flex justify-between items-center w-full px-lg max-w-container-max mx-auto bg-surface h-16 transition-shadow ${scrolled ? 'shadow-md' : 'shadow-sm'}`}>
        <div className="flex items-center gap-xl">
          <span className="text-headline-md font-headline-md font-bold text-primary">AIJob</span>
          <nav className="hidden md:flex gap-lg">
            <Link className="text-primary border-b-2 border-primary pb-1 font-label-md text-label-md hover:text-primary transition-colors" to="/feed">Feed</Link>
            <Link className="text-on-surface-variant font-label-md text-label-md hover:text-primary transition-colors" to="/jobs">Jobs</Link>
            <Link className="text-on-surface-variant font-label-md text-label-md hover:text-primary transition-colors" to="/network">Network</Link>
            <Link className="text-on-surface-variant font-label-md text-label-md hover:text-primary transition-colors" to="/messages">Messages</Link>
          </nav>
        </div>
        <div className="flex items-center gap-md">
          <Button variant="ghost" size="icon" className="text-on-surface-variant hover:text-primary transition-colors">
            <Bell className="w-5 h-5" />
          </Button>
          <Button variant="outline" size="icon" className="rounded-full overflow-hidden border-outline-variant text-on-surface-variant hover:text-primary hover:bg-surface-variant" asChild>
            <Link to={isAuthenticated ? "/feed" : "/login"}>
              {isAuthenticated ? (
                <img 
                  alt="User Profile" 
                  className="w-full h-full object-cover" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVSgLreOYQGsojaowInuX4U02Fnd4jf7BfQXrFe-qiqbmP49ucp-vZbyWSwYFfxa_9aBAnTUtuTr19weNdcdOlqcl8rJD5_9fl-L6Dpv7fkgl_VS2mN8z_9oNmuy19jri7VP0egnpmDPdhqOZHOB_HKtGNBBNTbViqWD9jmMFReyGskGzRdxvokYh3D8FxJEBg7gXdOTwDBpdg2pD9xadk1iC7D9GwexOisTfqq5uJgLFxGbSN2NF6bCpkb0cUEn94p6rwH63zd9Je" 
                />
              ) : (
                <User className="w-5 h-5" />
              )}
            </Link>
          </Button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-xxl pb-xxl px-lg bg-gradient-to-br from-surface to-surface-container-low">
          <div className="max-w-container-max mx-auto grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
            <div className="lg:col-span-7 space-y-lg">
              <h1 className="text-display-lg font-display-lg text-on-background">
                Find your next career milestone with <span className="text-primary">AI-powered</span> matching.
              </h1>
              <p className="text-body-lg font-body-lg text-on-surface-variant max-w-2xl">
                Leverage cutting-edge artificial intelligence to navigate the modern job market. We connect elite talent with organizations shaping the future of technology.
              </p>
              
              {/* Search Bar Widget */}
              <Card className="bg-surface p-sm rounded-xl shadow-lg border-outline-variant border">
                <div className="flex flex-col md:flex-row gap-sm">
                  <div className="flex-1 flex items-center px-md gap-sm border-b md:border-b-0 md:border-r border-outline-variant py-sm">
                    <Search className="text-outline w-5 h-5" />
                    <Input className="w-full bg-transparent border-none focus-visible:ring-0 shadow-none text-body-md font-body-md text-on-surface p-0" placeholder="Job title, keyword, or company" />
                  </div>
                  <div className="flex-1 flex items-center px-md gap-sm py-sm">
                    <MapPin className="text-outline w-5 h-5" />
                    <Input className="w-full bg-transparent border-none focus-visible:ring-0 shadow-none text-body-md font-body-md text-on-surface p-0" placeholder="Location or Remote" />
                  </div>
                  <Button className="bg-primary text-on-primary px-xl py-md rounded-lg font-label-md text-label-md hover:opacity-90 transition-all flex items-center justify-center gap-sm">
                    Search Jobs
                  </Button>
                </div>
              </Card>

              <div className="flex items-center gap-md text-label-sm font-label-sm text-on-surface-variant flex-wrap">
                <span>Popular:</span>
                <Link className="bg-surface-variant px-sm py-xs rounded hover:bg-primary-container hover:text-on-primary-container transition-colors" to="/jobs">Software Engineer</Link>
                <Link className="bg-surface-variant px-sm py-xs rounded hover:bg-primary-container hover:text-on-primary-container transition-colors" to="/jobs">Product Designer</Link>
                <Link className="bg-surface-variant px-sm py-xs rounded hover:bg-primary-container hover:text-on-primary-container transition-colors" to="/jobs">Data Scientist</Link>
              </div>
            </div>
            
            <div className="lg:col-span-5 relative hidden md:block">
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-secondary-fixed/30 rounded-full blur-3xl"></div>
              <div className="relative z-10 glass-panel p-lg rounded-3xl shadow-xl rotate-2 hover:rotate-0 transition-transform duration-500 border border-white/30">
                <img alt="Networking" className="rounded-xl object-cover aspect-video mb-md" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD29n73Hjb6aebRzprXJ_am9epjaOfv0mODj3lsrcauYa557chVrl89Z3-ZsRQ1mrj-4ycbWe9O74E77aLa3QraKl33Cc3QGH96SD4KjxjpLEgPwp2Heox4vXuBRKd_id-yqdpYb1hrXEi8uhLQHXbpyB2vn7mm4EfdqhNZreg4UeGcpisVWdzAobnnCOXuLCz7Ts6mqVSvuwArELu7-z4aCEOzGuwEgqt12yPTVTLKILf8jknbBQBCj-q9ZhazfwrqgrDg36CZkiIf"/>
                <div className="flex items-center gap-md mb-sm">
                  <div className="h-10 w-10 bg-tertiary rounded-lg flex items-center justify-center">
                    <Sparkles className="text-on-tertiary w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-label-md font-label-md text-on-surface">Smart Match Successful</p>
                    <p className="text-label-sm font-label-sm text-on-surface-variant">98% Correlation Score</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Features Section */}
        <section className="py-xxl px-lg max-w-container-max mx-auto">
          <div className="text-center mb-xl">
            <h2 className="text-headline-lg font-headline-lg text-on-background mb-md">Engineered for Excellence</h2>
            <p className="text-body-lg font-body-lg text-on-surface-variant max-w-2xl mx-auto">Our ecosystem provides specialized tools for both elite talent and forward-thinking organizations.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg h-auto md:h-[600px]">
            {/* Large Feature: AI Matching */}
            <Card className="md:col-span-2 bg-primary-container text-on-primary-container rounded-3xl border-none relative overflow-hidden group">
              <CardContent className="p-xl h-full flex flex-col justify-between relative z-10">
                <div>
                  <span className="bg-on-primary-container/20 text-on-primary-container px-md py-xs rounded-full text-label-sm font-label-sm mb-md inline-block">Advanced AI</span>
                  <h3 className="text-display-lg font-display-lg mb-md text-on-primary-container">Precision Job Matching</h3>
                  <p className="text-body-lg font-body-lg max-w-md opacity-90 text-on-primary-container">Our proprietary algorithms analyze thousands of data points to find roles that perfectly align with your skills, values, and career trajectory.</p>
                </div>
                <div className="mt-xl">
                  <Button className="bg-on-secondary text-primary px-xl py-md rounded-lg font-label-md text-label-md hover:bg-surface transition-all">Explore Matching</Button>
                </div>
              </CardContent>
            </Card>

            {/* Feature: Professional Networking */}
            <Card className="bg-surface-container rounded-3xl border-outline-variant flex flex-col justify-between group shadow-none">
              <CardContent className="p-lg h-full flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center mb-lg">
                    <Users className="text-on-secondary w-6 h-6" />
                  </div>
                  <h3 className="text-headline-md font-headline-md text-on-background mb-sm">Professional Networking</h3>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">Connect with industry leaders and like-minded professionals through our verified ecosystem.</p>
                </div>
                <div className="relative mt-lg">
                  <div className="flex -space-x-4">
                    <Avatar className="border-2 border-surface w-12 h-12">
                      <AvatarImage src="https://lh3.googleusercontent.com/aida-public/AB6AXuDzJfxRkZWjpMJPZwQYtjvAWDyjqIRK-nEYZgqFEb0NybtNujzPvKC8ci5_Cnusea3H7rafsj0nHYEEVycFA95G4PN5i1z_28JURHz0Iw8kx8vNSiZoaqXHGqxy8utENI3VcyfIjiQaM-2tkXlcxaz4mN-OCHW-VNd3uBl2hXoyQyF9gSU8la1Aw4O_wIw6NRWf8NcZn3CXnepoGGI20UIoXRXRWadYwyCxOW11mLcQYadOWe6ltTGjkAr3OyiYzarZ0A-_nKrwFkht" />
                      <AvatarFallback>U1</AvatarFallback>
                    </Avatar>
                    <Avatar className="border-2 border-surface w-12 h-12">
                      <AvatarImage src="https://lh3.googleusercontent.com/aida-public/AB6AXuCkX93esx5hlC05sf_kAFf_QJ4lnFEgFk8Gl-3yqz4kwxOkHolAISNYLO-xE465smavoJ45vU5pGu3p06jqKKbmWzErfbhOa_9zrciVSO6cpdmO4RzCn6kdXj3M_CaMNo7ita7OliWXoqibSXB22-lU8h9PParYCj-_gNz7FHQiNESmDFZQNmnO4b7QPLJZerfGqR6lRCKLPTOF6FYiL4jgpirIahwr5xhp1HUw811bkmUagjMhyftyGBcEXpX-lJ2npn1KfzC4fbQt" />
                      <AvatarFallback>U2</AvatarFallback>
                    </Avatar>
                    <Avatar className="border-2 border-surface w-12 h-12">
                      <AvatarImage src="https://lh3.googleusercontent.com/aida-public/AB6AXuBuZQf8owawVwyH-bexvlXWG2JUpKkZ9Uy4dv932eKag7yuKzw_okIIfb14lVOzBZP2s1dinXx1SSmCwed9XawdEYRfzXp89Bzst7MQJUCGiT4pQZjYkOfgCz1A8yCkik5Ni3xDccHEV04Dc66p1XttKRc18Kb_vBHV2vbm1FMkAtZABEkuDEkYqcFfGEGQuKrPjNNpHBZXkUjr5nzuDAtjwt1-afx46ndu4D8Fjt9exWF3hMaCKL2csaywW43Ur3Oyk9o5UiTnlPJO" />
                      <AvatarFallback>U3</AvatarFallback>
                    </Avatar>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feature: Organization Tools */}
            <Card className="bg-surface-container-highest rounded-3xl border-outline-variant flex flex-col justify-between overflow-hidden shadow-none">
              <CardContent className="p-lg h-full flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-tertiary rounded-xl flex items-center justify-center mb-lg">
                    <LayoutDashboard className="text-on-tertiary w-6 h-6" />
                  </div>
                  <h3 className="text-headline-md font-headline-md text-on-background mb-sm">Organization Tools</h3>
                  <p className="text-body-sm font-body-sm text-on-surface-variant">Comprehensive dashboard for hiring managers to track applications and talent pools.</p>
                </div>
                <div className="bg-surface p-md rounded-xl mt-lg shadow-sm">
                  <div className="h-2 w-full bg-surface-variant rounded-full mb-xs"></div>
                  <div className="h-2 w-2/3 bg-surface-variant rounded-full mb-xs"></div>
                  <div className="h-2 w-1/2 bg-primary-container rounded-full"></div>
                </div>
              </CardContent>
            </Card>

            {/* Feature: Growth Insights */}
            <Card className="md:col-span-2 bg-white rounded-3xl border-outline-variant shadow-none">
              <CardContent className="p-lg flex flex-col md:flex-row gap-lg items-center h-full">
                <div className="flex-1">
                  <h3 className="text-headline-md font-headline-md text-on-background mb-sm">Career Growth Insights</h3>
                  <p className="text-body-md font-body-md text-on-surface-variant mb-md">Receive data-driven recommendations on skills to acquire and paths to pursue based on market trends.</p>
                  <ul className="space-y-sm">
                    <li className="flex items-center gap-sm text-label-md font-label-md text-primary">
                      <CheckCircle className="w-5 h-5 text-primary" /> Skill Gap Analysis
                    </li>
                    <li className="flex items-center gap-sm text-label-md font-label-md text-primary">
                      <CheckCircle className="w-5 h-5 text-primary" /> Salary Benchmarking
                    </li>
                  </ul>
                </div>
                <div className="flex-1 bg-surface-container-low p-md rounded-xl w-full h-full flex items-center justify-center">
                  <img alt="Data Analytics" className="rounded-lg shadow-sm object-cover h-full max-h-[200px]" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtRsChJf4YZs65Vpql5LOYUxNvrreN7GGvxUyxe95DGBMy7i0rRuWOIYQzX3hGkIxPOM9xoQbubzmnlJxVplvUe7-djc2hneH7Uhd8HiqhxaKsNZwi0OgHQiDTGmZtG6Rihsd2f756mhp4I_H9O4XMtY9x7PlelZiVouXEsErAFBEKaoTmOOZDxt9T5_A0IchNMJaA69RGumjvn0GmZy307J8eyUGTjCEAfyDkK52uQ6p4AwiTmroaWxC1vHB-w3DZEGKJq89yzvxb"/>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-xxl px-lg">
          <div className="max-w-container-max mx-auto bg-inverse-surface rounded-[40px] p-xl md:p-xxl relative overflow-hidden text-center">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary to-transparent"></div>
            <div className="relative z-10 space-y-lg">
              <h2 className="text-display-lg font-display-lg text-inverse-on-surface">Ready to evolve your career?</h2>
              <p className="text-body-lg font-body-lg text-outline-variant max-w-2xl mx-auto">
                Whether you're a professional looking for your next challenge or an organization seeking world-class talent, we have the tools to help you succeed.
              </p>
              <div className="flex flex-col md:flex-row items-center justify-center gap-lg pt-md">
                <Button className="w-full md:w-auto bg-primary text-on-primary px-xxl py-xl rounded-xl font-headline-sm text-headline-sm hover:bg-primary/90 transition-transform hover:scale-105 h-auto">
                  Join as a Candidate
                </Button>
                <Button className="w-full md:w-auto bg-secondary text-on-secondary px-xxl py-xl rounded-xl font-headline-sm text-headline-sm hover:bg-secondary/90 transition-transform hover:scale-105 h-auto">
                  Register your Organization
                </Button>
              </div>
              <p className="text-label-sm font-label-sm text-outline-variant opacity-60">No credit card required. Start browsing jobs immediately.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-highest w-full py-xl">
        <div className="w-full px-lg max-w-container-max mx-auto grid grid-cols-2 md:grid-cols-4 gap-lg">
          <div className="col-span-2 md:col-span-1">
            <span className="text-headline-sm font-headline-sm font-bold text-on-surface block mb-md">AIJob</span>
            <p className="text-body-sm font-body-sm text-on-surface-variant max-w-xs">
              The next generation professional network powered by advanced artificial intelligence.
            </p>
          </div>
          <div className="space-y-sm">
            <h4 className="text-label-md font-label-md text-on-surface">Company</h4>
            <nav className="flex flex-col gap-xs">
              <Link className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary transition-colors" to="#">About Us</Link>
              <Link className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary transition-colors" to="#">Careers</Link>
              <Link className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary transition-colors" to="#">Contact</Link>
            </nav>
          </div>
          <div className="space-y-sm">
            <h4 className="text-label-md font-label-md text-on-surface">Solutions</h4>
            <nav className="flex flex-col gap-xs">
              <Link className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary transition-colors" to="#">For Candidates</Link>
              <Link className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary transition-colors" to="#">For Organizations</Link>
              <Link className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary transition-colors" to="#">AI Match Tool</Link>
            </nav>
          </div>
          <div className="space-y-sm">
            <h4 className="text-label-md font-label-md text-on-surface">Legal</h4>
            <nav className="flex flex-col gap-xs">
              <Link className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary transition-colors" to="#">Privacy Policy</Link>
              <Link className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary transition-colors" to="#">Terms of Service</Link>
              <Link className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary transition-colors" to="#">Cookie Policy</Link>
            </nav>
          </div>
        </div>
        <div className="max-w-container-max mx-auto px-lg mt-xl pt-lg border-t border-outline-variant flex justify-between items-center">
          <p className="text-label-sm font-label-sm text-on-surface-variant">© 2024 AIJob. All rights reserved.</p>
          <div className="flex gap-md">
            <Globe className="text-on-surface-variant cursor-pointer hover:text-primary w-5 h-5" />
          </div>
        </div>
      </footer>
    </div>
  );
}
