import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { getWorkouts, logWorkout, getWeeklySummary } from "../services/workouts";
import PushUpCounter from "../components/dashboard/workouts/PushUpCounter";

const QUICK_WORKOUTS = [
  {
    name: "Morning Run",
    muscle_groups: ["cardio"],
    total_duration_min: 30,
    total_calories_burned: 250,
    exercises: [{ exercise_name: "Jogging", duration_min: 30 }],
  },
  {
    name: "Push Day",
    muscle_groups: ["chest", "shoulders", "arms"],
    total_duration_min: 50,
    total_calories_burned: 220,
    exercises: [
      { exercise_name: "Push-Ups", sets: 4, reps: 15 },
      { exercise_name: "Shoulder Press", sets: 3, reps: 12 },
      { exercise_name: "Tricep Dips", sets: 3, reps: 12 },
    ],
  },
  {
    name: "Leg Day",
    muscle_groups: ["legs"],
    total_duration_min: 55,
    total_calories_burned: 310,
    exercises: [
      { exercise_name: "Squats", sets: 4, reps: 12 },
      { exercise_name: "Lunges", sets: 3, reps: 15 },
      { exercise_name: "Calf Raises", sets: 3, reps: 20 },
    ],
  },
  {
    name: "HIIT",
    muscle_groups: ["cardio", "full_body"],
    total_duration_min: 25,
    total_calories_burned: 320,
    exercises: [
      { exercise_name: "Burpees", sets: 4, reps: 15 },
      { exercise_name: "Jump Squats", sets: 4, reps: 20 },
    ],
  },
  {
    name: "Core & Abs",
    muscle_groups: ["core"],
    total_duration_min: 30,
    total_calories_burned: 150,
    exercises: [
      { exercise_name: "Plank", duration_min: 1 },
      { exercise_name: "Crunches", sets: 3, reps: 20 },
      { exercise_name: "Russian Twists", sets: 3, reps: 15 },
    ],
  },
  {
    name: "Full Body Strength",
    muscle_groups: ["full_body"],
    total_duration_min: 60,
    total_calories_burned: 350,
    exercises: [
      { exercise_name: "Deadlift", sets: 3, reps: 8 },
      { exercise_name: "Bench Press", sets: 3, reps: 10 },
      { exercise_name: "Pull-Ups", sets: 3, reps: 8 },
    ],
  },
];

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(null);
  const [showPushUpCounter, setShowPushUpCounter] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState(null);

  const refresh = async () => {
    try {
      const [w, s] = await Promise.all([getWorkouts(), getWeeklySummary()]);
      setWorkouts(w.data || []);
      setSummary(s.data || null);
    } catch {
      toast.error("Failed to load workouts");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const getWorkoutName = (w) => w?.workout_name || w?.name || "Workout";

  const getWorkoutExercises = (w) => {
    if (!w) return [];
    if (Array.isArray(w.exercises)) return w.exercises;
    if (Array.isArray(w.exercise_list)) return w.exercise_list;
    if (Array.isArray(w.workout_plan)) return w.workout_plan;
    if (Array.isArray(w.program_exercises)) return w.program_exercises;
    if (Array.isArray(w.details?.exercises)) return w.details.exercises;
    return [];
  };

  const renderExerciseMeta = (exercise) => {
    const parts = [
      exercise?.sets ? `${exercise.sets} sets` : null,
      exercise?.reps ? `${exercise.reps} reps` : null,
      exercise?.duration_min ? `${exercise.duration_min} min` : null,
      exercise?.duration ? `${exercise.duration}` : null,
      exercise?.weight_kg ? `${exercise.weight_kg} kg` : null,
      exercise?.calories_burned ? `${exercise.calories_burned} kcal` : null,
      exercise?.rest_sec ? `${exercise.rest_sec}s rest` : null,
    ].filter(Boolean);

    return parts.length ? parts.join(" · ") : "No extra details";
  };

  const getExerciseName = (exercise) =>
    exercise?.exercise_name ||
    exercise?.name ||
    exercise?.title ||
    exercise?.movement ||
    "Exercise";

  const handleLog = async (w) => {
    setLoading(getWorkoutName(w));
    try {
      await logWorkout({
        workout_name: getWorkoutName(w),
        muscle_groups: w.muscle_groups || [],
        exercises: getWorkoutExercises(w),
        total_duration_min: w.total_duration_min,
        total_calories_burned: w.total_calories_burned,
        notes: w.notes || "",
        logged_at: new Date().toISOString(),
      });

      toast.success(`${getWorkoutName(w)} logged! 💪`);
      setSelectedWorkout(null);
      refresh();
    } catch (error) {
      console.error("Workout log error:", error?.response?.data || error);
      toast.error("Failed to log workout");
    } finally {
      setLoading(null);
    }
  };

  const handleSavePushUps = async (reps) => {
    try {
      setLoading("pushups");

      await logWorkout({
        name: "Push-Up Session",
        workout_name: "Push-Up Session",
        muscle_groups: ["chest", "arms", "shoulders"],
        total_duration_min: Math.max(1, Math.ceil(reps * 0.5)),
        total_calories_burned: Math.max(1, Math.ceil(reps * 0.5)),
        exercises: [
          {
            exercise_name: "Push-Ups",
            sets: 1,
            reps,
          },
        ],
        logged_at: new Date().toISOString(),
      });

      toast.success(`${reps} push-ups saved! 💪`);
      setShowPushUpCounter(false);
      await refresh();
    } catch (error) {
      console.error(error);
      toast.error("Failed to save push-ups");
    } finally {
      setLoading(null);
    }
  };

  const closeWorkoutModal = () => setSelectedWorkout(null);

  const selectedWorkoutExercises = getWorkoutExercises(selectedWorkout);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-[#28251d] dark:text-[#cdccca]">
            Workout Tracker 🏋️
          </h1>
          <p className="text-sm text-[#7a7974]">
            Log workouts and track your fitness progress
          </p>
        </div>

        <button
          onClick={() => setShowPushUpCounter(!showPushUpCounter)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#01696f] text-white text-sm font-semibold hover:bg-[#0c4e54] transition-colors shadow-sm"
        >
          📷 {showPushUpCounter ? "Hide Push-Up Counter" : "AI Push-Up Counter"}
        </button>
      </div>

      <AnimatePresence>
        {showPushUpCounter && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="card p-5 border border-[#01696f]/30">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-bold text-base text-[#28251d] dark:text-[#cdccca]">
                    🤖 AI Push-Up Counter
                  </h2>
                  <p className="text-xs text-[#7a7974] mt-0.5">
                    Uses your camera to automatically count push-up reps in real
                    time
                  </p>
                </div>

                <button
                  onClick={() => setShowPushUpCounter(false)}
                  className="text-[#7a7974] hover:text-[#28251d] dark:hover:text-[#cdccca] text-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="text-xs text-[#7a7974] bg-[#cedcd8]/30 dark:bg-[#313b3b]/30 rounded-xl p-3 mb-4 space-y-1">
                <p>
                  💡 <strong>Tips for best results:</strong>
                </p>
                <p>• Position camera so your full upper body is visible</p>
                <p>• Ensure good lighting in the room</p>
                <p>• Side or front angle works best</p>
              </div>

              <PushUpCounter onSave={handleSavePushUps} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {summary && (
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: "Workouts This Week",
              val: summary.workout_count,
              color: "text-[#437a22]",
            },
            {
              label: "Total Duration",
              val: `${summary.total_duration_min || 0} min`,
              color: "text-[#01696f]",
            },
            {
              label: "Calories Burned",
              val: `${summary.total_calories_burned?.toFixed(0) || 0} kcal`,
              color: "text-[#da7101]",
            },
          ].map((s, i) => (
            <div key={i} className="card p-4 text-center">
              <p className={`text-xl font-bold tabular-nums ${s.color}`}>
                {s.val}
              </p>
              <p className="text-xs text-[#7a7974] mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div>
        <h2 className="font-semibold text-sm mb-3">Quick Log Workouts</h2>

        <div className="grid md:grid-cols-3 gap-4">
          {QUICK_WORKOUTS.map((w, i) => {
            const exercises = getWorkoutExercises(w);

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedWorkout(w)}
                className="card p-5 hover:border-[#01696f]/40 hover:shadow-md transition-all cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedWorkout(w);
                  }
                }}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-sm">{w.name}</h3>
                  <span className="badge bg-[#f3f0ec] dark:bg-[#22211f] text-[#7a7974] text-xs">
                    {w.total_duration_min}min
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {w.muscle_groups.map((mg) => (
                    <span
                      key={mg}
                      className="badge bg-[#cedcd8] text-[#01696f] text-xs"
                    >
                      {mg}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-[#7a7974] mb-3">
                  {exercises.length} exercises · ~{w.total_calories_burned} kcal
                </p>

                <div className="text-xs text-[#7a7974] mb-3 space-y-0.5">
                  {exercises.slice(0, 3).map((e, j) => (
                    <p key={j}>
                      • {getExerciseName(e)}
                      {e.sets
                        ? ` — ${e.sets}×${e.reps}`
                        : e.duration_min
                        ? ` — ${e.duration_min}min`
                        : ""}
                    </p>
                  ))}
                  {exercises.length > 3 && (
                    <p className="text-[#01696f] font-medium mt-1">
                      Click to view full workout
                    </p>
                  )}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLog(w);
                  }}
                  disabled={loading === w.name}
                  className="btn-primary w-full justify-center text-xs py-2"
                >
                  {loading === w.name ? (
                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Log Workout"
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedWorkout && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeWorkoutModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#171614] border border-black/5 dark:border-white/10 shadow-2xl p-6"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-xl font-bold text-[#28251d] dark:text-[#cdccca]">
                    {getWorkoutName(selectedWorkout)}
                  </h3>
                  <p className="text-sm text-[#7a7974] mt-1">
                    {selectedWorkout.total_duration_min} min · ~
                    {selectedWorkout.total_calories_burned} kcal
                  </p>
                </div>

                <button
                  onClick={closeWorkoutModal}
                  className="w-10 h-10 rounded-full bg-[#f3f0ec] dark:bg-[#22211f] text-[#7a7974] hover:text-[#28251d] dark:hover:text-[#cdccca] transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                {selectedWorkout.muscle_groups?.map((mg) => (
                  <span
                    key={mg}
                    className="badge bg-[#cedcd8] text-[#01696f] text-xs"
                  >
                    {mg}
                  </span>
                ))}
              </div>

              <div className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4 border border-black/5 dark:border-white/5 mb-5">
                <p className="font-semibold text-sm text-[#28251d] dark:text-[#cdccca] mb-3">
                  Workout Snapshot
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="text-[#7a7974] text-xs">Duration</p>
                    <p className="font-semibold">
                      {selectedWorkout.total_duration_min || 0} min
                    </p>
                  </div>
                  <div>
                    <p className="text-[#7a7974] text-xs">Calories</p>
                    <p className="font-semibold">
                      {selectedWorkout.total_calories_burned || 0} kcal
                    </p>
                  </div>
                  <div>
                    <p className="text-[#7a7974] text-xs">Exercises</p>
                    <p className="font-semibold">
                      {selectedWorkoutExercises.length}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="font-semibold text-sm text-[#28251d] dark:text-[#cdccca] mb-3">
                  Exercises
                </p>

                <div className="space-y-3">
                  {selectedWorkoutExercises.length > 0 ? (
                    selectedWorkoutExercises.map((exercise, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4 border border-black/5 dark:border-white/5"
                      >
                        <p className="font-semibold text-sm text-[#28251d] dark:text-[#cdccca]">
                          {getExerciseName(exercise)}
                        </p>
                        <p className="text-xs text-[#7a7974] mt-1">
                          {renderExerciseMeta(exercise)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4 border border-black/5 dark:border-white/5">
                      <p className="text-sm text-[#7a7974]">
                        No exercise details available.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => handleLog(selectedWorkout)}
                  disabled={loading === getWorkoutName(selectedWorkout)}
                  className="btn-primary flex-1 justify-center"
                >
                  {loading === getWorkoutName(selectedWorkout) ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Log This Workout"
                  )}
                </button>

                <button
                  onClick={closeWorkoutModal}
                  className="px-4 py-2 rounded-xl bg-[#f3f0ec] dark:bg-[#22211f] text-sm font-medium text-[#7a7974]"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {workouts.length > 0 && (
        <div>
          <h2 className="font-semibold text-sm mb-3">Recent Workouts</h2>
          <div className="space-y-2">
            {workouts.slice(0, 8).map((w, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedWorkout(w)}
                className="card px-4 py-3 flex items-center justify-between cursor-pointer hover:border-[#01696f]/30 transition-all"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedWorkout(w);
                  }
                }}
              >
                <div>
                  <p className="font-medium text-sm">{w.workout_name}</p>
                  <p className="text-xs text-[#7a7974]">
                    {w.total_duration_min}min · {w.total_calories_burned} kcal
                    burned · {new Date(w.logged_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex gap-1">
                  {w.muscle_groups?.slice(0, 2).map((mg) => (
                    <span
                      key={mg}
                      className="badge bg-[#cedcd8] text-[#01696f] text-xs"
                    >
                      {mg}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}