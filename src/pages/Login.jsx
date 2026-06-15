import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email address";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Minimum 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success("Welcome back! 🎉");
      navigate("/app");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] dark:bg-[#171614] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="15" fill="#01696f" opacity="0.12"/><path d="M10 20 Q16 8 22 20" stroke="#01696f" strokeWidth="2.5" strokeLinecap="round" fill="none"/><circle cx="16" cy="14" r="3" fill="#01696f"/></svg>
            <span className="font-bold text-lg">Nutrivio AI</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#28251d] dark:text-[#cdccca]">Welcome back</h1>
          <p className="text-sm text-[#7a7974] mt-1">Sign in to your health dashboard</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input type="email" className={`input ${errors.email ? "border-red-400 focus:ring-red-400" : ""}`}
                placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <input type="password" className={`input ${errors.password ? "border-red-400 focus:ring-red-400" : ""}`}
                placeholder="••••••••" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>
            <div className="text-right">
              <a href="#" className="text-xs text-[#01696f] hover:underline">Forgot password?</a>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : "Sign In"}
            </button>
          </form>
          <p className="text-center text-sm text-[#7a7974] mt-6">
            Don't have an account? <Link to="/signup" className="text-[#01696f] font-medium hover:underline">Create one</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
