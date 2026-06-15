import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const features = [
  { icon: "🥗", title: "AI Meal Planning", desc: "Personalized meal recommendations based on your BMI, goals, and dietary preferences." },
  { icon: "🏋️", title: "Smart Workouts", desc: "Adaptive workout plans tailored to your fitness level and goals." },
  { icon: "📊", title: "Health Analytics", desc: "Track BMI, calories, macros, and progress with beautiful interactive charts." },
  { icon: "🤖", title: "AI Chatbot", desc: "24/7 nutrition & fitness coach powered by GPT-4o." },
  { icon: "💧", title: "Hydration Tracker", desc: "Smart water intake reminders to keep you optimally hydrated." },
  { icon: "🏆", title: "Gamification", desc: "Earn streaks, badges, and climb the leaderboard to stay motivated." },
];

const stats = [
  { value: "50K+", label: "Active Users" },
  { value: "2M+", label: "Meals Tracked" },
  { value: "98%", label: "Goal Achievement" },
  { value: "4.9★", label: "User Rating" },
];

const testimonials = [
  { name: "Priya Sharma", role: "Fitness Enthusiast", text: "Nutrivio AI completely transformed my diet. Lost 8kg in 3 months!", avatar: "PS" },
  { name: "Rahul Verma", role: "Software Engineer", text: "The AI chatbot answers all my nutrition questions instantly. Game changer!", avatar: "RV" },
  { name: "Ananya Singh", role: "Yoga Instructor", text: "Best nutrition tracking app I've used. The meal recommendations are spot on.", avatar: "AS" },
];

export default function Landing() {
  const { theme, toggle } = useTheme();
  return (
    <div className="min-h-screen bg-[#f7f6f2] dark:bg-[#171614] text-[#28251d] dark:text-[#cdccca]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-[#1c1b19]/80 backdrop-blur-md border-b border-[#d4d1ca] dark:border-[#393836]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="15" fill="#01696f" opacity="0.12"/>
              <path d="M10 20 Q16 8 22 20" stroke="#01696f" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <circle cx="16" cy="14" r="3" fill="#01696f"/>
            </svg>
            <span className="font-bold text-lg text-[#28251d] dark:text-[#cdccca]">Nutrivio AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#7a7974] dark:text-[#797876]">
            <a href="#features" className="hover:text-[#01696f] transition-colors">Features</a>
            <a href="#stats" className="hover:text-[#01696f] transition-colors">Stats</a>
            <a href="#testimonials" className="hover:text-[#01696f] transition-colors">Testimonials</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggle} className="p-2 rounded-lg hover:bg-[#f3f0ec] dark:hover:bg-[#22211f] transition-colors text-lg">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <Link to="/login" className="text-sm font-medium px-4 py-2 rounded-xl hover:bg-[#f3f0ec] dark:hover:bg-[#22211f] transition-colors">Log in</Link>
            <Link to="/signup" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#cedcd8] dark:bg-[#313b3b] text-[#01696f] text-xs font-semibold mb-6">
            ✨ AI-Powered Nutrition Platform
          </span>
          <h1 className="text-5xl md:text-7xl font-black text-[#28251d] dark:text-[#cdccca] leading-tight mb-6" style={{ fontFamily: "Cabinet Grotesk, Satoshi, sans-serif" }}>
            Your Intelligent<br />
            <span className="text-[#01696f]">Nutrition Coach</span>
          </h1>
          <p className="text-lg text-[#7a7974] dark:text-[#797876] max-w-2xl mx-auto mb-10 leading-relaxed">
            Track calories, get AI-powered meal & workout recommendations, monitor your BMI, and chat with your personal AI health assistant — all in one beautiful platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup" className="btn-primary text-base px-8 py-3 justify-center">
              Start Free Today →
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-3 text-center">
              View Dashboard Demo
            </Link>
          </div>
        </motion.div>

        {/* Dashboard preview mockup */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7 }}
          className="mt-16 rounded-2xl border border-[#d4d1ca] dark:border-[#393836] bg-white dark:bg-[#1c1b19] shadow-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-[#d4d1ca] dark:border-[#393836] bg-[#f9f8f5] dark:bg-[#201f1d]">
            <span className="w-3 h-3 rounded-full bg-red-400"/>
            <span className="w-3 h-3 rounded-full bg-yellow-400"/>
            <span className="w-3 h-3 rounded-full bg-green-400"/>
            <span className="ml-4 text-xs text-[#7a7974]">nutrivio.ai/app</span>
          </div>
          <div className="grid grid-cols-4 gap-3 p-6">
            {[{ label:"Calories Today", val:"1,840", sub:"/ 2,200 kcal", color:"text-[#01696f]" },
              { label:"BMI", val:"22.4", sub:"Normal range", color:"text-[#437a22]" },
              { label:"Water", val:"1.8L", sub:"/ 2.5L goal", color:"text-[#006494]" },
              { label:"Streak", val:"12 🔥", sub:"days active", color:"text-[#da7101]" }
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1 }}
                className="bg-[#f9f8f5] dark:bg-[#201f1d] rounded-xl p-4 text-left">
                <p className="text-xs text-[#7a7974] mb-1">{s.label}</p>
                <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
                <p className="text-xs text-[#bab9b4] mt-1">{s.sub}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section id="stats" className="bg-[#01696f] py-16">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
              <div className="text-4xl font-black mb-1">{s.value}</div>
              <div className="text-sm opacity-80">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-[#28251d] dark:text-[#cdccca] mb-4" style={{ fontFamily: "Cabinet Grotesk, Satoshi, sans-serif" }}>
            Everything you need to transform your health
          </h2>
          <p className="text-[#7a7974] dark:text-[#797876] max-w-xl mx-auto">Built for serious health-conscious individuals who want data-driven results.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
              className="card p-6 hover:border-[#01696f]/40 group">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-bold text-lg mb-2 group-hover:text-[#01696f] transition-colors">{f.title}</h3>
              <p className="text-sm text-[#7a7974] dark:text-[#797876] leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="bg-[#f3f0ec] dark:bg-[#1c1b19] py-24">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-4xl font-black text-center mb-16 text-[#28251d] dark:text-[#cdccca]" style={{ fontFamily: "Cabinet Grotesk, Satoshi, sans-serif" }}>Loved by health enthusiasts</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }} viewport={{ once: true }}
                className="card p-6">
                <p className="text-sm text-[#7a7974] dark:text-[#797876] leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#cedcd8] text-[#01696f] font-bold flex items-center justify-center text-sm">{t.avatar}</div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-[#7a7974]">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h2 className="text-4xl font-black text-[#28251d] dark:text-[#cdccca] mb-4" style={{ fontFamily: "Cabinet Grotesk, Satoshi, sans-serif" }}>
          Start your health journey today
        </h2>
        <p className="text-[#7a7974] mb-8">Join 50,000+ users already transforming their health with Nutrivio AI.</p>
        <Link to="/signup" className="btn-primary text-base px-10 py-4 inline-flex">Create Free Account →</Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#d4d1ca] dark:border-[#393836] py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="15" fill="#01696f" opacity="0.12"/><path d="M10 20 Q16 8 22 20" stroke="#01696f" strokeWidth="2.5" strokeLinecap="round" fill="none"/><circle cx="16" cy="14" r="3" fill="#01696f"/></svg>
            <span className="font-bold text-sm">Nutrivio AI</span>
          </div>
          <p className="text-xs text-[#7a7974]">© 2026 Nutrivio AI. Built by Krishna Chetry · Yelahanka, Karnataka, IN</p>
          <div className="flex gap-4 text-xs text-[#7a7974]">
            <a href="#" className="hover:text-[#01696f]">Privacy</a>
            <a href="#" className="hover:text-[#01696f]">Terms</a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#01696f]">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
