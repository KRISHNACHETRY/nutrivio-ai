import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { calculateBMI, getBMICategory, FITNESS_GOALS, DIETARY_PREFS, FITNESS_LEVELS } from "../utils/helpers";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    age: user?.age || "",
    height_cm: user?.height_cm || "",
    weight_kg: user?.weight_kg || "",
    target_weight_kg: user?.target_weight_kg || "",
    fitness_goal: user?.fitness_goal || "maintenance",
    dietary_preference: user?.dietary_preference || "non_veg",
    fitness_level: user?.fitness_level || "beginner",
    daily_calorie_goal: user?.daily_calorie_goal || 2000,
    daily_water_goal_ml: user?.daily_water_goal_ml || 2500,
    workout_days_per_week: user?.workout_days_per_week || 3,
  });
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const bmi = form.weight_kg && form.height_cm ? calculateBMI(+form.weight_kg, +form.height_cm) : null;
  const bmiCat = bmi ? getBMICategory(bmi) : null;

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, age: +form.age, height_cm: +form.height_cm, weight_kg: +form.weight_kg, target_weight_kg: +form.target_weight_kg };
      const res = await api.put("/api/users/me", payload);
      updateUser(res.data);
      toast.success("Profile updated! ✅");
    } catch { toast.error("Failed to save profile"); }
    finally { setSaving(false); }
  };

  const handleDownloadReport = async () => {
    setDownloading(true);
    try {
      const res = await api.get("/api/reports/health-report", { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a"); a.href = url; a.download = "nutrivio-health-report.pdf"; a.click();
      URL.revokeObjectURL(url);
      toast.success("Report downloaded! 📄");
    } catch { toast.error("Report generation failed"); }
    finally { setDownloading(false); }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#28251d] dark:text-[#cdccca]">My Profile 👤</h1>
          <p className="text-sm text-[#7a7974]">Manage your health profile and goals</p>
        </div>
        <button onClick={handleDownloadReport} disabled={downloading} className="btn-secondary text-sm flex items-center gap-2">
          {downloading ? <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"/> : "📄"} Export Report
        </button>
      </div>

      {/* Profile card */}
      <div className="card p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#cedcd8] text-[#01696f] font-black text-xl flex items-center justify-center">
          {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <div>
          <p className="font-bold text-lg">{user?.full_name}</p>
          <p className="text-sm text-[#7a7974]">{user?.email}</p>
          <div className="flex gap-2 mt-1">
            <span className="badge bg-[#cedcd8] text-[#01696f] text-xs">🔥 {user?.streak_days||0} day streak</span>
            <span className="badge bg-[#e9e0c6] text-[#d19900] text-xs">⭐ {user?.total_points||0} pts</span>
          </div>
        </div>
        {bmi && (
          <div className="ml-auto text-center">
            <p className={`text-2xl font-black tabular-nums ${bmiCat?.color}`}>{bmi}</p>
            <p className="text-xs text-[#7a7974]">BMI · {bmiCat?.label}</p>
          </div>
        )}
      </div>

      {/* Form */}
      <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="card p-6 space-y-5">
        <h2 className="font-semibold">Personal Information</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1.5">Full Name</label>
            <input className="input" value={form.full_name} onChange={e => set("full_name", e.target.value)} />
          </div>
          <div><label className="block text-sm font-medium mb-1.5">Age</label><input type="number" className="input" value={form.age} onChange={e => set("age", e.target.value)} /></div>
          <div><label className="block text-sm font-medium mb-1.5">Height (cm)</label><input type="number" className="input" value={form.height_cm} onChange={e => set("height_cm", e.target.value)} /></div>
          <div><label className="block text-sm font-medium mb-1.5">Current Weight (kg)</label><input type="number" className="input" value={form.weight_kg} onChange={e => set("weight_kg", e.target.value)} /></div>
          <div><label className="block text-sm font-medium mb-1.5">Target Weight (kg)</label><input type="number" className="input" value={form.target_weight_kg} onChange={e => set("target_weight_kg", e.target.value)} /></div>
        </div>

        <hr className="border-[#d4d1ca] dark:border-[#393836]"/>
        <h2 className="font-semibold">Fitness & Nutrition Goals</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Fitness Goal</label>
            <select className="input" value={form.fitness_goal} onChange={e => set("fitness_goal", e.target.value)}>
              {FITNESS_GOALS.map(g => <option key={g} value={g}>{g.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Dietary Preference</label>
            <select className="input" value={form.dietary_preference} onChange={e => set("dietary_preference", e.target.value)}>
              {DIETARY_PREFS.map(d => <option key={d} value={d}>{d.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Fitness Level</label>
            <select className="input" value={form.fitness_level} onChange={e => set("fitness_level", e.target.value)}>
              {FITNESS_LEVELS.map(l => <option key={l} value={l}>{l.replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Workouts / Week</label>
            <input type="number" min={1} max={7} className="input" value={form.workout_days_per_week} onChange={e => set("workout_days_per_week", +e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Daily Calorie Goal (kcal)</label>
            <input type="number" className="input" value={form.daily_calorie_goal} onChange={e => set("daily_calorie_goal", +e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Daily Water Goal (ml)</label>
            <input type="number" className="input" value={form.daily_water_goal_ml} onChange={e => set("daily_water_goal_ml", +e.target.value)} />
          </div>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : "Save Changes ✓"}
        </button>
      </motion.div>
    </div>
  );
}
