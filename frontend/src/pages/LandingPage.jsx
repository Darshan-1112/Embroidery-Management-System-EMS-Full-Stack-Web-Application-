import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

export default function LandingPage() {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white overflow-hidden relative">
      {/* Animated Background with Moving Gold Shadows - Full Page Coverage */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Large pulsing gold orbs - Reduced opacity */}
        <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-yellow-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-[800px] h-[800px] bg-yellow-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        
        {/* Moving gold shadows - Reduced opacity */}
        <div className="absolute top-1/4 -left-1/4 w-[1000px] h-[1000px] bg-yellow-500/12 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 -right-1/4 w-[900px] h-[900px] bg-yellow-400/12 rounded-full blur-3xl animate-float-delayed"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] bg-yellow-600/10 rounded-full blur-3xl animate-float-slow"></div>
        
        {/* Additional corner shadows - Reduced opacity */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-yellow-500/8 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-yellow-400/8 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '3s' }}></div>
        
        {/* Sweeping gold light effect - Reduced opacity */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-500/5 to-transparent animate-sweep"></div>
      </div>

      {/* Content with relative positioning to appear above shadows */}
      <div className="relative z-10">

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-gray-950/95 backdrop-blur-lg border-b border-gray-800/50 shadow-2xl' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center px-8 py-6">
          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <span className="text-2xl">🧵</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                EMS
              </h1>
              <p className="text-xs text-gray-500 uppercase tracking-wider">Embroidery Management</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/login')}
              className="text-gray-300 hover:text-white px-6 py-2 transition-colors font-medium"
            >
              Sign In
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-semibold px-6 py-3 rounded-lg transition-all shadow-lg hover:shadow-yellow-500/50 hover:scale-105"
            >
              Register →
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-8 pt-32 pb-20 text-center">
        <div className="inline-block bg-gradient-to-r from-gray-900 to-gray-800 border border-yellow-500/30 px-6 py-3 rounded-full mb-8 shadow-lg hover:shadow-yellow-500/20 transition-shadow">
          <span className="text-yellow-500 text-sm font-semibold">📊 INDUSTRIAL FACTORY MANAGEMENT</span>
        </div>
        
        <h1 className="text-5xl md:text-6xl font-black mb-8 leading-tight">
          <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            EMBROIDERY
          </span>
          <br />
          <span className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent animate-pulse">
            COMMAND
          </span>
          <br />
          <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            CENTER
          </span>
        </h1>
        
        <p className="text-lg md:text-xl text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed">
          Industrial-grade production management for embroidery factories. 
          <span className="text-yellow-500 font-semibold"> Track machines, jobs, inventory, billing</span> — all in one powerful platform.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
          <button 
            onClick={() => navigate('/login')}
            className="group bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-bold px-8 py-4 rounded-xl text-base transition-all shadow-2xl hover:shadow-yellow-500/50 hover:scale-105"
          >
            <span className="flex items-center justify-center gap-2">
              Start Free
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </span>
          </button>
          <button 
            onClick={() => navigate('/login')}
            className="bg-gray-800/50 hover:bg-gray-700/50 backdrop-blur-sm text-white font-semibold px-8 py-4 rounded-xl text-base transition-all border border-gray-700 hover:border-yellow-500/50 hover:shadow-lg"
          >
            Sign In to Dashboard
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto">
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6 hover:border-yellow-500/50 transition-all">
            <div className="text-3xl font-bold text-yellow-500 mb-2">100%</div>
            <div className="text-gray-400 text-sm">Uptime</div>
          </div>
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6 hover:border-yellow-500/50 transition-all">
            <div className="text-3xl font-bold text-yellow-500 mb-2">24/7</div>
            <div className="text-gray-400 text-sm">Support</div>
          </div>
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6 hover:border-yellow-500/50 transition-all">
            <div className="text-3xl font-bold text-yellow-500 mb-2">∞</div>
            <div className="text-gray-400 text-sm">Scalable</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative max-w-7xl mx-auto px-8 py-20">
        <div className="text-center mb-16">
          <div className="inline-block bg-yellow-500/10 border border-yellow-500/30 px-4 py-2 rounded-full mb-4">
            <span className="text-yellow-500 text-sm font-semibold">FEATURES</span>
          </div>
          <h2 className="text-4xl font-bold mb-4">EVERYTHING YOU NEED</h2>
          <p className="text-gray-400 text-lg">End-to-end embroidery factory management</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Machine Control */}
          <div className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-8 hover:border-yellow-500/50 transition-all hover:shadow-2xl hover:shadow-yellow-500/10 hover:-translate-y-2">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">⚙️</div>
            <h3 className="text-xl font-bold mb-3 text-white">Machine Control</h3>
            <p className="text-gray-400 leading-relaxed text-sm">
              Real-time monitoring of all embroidery machines, RPM, stitch counts and status tracking.
            </p>
          </div>

          {/* Job Orders */}
          <div className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-8 hover:border-yellow-500/50 transition-all hover:shadow-2xl hover:shadow-yellow-500/10 hover:-translate-y-2">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">📋</div>
            <h3 className="text-xl font-bold mb-3 text-white">Job Orders</h3>
            <p className="text-gray-400 leading-relaxed text-sm">
              Full lifecycle management from pending to completed with real-time progress tracking.
            </p>
          </div>

          {/* Thread Inventory */}
          <div className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-8 hover:border-yellow-500/50 transition-all hover:shadow-2xl hover:shadow-yellow-500/10 hover:-translate-y-2">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">🧵</div>
            <h3 className="text-xl font-bold mb-3 text-white">Thread Inventory</h3>
            <p className="text-gray-400 leading-relaxed text-sm">
              Smart stock alerts, auto-reorder signals and complete audit trail for all materials.
            </p>
          </div>

          {/* Billing Engine */}
          <div className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-8 hover:border-yellow-500/50 transition-all hover:shadow-2xl hover:shadow-yellow-500/10 hover:-translate-y-2">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">💳</div>
            <h3 className="text-xl font-bold mb-3 text-white">Billing Engine</h3>
            <p className="text-gray-400 leading-relaxed text-sm">
              Per-1000-stitch billing logic with one-click invoice generation and PDF download.
            </p>
          </div>

          {/* Employee Portal */}
          <div className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-8 hover:border-yellow-500/50 transition-all hover:shadow-2xl hover:shadow-yellow-500/10 hover:-translate-y-2">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">👥</div>
            <h3 className="text-xl font-bold mb-3 text-white">Employee Portal</h3>
            <p className="text-gray-400 leading-relaxed text-sm">
              Role-based access for operators and supervisors to submit daily shift logs securely.
            </p>
          </div>

          {/* Analytics */}
          <div className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-8 hover:border-yellow-500/50 transition-all hover:shadow-2xl hover:shadow-yellow-500/10 hover:-translate-y-2">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">📊</div>
            <h3 className="text-xl font-bold mb-3 text-white">Analytics</h3>
            <p className="text-gray-400 leading-relaxed text-sm">
              Production forecasting, machine performance charts, and client revenue reports.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="relative max-w-7xl mx-auto px-8 py-20">
        <div className="bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-sm border border-gray-800 rounded-3xl p-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose EMS?</h2>
            <p className="text-gray-400 text-base">Built for modern embroidery factories</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-start space-x-4">
              <div className="text-2xl">✅</div>
              <div>
                <h3 className="text-lg font-bold mb-2">Real-Time Monitoring</h3>
                <p className="text-gray-400 text-sm">Track every machine, every stitch, every second</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="text-2xl">✅</div>
              <div>
                <h3 className="text-lg font-bold mb-2">Automated Billing</h3>
                <p className="text-gray-400 text-sm">Generate invoices instantly with accurate calculations</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="text-2xl">✅</div>
              <div>
                <h3 className="text-lg font-bold mb-2">Role-Based Access</h3>
                <p className="text-gray-400 text-sm">Secure portals for admins, supervisors, and operators</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="text-2xl">✅</div>
              <div>
                <h3 className="text-lg font-bold mb-2">Cloud-Based</h3>
                <p className="text-gray-400 text-sm">Access from anywhere, anytime, any device</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative max-w-5xl mx-auto px-8 py-20 text-center">
        <div className="bg-gradient-to-r from-yellow-500/20 via-yellow-600/20 to-yellow-500/20 border border-yellow-500/30 rounded-3xl p-16 shadow-2xl hover:shadow-yellow-500/20 transition-shadow">
          <h2 className="text-4xl font-bold mb-6">Ready to Transform Your Factory?</h2>
          <p className="text-gray-300 mb-10 text-lg leading-relaxed max-w-2xl mx-auto">
            Join modern embroidery factories using EMS to boost productivity, reduce errors, and maximize profits
          </p>
          <button 
            onClick={() => navigate('/login')}
            className="group bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-bold px-10 py-5 rounded-xl text-lg transition-all shadow-2xl hover:shadow-yellow-500/50 hover:scale-105"
          >
            <span className="flex items-center justify-center gap-2">
              Get Started Now
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </span>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-gray-800 py-12 bg-gray-950/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center">
                <span className="text-xl">🧵</span>
              </div>
              <div>
                <h3 className="font-bold text-yellow-500">EMS</h3>
                <p className="text-xs text-gray-500">Embroidery Management System</p>
              </div>
            </div>
            <div className="text-gray-500 text-sm">
              © 2026 EMS. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
      </div>
    </div>
  )
}
