import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { useAuth } from "../context/AuthContext";
import { getTodaySummary } from "../services/meals";
import { getWeeklySummary } from "../services/workouts";
import {
  getMetrics,
  logMetric,
  getTodayMetricsSummary,
  getMetricsHistory,
} from "../services/metrics";
import { calculateBMI, getBMICategory } from "../utils/helpers";
import toast from "react-hot-toast";

const MACRO_COLORS = ["#01696f", "#d19900", "#da7101"];
const SURFACE = "#f9f8f5";
const SURFACE_DARK = "#201f1d";
const GRID = "#e6e4df";
const TEXT_MUTED = "#7a7974";

function formatDateLabel(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return String(dateStr || "");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }


function clampPercent(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function StatMiniCard({ label, value, sub, color = "#01696f" }) {
  return (
    <div className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4 border border-black/5 dark:border-white/5">
      <p className="text-xs text-[#7a7974] mb-1">{label}</p>
      <p className="text-lg font-bold tabular-nums" style={{ color }}>
        {value}
      </p>
      {sub ? <p className="text-xs text-[#7a7974] mt-1">{sub}</p> : null}
    </div>
  );
}

function KPICard({
  label,
  value,
  sub,
  color = "text-[#01696f]",
  icon,
  progress,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="card p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        {progress != null && (
          <span className="text-xs font-medium text-[#7a7974]">{progress}%</span>
        )}
      </div>

      <p className={`text-2xl font-bold ${color} tabular-nums`}>{value}</p>
      <p className="text-xs font-medium text-[#28251d] dark:text-[#cdccca] mt-0.5">
        {label}
      </p>

      {sub && <p className="text-xs text-[#7a7974] mt-1">{sub}</p>}

      {progress != null && (
        <div className="mt-3 h-1.5 rounded-full bg-[#e6e4df] dark:bg-[#2d2c2a] overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="h-full rounded-full bg-[#01696f]"
          />
        </div>
      )}
    </motion.div>
  );
}

function CustomTooltip({ active, payload, label, formatterSuffix = "" }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-black/5 dark:border-white/10 bg-white dark:bg-[#171614] px-3 py-2 shadow-lg">
      {label ? (
        <p className="text-xs font-semibold text-[#28251d] dark:text-[#cdccca] mb-1">
          {label}
        </p>
      ) : null}
      <div className="space-y-1">
        {payload.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4 text-xs">
            <span style={{ color: item.color || item.fill }}>{item.name}</span>
            <span className="font-semibold text-[#28251d] dark:text-[#cdccca]">
              {Number(item.value).toFixed(0)}
              {formatterSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MacroProgress({ label, consumed, target, color }) {
  const progress = clampPercent(target ? (consumed / target) * 100 : 0);

  return (
    <div className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4 border border-black/5 dark:border-white/5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-[#7a7974] tabular-nums">
          {Math.round(consumed)}g / {Math.round(target || 0)}g
        </p>
      </div>

      <div className="h-2 rounded-full bg-[#e6e4df] dark:bg-[#2d2c2a] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${progress}%`, backgroundColor: color }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-[#7a7974]">
        <span>{progress}% reached</span>
        <span>{Math.max(0, Math.round((target || 0) - consumed))}g left</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const [todayMeals, setTodayMeals] = useState(null);
  const [weekWorkouts, setWeekWorkouts] = useState(null);
  const [metrics, setMetrics] = useState([]);
  const [todayMetrics, setTodayMetrics] = useState(null);
  const [waterHistory, setWaterHistory] = useState([]);
  const [waterLog, setWaterLog] = useState(0);
  const [loadingWater, setLoadingWater] = useState(false);

  const loadDashboardData = async () => {
  try {
    const [
      mealsRes,
      workoutsRes,
      metricsRes,
      todayMetricsRes,
      historyRes,
    ] = await Promise.all([
      getTodaySummary().catch(() => ({ data: null })),
      getWeeklySummary().catch(() => ({ data: null })),
      getMetrics().catch(() => ({ data: [] })),
      getTodayMetricsSummary().catch(() => ({ data: null })),
      getMetricsHistory(7).catch(() => ({ data: [] })),
    ]);

    const normalizedHistory = Array.isArray(historyRes?.data)
      ? historyRes.data
      : historyRes?.data
      ? [historyRes.data]
      : [];

    setTodayMeals(mealsRes?.data || null);
    setWeekWorkouts(workoutsRes?.data || null);
    setMetrics(metricsRes?.data || []);
    setTodayMetrics(todayMetricsRes?.data || null);
    setWaterHistory(normalizedHistory);
    setWaterLog(todayMetricsRes?.data?.water_intake_ml || 0);
  } catch (error) {
    console.error(error);
  }
};

useEffect(() => {
  loadDashboardData();
}, []);

  const bmi =
    user?.weight_kg && user?.height_cm
      ? calculateBMI(user.weight_kg, user.height_cm)
      : null;

  const bmiCat = bmi ? getBMICategory(bmi) : null;

  const nutritionTargets =
    todayMeals?.nutrition_targets || {
      required_calories: user?.daily_calorie_goal || 2000,
      required_protein_g: 0,
      required_carbs_g: 0,
      required_fats_g: 0,
      required_fiber_g: 0,
    };

  const calorieGoal = nutritionTargets?.required_calories || user?.daily_calorie_goal || 2000;
  const waterGoal = user?.daily_water_goal_ml || 2500;
  const calorieConsumed = todayMeals?.total_calories || 0;
  const fiberConsumed = todayMeals?.total_fiber_g || 0;

  const calorieProgress = clampPercent((calorieConsumed / calorieGoal) * 100);
  const waterProgress = clampPercent((waterLog / waterGoal) * 100);
  const fiberProgress = clampPercent(
    (fiberConsumed / (nutritionTargets?.required_fiber_g || 1)) * 100
  );

  const macroData = useMemo(() => {
    const protein = Math.round(todayMeals?.total_protein_g || 0);
    const carbs = Math.round(todayMeals?.total_carbs_g || 0);
    const fats = Math.round(todayMeals?.total_fats_g || 0);

    return [
      { name: "Protein", value: protein },
      { name: "Carbs", value: carbs },
      { name: "Fats", value: fats },
    ].filter((d) => d.value > 0);
  }, [todayMeals]);

  const targetVsActualData = useMemo(
    () => [
      {
        name: "Protein",
        consumed: Math.round(todayMeals?.total_protein_g || 0),
        target: Math.round(nutritionTargets?.required_protein_g || 0),
      },
      {
        name: "Carbs",
        consumed: Math.round(todayMeals?.total_carbs_g || 0),
        target: Math.round(nutritionTargets?.required_carbs_g || 0),
      },
      {
        name: "Fats",
        consumed: Math.round(todayMeals?.total_fats_g || 0),
        target: Math.round(nutritionTargets?.required_fats_g || 0),
      },
      {
        name: "Fibre",
        consumed: Math.round(todayMeals?.total_fiber_g || 0),
        target: Math.round(nutritionTargets?.required_fiber_g || 0),
      },
    ],
    [todayMeals, nutritionTargets]
  );

const weightHistory = waterHistory
  .filter((d) => d.latest_weight_kg != null)
  .map((d) => ({
    rawDate: d.date,
    day: formatDateLabel(d.date),
    weight: Number(d.latest_weight_kg),
  }))
  .filter((d) => Number.isFinite(d.weight))
  .sort((a, b) => new Date(a.rawDate) - new Date(b.rawDate));


  const hydrationChartData = waterHistory
    .slice()
    .reverse()
    .map((d) => ({
      day: formatDateLabel(d.date),
      water_l: Number(((d.water_intake_ml || 0) / 1000).toFixed(2)),
    }));

  const weeklyWorkoutChartData = weekWorkouts?.days?.length
    ? weekWorkouts.days.map((d) => ({
        day: d.day,
        calories: Math.round(d.calories_burned || 0),
      }))
    : [];

  const logWater = async (amount) => {
    setLoadingWater(true);

    try {
      await logMetric({
        water_intake_ml: amount,
        logged_at: new Date().toISOString(),
      });

      const [todayRes, historyRes, metricsRes] = await Promise.all([
        getTodayMetricsSummary(),
        getMetricsHistory(7),
        getMetrics(),
      ]);

      setTodayMetrics(todayRes.data || null);
      setWaterLog(todayRes.data?.water_intake_ml || 0);
      setWaterHistory(historyRes.data || []);
      setMetrics(metricsRes.data || []);

      toast.success(`+${amount}ml water logged! 💧`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to log water");
    } finally {
      setLoadingWater(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#28251d] dark:text-[#cdccca]">
            Good morning, {user?.full_name?.split(" ")[0] || "there"} 👋
          </h1>
          <p className="text-sm text-[#7a7974] mt-1">
            Here’s your health overview, nutrition progress, and wellness activity for today.
          </p>
        </div>

        <div className="rounded-2xl px-4 py-3 bg-[#f3f0ec] dark:bg-[#22211f] border border-black/5 dark:border-white/5">
          <p className="text-xs text-[#7a7974]">Primary goal</p>
          <p className="text-sm font-semibold text-[#01696f] capitalize">
            {(user?.fitness_goal || "maintenance").replace("_", " ")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard
          icon="🔥"
          label="Calories Today"
          color="text-[#da7101]"
          value={`${Math.round(calorieConsumed)} kcal`}
          sub={`Target: ${Math.round(calorieGoal)} kcal`}
          progress={calorieProgress}
        />

        <KPICard
          icon="⚖️"
          label="BMI"
          color={bmiCat?.color || "text-[#7a7974]"}
          value={bmi || todayMetrics?.latest_bmi || "--"}
          sub={bmiCat?.label || "Set height & weight"}
        />

        <KPICard
          icon="💧"
          label="Water Intake"
          color="text-[#006494]"
          value={`${(waterLog / 1000).toFixed(1)}L`}
          sub={`Goal: ${(waterGoal / 1000).toFixed(1)}L`}
          progress={waterProgress}
        />

        <KPICard
          icon="🏋️"
          label="Workouts This Week"
          color="text-[#437a22]"
          value={weekWorkouts?.workout_count || 0}
          sub={`${Math.round(weekWorkouts?.total_calories_burned || 0)} kcal burned`}
        />
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-base">Daily Nutrition Targets</h3>
            <p className="text-xs text-[#7a7974] mt-1">
              Personalized intake targets based on your profile and goal.
            </p>
          </div>
          <div className="text-xs text-[#7a7974]">
            Goal: <span className="capitalize text-[#28251d] dark:text-[#cdccca]">
              {(user?.fitness_goal || "maintenance").replace("_", " ")}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <StatMiniCard
            label="Calories"
            value={`${Math.round(nutritionTargets?.required_calories || 0)} kcal`}
            color="#da7101"
          />
          <StatMiniCard
            label="Protein"
            value={`${Math.round(nutritionTargets?.required_protein_g || 0)}g`}
            color="#01696f"
          />
          <StatMiniCard
            label="Carbs"
            value={`${Math.round(nutritionTargets?.required_carbs_g || 0)}g`}
            color="#d19900"
          />
          <StatMiniCard
            label="Fats"
            value={`${Math.round(nutritionTargets?.required_fats_g || 0)}g`}
            color="#da7101"
          />
          <StatMiniCard
            label="Fibre"
            value={`${Math.round(nutritionTargets?.required_fiber_g || 0)}g`}
            color="#437a22"
          />
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-4">
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-base">Macro Target vs Consumed</h3>
              <p className="text-xs text-[#7a7974] mt-1">
                Compare your intake against today’s recommended targets.
              </p>
            </div>
          </div>

          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={targetVsActualData} barCategoryGap={18}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip formatterSuffix="g" />} />
                <Legend />
                <Bar dataKey="target" fill="#d4d1ca" radius={[6, 6, 0, 0]} name="Target" />
                <Bar dataKey="consumed" fill="#01696f" radius={[6, 6, 0, 0]} name="Consumed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-base mb-4">Today’s Macro Split</h3>

          {macroData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={macroData}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    dataKey="value"
                    paddingAngle={4}
                  >
                    {macroData.map((_, i) => (
                      <Cell key={i} fill={MACRO_COLORS[i % MACRO_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip formatterSuffix="g" />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-3 gap-2 mt-2">
                {macroData.map((d, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-[#f9f8f5] dark:bg-[#201f1d] p-3 text-center"
                  >
                    <p
                      className="text-sm font-bold"
                      style={{ color: MACRO_COLORS[i % MACRO_COLORS.length] }}
                    >
                      {d.value}g
                    </p>
                    <p className="text-xs text-[#7a7974] mt-1">{d.name}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-[#7a7974] text-sm">
              <p className="text-3xl mb-2">🍽️</p>
              <p>Log meals to see your macro distribution.</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-4">
        <div className="card p-5 xl:col-span-2">
          <h3 className="font-semibold text-base mb-4">Daily Intake Progress</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <MacroProgress
              label="Protein"
              consumed={todayMeals?.total_protein_g || 0}
              target={nutritionTargets?.required_protein_g || 0}
              color="#01696f"
            />
            <MacroProgress
              label="Carbs"
              consumed={todayMeals?.total_carbs_g || 0}
              target={nutritionTargets?.required_carbs_g || 0}
              color="#d19900"
            />
            <MacroProgress
              label="Fats"
              consumed={todayMeals?.total_fats_g || 0}
              target={nutritionTargets?.required_fats_g || 0}
              color="#da7101"
            />
            <MacroProgress
              label="Fibre"
              consumed={todayMeals?.total_fiber_g || 0}
              target={nutritionTargets?.required_fiber_g || 0}
              color="#437a22"
            />
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-base mb-4">Quick Wellness Snapshot</h3>

          <div className="space-y-3">
            <div className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold">Calories</p>
                <p className="text-xs text-[#7a7974]">{calorieProgress}%</p>
              </div>
              <p className="text-xs text-[#7a7974] mb-2">
                {Math.round(calorieConsumed)} / {Math.round(calorieGoal)} kcal
              </p>
              <div className="h-2 rounded-full bg-[#e6e4df] dark:bg-[#2d2c2a] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#da7101]"
                  style={{ width: `${calorieProgress}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold">Water</p>
                <p className="text-xs text-[#7a7974]">{waterProgress}%</p>
              </div>
              <p className="text-xs text-[#7a7974] mb-2">
                {(waterLog / 1000).toFixed(2)} / {(waterGoal / 1000).toFixed(1)} L
              </p>
              <div className="h-2 rounded-full bg-[#e6e4df] dark:bg-[#2d2c2a] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#006494]"
                  style={{ width: `${waterProgress}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold">Fibre</p>
                <p className="text-xs text-[#7a7974]">{fiberProgress}%</p>
              </div>
              <p className="text-xs text-[#7a7974] mb-2">
                {Math.round(fiberConsumed)} / {Math.round(nutritionTargets?.required_fiber_g || 0)} g
              </p>
              <div className="h-2 rounded-full bg-[#e6e4df] dark:bg-[#2d2c2a] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#437a22]"
                  style={{ width: `${fiberProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-base mb-4">Hydration Trend</h3>

          {hydrationChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={hydrationChartData}>
                <defs>
                  <linearGradient id="hydrationFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#006494" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#006494" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip formatterSuffix="L" />} />
                <Area
                  type="monotone"
                  dataKey="water_l"
                  stroke="#006494"
                  strokeWidth={2.5}
                  fill="url(#hydrationFill)"
                  name="Water"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-[#7a7974] py-12 text-center">
              Log water for a few days to unlock your hydration trend.
            </p>
          )}
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-base mb-4">Weight Trend</h3>

          {weightHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={weightHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip formatterSuffix=" kg" />} />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#01696f"
                  strokeWidth={3}
                  dot={{ fill: "#01696f", r: 3 }}
                  activeDot={{ r: 5 }}
                  name="Weight"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-[#7a7974] py-12 text-center">
              Log weight entries to visualize your progress.
            </p>
          )}
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-4">
        <div className="card p-5 xl:col-span-2">
          <h3 className="font-semibold text-base mb-4">Workout Burn Overview</h3>

          {weeklyWorkoutChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weeklyWorkoutChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip formatterSuffix=" kcal" />} />
                <Bar dataKey="calories" fill="#437a22" radius={[8, 8, 0, 0]} name="Calories burned" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-[#7a7974] py-12 text-center">
              Complete workouts this week to see burn analytics.
            </p>
          )}
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-base mb-4">Your Progress 🏆</h3>

          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f9f8f5] dark:bg-[#201f1d]">
              <span className="text-2xl">🔥</span>
              <div>
                <p className="font-bold text-[#da7101]">
                  {user?.streak_days || 0} Day Streak
                </p>
                <p className="text-xs text-[#7a7974]">Consistency builds results.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f9f8f5] dark:bg-[#201f1d]">
              <span className="text-2xl">⭐</span>
              <div>
                <p className="font-bold text-[#d19900]">
                  {user?.total_points || 0} Points
                </p>
                <p className="text-xs text-[#7a7974]">+5 per meal · +10 per workout</p>
              </div>
            </div>

            {(user?.badges || []).length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {user.badges.map((b, i) => (
                  <span key={i} className="badge bg-[#cedcd8] text-[#01696f]">
                    {b}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#7a7974] text-center py-2">
                Log meals and workouts to earn badges.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-base mb-4">Hydration Tracker 💧</h3>

          <div className="text-center mb-4">
            <p className="text-3xl font-bold text-[#006494] tabular-nums">
              {(waterLog / 1000).toFixed(2)}L
            </p>
            <p className="text-xs text-[#7a7974]">
              of {(waterGoal / 1000).toFixed(1)}L daily goal
            </p>
          </div>

          <div className="h-2 rounded-full bg-[#e6e4df] dark:bg-[#2d2c2a] mb-4 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${waterProgress}%` }}
              transition={{ duration: 0.8 }}
              className="h-full rounded-full bg-[#006494]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[150, 250, 500].map((ml) => (
              <button
                key={ml}
                onClick={() => logWater(ml)}
                disabled={loadingWater}
                className="py-2.5 text-xs rounded-xl bg-[#f3f0ec] dark:bg-[#22211f] hover:bg-[#cedcd8] dark:hover:bg-[#313b3b] text-[#006494] font-medium transition-colors disabled:opacity-60"
              >
                +{ml}ml
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-base mb-4">Recent Water Log</h3>

          {waterHistory.length > 0 ? (
            <div className="space-y-2">
              {waterHistory.map((day) => (
                <div
                  key={day.date}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#f9f8f5] dark:bg-[#201f1d]"
                >
                  <div>
                    <p className="text-sm font-medium text-[#28251d] dark:text-[#cdccca]">
                      {formatDateLabel(day.date)}
                    </p>
                    <p className="text-xs text-[#7a7974]">
                      {day.entry_count} metric entr{day.entry_count === 1 ? "y" : "ies"}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-[#006494]">
                      {((day.water_intake_ml || 0) / 1000).toFixed(2)}L
                    </p>
                    {day.latest_weight_kg != null && (
                      <p className="text-xs text-[#7a7974]">
                        {day.latest_weight_kg} kg
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#7a7974] py-10 text-center">
              No previous water logs yet.
            </p>
          )}
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-base mb-3">Log Today’s Weight</h3>
        <QuickWeightLog onLogged={loadDashboardData} />
      </div>
    </div>
  );
}

function QuickWeightLog({ onLogged }) {
  const [weight, setWeight] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLog = async () => {
    if (!weight) return;

    setLoading(true);
    try {
      await logMetric({
        weight_kg: +weight,
        logged_at: new Date().toISOString(),
      });

      toast.success(`Weight ${weight}kg logged! ⚖️`);
      setWeight("");
      onLogged?.();
    } catch {
      toast.error("Failed to log weight");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-3 max-w-xs">
      <input
        type="number"
        className="input"
        placeholder="e.g. 70.5 kg"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
      />
      <button
        onClick={handleLog}
        disabled={loading || !weight}
        className="btn-primary whitespace-nowrap"
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          "Log"
        )}
      </button>
    </div>
  );
}