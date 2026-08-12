import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { authAPI } from '../services/api'

export default function Home({ user }) {
  const navigate = useNavigate()

  const handleConnect = () => {
    window.location.href = authAPI.githubAuthURL()
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar user={user} />

      <main>
        {/* Hero Section - Full Screen */}
        <section className="relative w-full h-screen bg-gradient-to-br from-[#eef2ff] via-white to-[#f0f9ff] flex items-center justify-center px-6">
          <div className="max-w-4xl w-full text-center">
            <div className="inline-flex rounded-full bg-[#eef2ff] px-4 py-2 text-sm font-semibold text-[#4f46e5] mb-8">
              FixOps for modern DevOps teams
            </div>
            <h1 className="text-5xl sm:text-6xl font-black tracking-tight text-slate-950 mb-6">
              Welcome to <span className="text-[#4f46e5]">Fix</span><span className="text-[#f97316]">Ops</span>
            </h1>
            <p className="text-lg sm:text-xl leading-8 text-slate-600 max-w-3xl mx-auto mb-12">
              Connect your GitHub repositories, automate your CI/CD pipelines, and manage your development operations with ease. FixOps helps your team ship faster while keeping workflows stable and secure.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <button
                onClick={handleConnect}
                className="inline-flex items-center justify-center gap-3 rounded-full bg-[#4f46e5] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-[#4f46e5]/20 transition duration-200 hover:bg-[#4338ca] hover:-translate-y-0.5"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
                Connect to GitHub
              </button>
              <a href="#about" className="rounded-full border-2 border-slate-300 bg-white px-8 py-4 text-base font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">
                Learn more
              </a>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="w-full flex items-center justify-center bg-white py-10 px-6">
          <div className="max-w-6xl w-full">
            <div className="text-center mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4f46e5] mb-3"></p>
              <h2 className="text-5xl font-bold tracking-tight text-slate-950 mb-4">About FixOps</h2>
              <p className="max-w-3xl mx-auto text-lg sm:text-xl leading-9 text-slate-600">
                FixOps is a modern platform designed to simplify and optimize your DevOps and CI/CD operations.
                We believe that managing pipelines shouldn't be complicated — it should be intelligent, automated, and reliable.
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full flex items-center justify-center bg-[#f8fbff] py-14 px-6">
          <div className="max-w-6xl w-full">
            <div className="text-center mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#4f46e5] mb-3">Key Features</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950">Everything you need to manage modern DevOps</h2>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: 'Pipeline Automation',
                  description: 'Automate your CI/CD pipelines and streamline your deployment process.',
                  icon: '⚡'
                },
                {
                  title: 'Configuration Management',
                  description: 'Manage operations with an intuitive dashboard and real-time updates.',
                  icon: '🔧'
                },
                {
                  title: 'Monitoring & Insights',
                  description: 'Track operations with comprehensive monitoring and analytics.',
                  icon: '📊'
                },
                {
                  title: 'Team Collaboration',
                  description: 'Collaborate with your team and manage permissions efficiently.',
                  icon: '🤝'
                }
              ].map((feature, idx) => (
                <div key={idx} className="floating-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-lg transition">
                  <div className="text-3xl mb-3">{feature.icon}</div>
                  <h3 className="text-lg font-semibold text-slate-950 mb-2">{feature.title}</h3>
                  <p className="text-xs leading-5 text-slate-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="w-full flex items-center justify-center bg-white py-14 px-6">
          <div className="max-w-6xl w-full">
            <div className="text-center mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#4f46e5] mb-3">Our Values</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950">What drives FixOps</h2>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  title: 'Simplicity',
                  description: 'We believe complex operations should have simple interfaces.',
                  icon: '✓'
                },
                {
                  title: 'Reliability',
                  description: 'Your operations deserve a platform you can trust completely.',
                  icon: '⚡'
                },
                {
                  title: 'Innovation',
                  description: 'We continuously evolve to meet modern DevOps needs.',
                  icon: '🔨'
                }
              ].map((value, idx) => (
                <div key={idx} className="floating-card rounded-2xl border border-slate-200 bg-[#f8fbff] p-6 text-center shadow-sm hover:shadow-lg transition">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#eef2ff] text-2xl">{value.icon}</div>
                  <h3 className="text-lg font-semibold text-slate-950 mb-2">{value.title}</h3>
                  <p className="text-xs leading-5 text-slate-600">{value.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-[#eef2ff] to-[#f0f9ff] py-20 px-6">
          <div className="max-w-6xl w-full">
            <div className="text-center mb-16">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#4f46e5] mb-3">Get in Touch</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 mb-4">Contact Us</h2>
              <p className="max-w-3xl mx-auto text-sm leading-6 text-slate-600">
                Have a question about FixOps? Our team is ready to help with onboarding, integrations, and support.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="floating-card rounded-2xl border border-white/80 bg-white p-8 shadow-lg">
                <h3 className="text-xl font-bold text-slate-950 mb-6">Contact Information</h3>
                <div className="space-y-6 text-slate-700">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#4f46e5] mb-1">Email</p>
                    <p className="text-sm">hello@fixops.io</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#4f46e5] mb-1">Phone</p>
                    <p className="text-sm">+1 (555) 123-4567</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#4f46e5] mb-1">Support</p>
                    <p className="text-sm">Monday - Friday, 9am - 5pm EST</p>
                  </div>
                </div>
              </div>
              <div className="floating-card rounded-2xl border border-white/80 bg-white p-8 shadow-lg">
                <h3 className="text-xl font-bold text-slate-950 mb-2">Send us a message</h3>
                <p className="text-xs text-slate-600 mb-6">We'll get back to you within 24 hours.</p>
                <form className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Full name</label>
                    <input type="text" placeholder="John Doe" className="w-full rounded-lg border border-slate-200 bg-[#f8fbff] px-4 py-3 text-sm outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Email address</label>
                    <input type="email" placeholder="john@example.com" className="w-full rounded-lg border border-slate-200 bg-[#f8fbff] px-4 py-3 text-sm outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
                    <textarea rows="4" placeholder="Tell us how we can help" className="w-full rounded-lg border border-slate-200 bg-[#f8fbff] px-4 py-3 text-sm outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10" />
                  </div>
                  <button type="button" className="w-full rounded-lg bg-[#4f46e5] px-6 py-3 text-base font-semibold text-white transition hover:bg-[#4338ca]">
                    Send message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
