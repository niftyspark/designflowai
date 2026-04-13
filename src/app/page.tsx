import Link from 'next/link';
import { ArrowRight, Sparkles, Palette, Zap, Clock } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">D</div>
          <span className="font-bold text-xl tracking-tight">DesignFlow AI</span>
        </div>
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors">Sign In</Link>
          <Link href="/dashboard" className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-full hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-8">
          <Sparkles size={14} />
          Autonomous Design Agent
        </div>
        <h1 className="text-6xl md:text-7xl font-extrabold text-gray-900 tracking-tight mb-8">
          Design at the speed of <span className="text-indigo-600">thought.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-xl text-gray-600 mb-12 leading-relaxed">
          The world's first autonomous design agent. Describe what you want, and watch as professional-grade designs are created in seconds.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/dashboard" className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center gap-2 group">
            Start Creating Now
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <button className="px-8 py-4 bg-white text-gray-900 font-bold rounded-2xl border border-gray-200 hover:bg-gray-50 transition-all">
            Watch Demo
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-12">
          <FeatureCard 
            icon={<Zap className="text-amber-500" />}
            title="Instant Generation"
            description="From social media posts to full presentations, get professional designs in seconds."
          />
          <FeatureCard 
            icon={<Palette className="text-indigo-500" />}
            title="Brand Intelligent"
            description="Learns your brand colors, fonts, and style to ensure every design is perfectly on-brand."
          />
          <FeatureCard 
            icon={<Clock className="text-emerald-500" />}
            title="Scheduled Tasks"
            description="Automate your marketing. Schedule recurring design tasks and delivery."
          />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}
