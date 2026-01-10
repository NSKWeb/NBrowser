import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, Shield, Layers, Globe, Cpu, Lock } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">Nika</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-dark-300 hover:text-dark-100 transition-colors">
                Sign In
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 mb-8 animate-fade-in">
            <Zap className="w-4 h-4 text-accent-400" />
            <span className="text-sm text-primary-300">Next Generation Browser Automation</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-slide-up">
            <span className="text-dark-100">Control Your</span>
            <br />
            <span className="gradient-text">Digital Identity</span>
          </h1>
          
          <p className="text-xl text-dark-300 max-w-2xl mx-auto mb-10 animate-slide-up">
            Create unique browser profiles, automate complex workflows, and scale your operations with our enterprise-grade browser automation platform.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up">
            <Link href="/register">
              <Button variant="primary" size="lg" className="gap-2">
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="secondary" size="lg">
                Explore Features
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mt-16 animate-fade-in">
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text">10K+</div>
              <div className="text-sm text-dark-400">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text">50M+</div>
              <div className="text-sm text-dark-400">Profiles Created</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text">99.9%</div>
              <div className="text-sm text-dark-400">Uptime SLA</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to Scale
            </h2>
            <p className="text-dark-400 max-w-2xl mx-auto">
              Powerful features designed for developers, marketers, and automation engineers.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature Cards */}
            <div className="card-hover group">
              <div className="w-12 h-12 rounded-lg bg-gradient-primary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Layers className="w-6 h-6 text-primary-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Profile Management</h3>
              <p className="text-dark-400 text-sm">
                Create unlimited browser profiles with unique fingerprints. Each profile is completely isolated.
              </p>
            </div>

            <div className="card-hover group">
              <div className="w-12 h-12 rounded-lg bg-accent-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Cpu className="w-6 h-6 text-accent-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Smart Fingerprinting</h3>
              <p className="text-dark-400 text-sm">
                Advanced fingerprint randomization that passes even the strictest bot detection systems.
              </p>
            </div>

            <div className="card-hover group">
              <div className="w-12 h-12 rounded-lg bg-emerald-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Visual Automation</h3>
              <p className="text-dark-400 text-sm">
                Record actions, build scripts, and automate complex workflows without writing code.
              </p>
            </div>

            <div className="card-hover group">
              <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Shield className="w-6 h-6 text-amber-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Proxy Integration</h3>
              <p className="text-dark-400 text-sm">
                Connect any proxy type including HTTP, SOCKS5, and residential proxies for each profile.
              </p>
            </div>

            <div className="card-hover group">
              <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Lock className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Secure & Private</h3>
              <p className="text-dark-400 text-sm">
                Enterprise-grade encryption, GDPR compliance, and self-hosted options available.
              </p>
            </div>

            <div className="card-hover group">
              <div className="w-12 h-12 rounded-lg bg-rose-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Globe className="w-6 h-6 text-rose-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Multi-Platform</h3>
              <p className="text-dark-400 text-sm">
                Desktop app for Windows, Mac, and Linux plus a powerful web dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="card bg-gradient-primary/10 border-primary-500/20 text-center py-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-dark-300 mb-8 max-w-xl mx-auto">
              Join thousands of developers and businesses who trust Nika Browser for their automation needs.
            </p>
            <Link href="/register">
              <Button variant="primary" size="lg" className="gap-2">
                Create Free Account
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-800 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">Nika</span>
            </div>
            <p className="text-dark-400 text-sm">
              © {new Date().getFullYear()} Nika Browser. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
