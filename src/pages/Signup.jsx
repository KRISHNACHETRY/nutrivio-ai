import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { FITNESS_GOALS, DIETARY_PREFS, FITNESS_LEVELS } from "../utils/helpers";

const steps = ["Account", "Body Metrics", "Goals"];

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "", email: "", password: "", age: "", height_cm: "", weight_kg: "",
    fitness_goal: "maintenance", dietary_preference: "non_veg", fitness_level: "beginner",
    daily_calorie_goal: 2000, daily_water_goal_ml: 2500, workout_days_per_week: 3,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await register({ ...form, age: +form.age, height_cm: +form.height_cm, weight_kg: +form.weight_kg });
      toast.success("Account created! Welcome to Nutrivio AI 🎉");
      navigate("/app");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Registration failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] dark:bg-[#171614] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="15" fill="#01696f" opacity="0.12"/><path d="M10 20 Q16 8 22 20" stroke="#01696f" strokeWidth="2.5" strokeLinecap="round" fill="none"/><circle cx="16" cy="14" r="3" fill="#01696f"/></svg>
            <span className="font-bold">Nutrivio AI</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#28251d] dark:text-[#cdccca]">Create your account</h1>
          <div className="flex items-center justify-center gap-2 mt-4">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${i <= step ? "bg-[#01696f] text-white" : "bg-[#e6e4df] dark:bg-[#2d2c2a] text-[#7a7974]"}`}>{i + 1}</div>
                {i < steps.length - 1 && <div className={`w-12 h-0.5 ${i < step ? "bg-[#01696f]" : "bg-[#e6e4df] dark:bg-[#2d2c2a]"}`}/>}
              </div>
            ))}
          </div>
        </div>

        <div className="card p-8">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-semibold mb-4">Account Details</h2>
              <div><label className="block text-sm font-medium mb-1.5">Full Name</label><input className="input" placeholder="Krishna Chetry" value={form.full_name} onChange={e => set("full_name", e.target.value)} /></div>
              <div><label className="block text-sm font-medium mb-1.5">Email</label><input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={e => set("email", e.target.value)} /></div>
              <div><label className="block text-sm font-medium mb-1.5">Password</label><input type="password" className="input" placeholder="Min. 8 characters" value={form.password} onChange={e => set("password", e.target.value)} /></div>
              <button onClick={() => setStep(1)} disabled={!form.full_name || !form.email || !form.password} className="btn-primary w-full justify-center mt-2">Continue →</button>
            </div>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-semibold mb-4">Body Metrics</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1.5">Age</label><input type="number" className="input" placeholder="25" value={form.age} onChange={e => set("age", e.target.value)} /></div>
                <div><label className="block text-sm font-medium mb-1.5">Height (cm)</label><input type="number" className="input" placeholder="170" value={form.height_cm} onChange={e => set("height_cm", e.target.value)} /></div>
                <div><label className="block text-sm font-medium mb-1.5">Weight (kg)</label><input type="number" className="input" placeholder="70" value={form.weight_kg} onChange={e => set("weight_kg", e.target.value)} /></div>
                <div><label className="block text-sm font-medium mb-1.5">Daily Calorie Goal</label><input type="number" className="input" placeholder="2000" value={form.daily_calorie_goal} onChange={e => set("daily_calorie_goal", +e.target.value)} /></div>
              </div>
              <div className="flex gap-3 mt-2">
                <button onClick={() => setStep(0)} className="btn-secondary flex-1">← Back</button>
                <button onClick={() => setStep(2)} className="btn-primary flex-1 justify-center">Continue →</button>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-semibold mb-4">Your Goals</h2>
              <div>
                <label className="block text-sm font-medium mb-1.5">Fitness Goal</label>
                <select className="input" value={form.fitness_goal} onChange={e => set("fitness_goal", e.target.value)}>
                  {FITNESS_GOALS.map(g => <option key={g} value={g}>{g.replace("_"," ").replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Dietary Preference</label>
                <select className="input" value={form.dietary_preference} onChange={e => set("dietary_preference", e.target.value)}>
                  {DIETARY_PREFS.map(d => <option key={d} value={d}>{d.replace("_"," ").replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Fitness Level</label>
                <select className="input" value={form.fitness_level} onChange={e => set("fitness_level", e.target.value)}>
                  {FITNESS_LEVELS.map(l => <option key={l} value={l}>{l.replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
                </select>
              </div>
              <div className="flex gap-3 mt-2">
                <button onClick={() => setStep(1)} className="btn-secondary flex-1">← Back</button>
                <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1 justify-center">
                  {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : "Create Account 🚀"}
                </button>
              </div>
            </div>
          )}
          <p className="text-center text-sm text-[#7a7974] mt-6">
            Already have an account? <Link to="/login" className="text-[#01696f] font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
