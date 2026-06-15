import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getMealRecs, getWorkoutRecs } from "../services/recommendations";
import { useAuth } from "../context/AuthContext";

const MEAL_TYPE_TABS = ["all", "breakfast", "lunch", "dinner", "snack"];

export default function RecommendationsPage() {
  const { user } = useAuth();

  const [meals, setMeals] = useState([]);
  const [homeWorkouts, setHomeWorkouts] = useState([]);
  const [gymWorkouts, setGymWorkouts] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [loadingMeals, setLoadingMeals] = useState(true);
  const [loadingWorkouts, setLoadingWorkouts] = useState(true);

  const [selectedMeal, setSelectedMeal] = useState(null);
  const [selectedWorkout, setSelectedWorkout] = useState(null);

  const fetchMeals = async (type) => {
    setLoadingMeals(true);
    try {
      const res = await getMealRecs(type === "all" ? null : type);
      setMeals(res.data.recommendations || []);
    } catch {
      setMeals([]);
    } finally {
      setLoadingMeals(false);
    }
  };

  const fetchWorkouts = async () => {
    setLoadingWorkouts(true);
    try {
      const res = await getWorkoutRecs();
      setHomeWorkouts(res.data.home_recommendations || []);
      setGymWorkouts(res.data.gym_recommendations || []);
    } catch {
      setHomeWorkouts([]);
      setGymWorkouts([]);
    } finally {
      setLoadingWorkouts(false);
    }
  };

  useEffect(() => {
    fetchMeals("all");
    fetchWorkouts();
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    fetchMeals(tab);
  };

  const closeMealModal = () => setSelectedMeal(null);
  const closeWorkoutModal = () => setSelectedWorkout(null);

  const MacroBadge = ({ label, val, color }) => (
    <span className={`badge text-xs ${color}`}>
      {label}: {val ?? 0}g
    </span>
  );

  const getWorkoutExercises = (workout) => {
    if (!workout) return [];

    if (Array.isArray(workout.exercises)) return workout.exercises;
    if (Array.isArray(workout.program)) return workout.program;
    if (Array.isArray(workout.workout_plan)) return workout.workout_plan;
    if (Array.isArray(workout.exercise_list)) return workout.exercise_list;
    if (Array.isArray(workout.program_exercises)) return workout.program_exercises;

    if (Array.isArray(workout.program?.exercises)) return workout.program.exercises;
    if (Array.isArray(workout.workout_plan?.exercises)) return workout.workout_plan.exercises;
    if (Array.isArray(workout.details?.exercises)) return workout.details.exercises;
    if (Array.isArray(workout.data?.exercises)) return workout.data.exercises;

    return [];
  };

  const getWorkoutExerciseCount = (workout) => {
    const exercises = getWorkoutExercises(workout);
    if (exercises.length > 0) return exercises.length;

    return (
      workout?.exercise_count ||
      workout?.total_exercises ||
      workout?.program_size ||
      0
    );
  };

  const renderWorkoutExerciseMeta = (exercise) => {
    const name =
      exercise?.name ||
      exercise?.exercise_name ||
      exercise?.title ||
      exercise?.movement ||
      "Exercise";

    const parts = [
      exercise?.sets ? `${exercise.sets} sets` : null,
      exercise?.reps ? `${exercise.reps} reps` : null,
      exercise?.duration_min ? `${exercise.duration_min} min` : null,
      exercise?.duration ? `${exercise.duration}` : null,
      exercise?.weight_kg ? `${exercise.weight_kg} kg` : null,
      exercise?.rest_sec ? `${exercise.rest_sec}s rest` : null,
      exercise?.notes ? `${exercise.notes}` : null,
    ].filter(Boolean);

    return { name, meta: parts.length ? parts.join(" · ") : "No extra details" };
  };

  const MealCard = ({ m, index }) => (
    <motion.div
      key={`${m.name}-${index}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      onClick={() => setSelectedMeal(m)}
      className="card p-5 hover:border-[#01696f]/40 hover:shadow-md transition-all cursor-pointer"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setSelectedMeal(m);
        }
      }}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-sm leading-snug">{m.name}</h3>
        <span className="badge bg-[#f3f0ec] dark:bg-[#22211f] text-[#da7101] text-xs shrink-0 ml-2">
          {m.calories_per_100g} kcal
        </span>
      </div>

      <span className="badge bg-[#cedcd8] text-[#01696f] text-xs mb-3 capitalize">
        {m.category}
      </span>

      <div className="flex flex-wrap gap-1.5 mt-2">
        <MacroBadge
          label="P"
          val={m.protein_g}
          color="bg-[#cedcd8] text-[#01696f]"
        />
        <MacroBadge
          label="C"
          val={m.carbs_g}
          color="bg-[#e9e0c6] text-[#d19900]"
        />
        <MacroBadge
          label="F"
          val={m.fats_g}
          color="bg-[#e7d7c4] text-[#da7101]"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {(m.tags || []).slice(0, 3).map((t, j) => (
          <span
            key={j}
            className="text-xs text-[#bab9b4] bg-[#f9f8f5] dark:bg-[#201f1d] px-2 py-0.5 rounded-full"
          >
            {t}
          </span>
        ))}
      </div>

      <p className="text-xs text-[#01696f] font-medium mt-3">
        Click to view details
      </p>
    </motion.div>
  );

  const WorkoutCard = ({ w, index }) => {
    const exercises = getWorkoutExercises(w);

    return (
      <motion.div
        key={`${w.name}-${index}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.08 }}
        onClick={() => setSelectedWorkout(w)}
        className="min-w-[300px] max-w-[300px] card p-5 hover:border-[#01696f]/40 hover:shadow-md transition-all cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setSelectedWorkout(w);
          }
        }}
      >
        <div className="flex justify-between items-start mb-2 gap-2">
          <h3 className="font-semibold leading-snug">{w.name}</h3>
          <span
            className={`badge text-xs capitalize shrink-0 ${
              w.level === "beginner"
                ? "bg-[#d4dfcc] text-[#437a22]"
                : w.level === "intermediate"
                ? "bg-[#e9e0c6] text-[#d19900]"
                : "bg-[#e0ced7] text-[#a12c7b]"
            }`}
          >
            {w.level}
          </span>
        </div>

        <div className="flex flex-wrap gap-1 mb-3">
          {(w.muscle_groups || []).map((mg, j) => (
            <span
              key={j}
              className="badge bg-[#cedcd8] text-[#01696f] text-xs"
            >
              {mg}
            </span>
          ))}
        </div>

        <div className="flex gap-4 text-xs text-[#7a7974] flex-wrap">
          <span>⏱ {w.duration_min} min</span>
          <span>🔥 {w.calories_burned} kcal</span>
          <span>💪 {getWorkoutExerciseCount(w)} exercises</span>
        </div>

        <div className="mt-3 space-y-1">
          {exercises.slice(0, 3).map((e, j) => {
            const exercise = renderWorkoutExerciseMeta(e);
            return (
              <p key={j} className="text-xs text-[#7a7974]">
                • {exercise.name} — {exercise.meta}
              </p>
            );
          })}
          {getWorkoutExerciseCount(w) > 3 && (
            <p className="text-xs text-[#01696f] font-medium">
              + {getWorkoutExerciseCount(w) - 3} more exercises
            </p>
          )}
        </div>

        <p className="text-xs text-[#01696f] font-medium mt-3">
          Click to view details
        </p>
      </motion.div>
    );
  };

  const selectedWorkoutExercises = getWorkoutExercises(selectedWorkout);

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-xl font-bold text-[#28251d] dark:text-[#cdccca]">
          AI Recommendations 🤖
        </h1>
        <p className="text-sm text-[#7a7974]">
          Personalised for your {user?.fitness_goal?.replace("_", " ")} goal ·{" "}
          {user?.dietary_preference} diet · {user?.fitness_level} level
        </p>
      </div>

      <section>
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          🥗 Meal Recommendations
        </h2>

        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {MEAL_TYPE_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeTab === tab
                  ? "bg-[#01696f] text-white"
                  : "bg-[#f3f0ec] dark:bg-[#22211f] text-[#7a7974] hover:text-[#01696f]"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {loadingMeals ? (
          <div className="grid md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-5 space-y-3">
                <div
                  className="skeleton h-4 w-3/4"
                  style={{ backgroundSize: "200% 100%" }}
                />
                <div
                  className="skeleton h-3 w-1/2"
                  style={{ backgroundSize: "200% 100%" }}
                />
                <div
                  className="skeleton h-3 w-full"
                  style={{ backgroundSize: "200% 100%" }}
                />
              </div>
            ))}
          </div>
        ) : meals.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-3xl mb-3">🥗</p>
            <p className="font-semibold">No recommendations yet</p>
            <p className="text-sm text-[#7a7974] mt-1">
              Complete your profile with height, weight and fitness goal to get
              personalised recommendations.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {meals.map((m, i) => (
              <MealCard key={`meal-${i}`} m={m} index={i} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          🏠 Home Workout Recommendations
        </h2>

        {loadingWorkouts ? (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="card p-5 h-40 min-w-[300px] skeleton"
                style={{ backgroundSize: "200% 100%" }}
              />
            ))}
          </div>
        ) : homeWorkouts.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-sm text-[#7a7974]">
              No home workout recommendations available.
            </p>
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {homeWorkouts.map((w, i) => (
              <WorkoutCard key={`home-${i}`} w={w} index={i} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          🏋️ Gym Workout Recommendations
        </h2>

        {loadingWorkouts ? (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="card p-5 h-40 min-w-[300px] skeleton"
                style={{ backgroundSize: "200% 100%" }}
              />
            ))}
          </div>
        ) : gymWorkouts.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-sm text-[#7a7974]">
              No gym workout recommendations available.
            </p>
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {gymWorkouts.map((w, i) => (
              <WorkoutCard key={`gym-${i}`} w={w} index={i} />
            ))}
          </div>
        )}
      </section>

      <AnimatePresence>
        {selectedMeal && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMealModal}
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
                    {selectedMeal.name}
                  </h3>
                  <p className="text-sm text-[#7a7974] mt-1 capitalize">
                    {selectedMeal.category} · {selectedMeal.calories_per_100g} kcal per 100g
                  </p>
                </div>

                <button
                  onClick={closeMealModal}
                  className="w-10 h-10 rounded-full bg-[#f3f0ec] dark:bg-[#22211f] text-[#7a7974] hover:text-[#28251d] dark:hover:text-[#cdccca] transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                <MacroBadge
                  label="Protein"
                  val={selectedMeal.protein_g}
                  color="bg-[#cedcd8] text-[#01696f]"
                />
                <MacroBadge
                  label="Carbs"
                  val={selectedMeal.carbs_g}
                  color="bg-[#e9e0c6] text-[#d19900]"
                />
                <MacroBadge
                  label="Fat"
                  val={selectedMeal.fats_g}
                  color="bg-[#e7d7c4] text-[#da7101]"
                />
              </div>

              {!!selectedMeal.fiber_g && (
                <div className="mb-4">
                  <span className="badge bg-[#d4dfcc] text-[#437a22] text-xs">
                    Fiber: {selectedMeal.fiber_g}g
                  </span>
                </div>
              )}

              <div className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4 border border-black/5 dark:border-white/5">
                <p className="font-semibold text-sm text-[#28251d] dark:text-[#cdccca] mb-2">
                  Nutrition Snapshot
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <p className="text-[#7a7974] text-xs">Calories</p>
                    <p className="font-semibold">{selectedMeal.calories_per_100g} kcal</p>
                  </div>
                  <div>
                    <p className="text-[#7a7974] text-xs">Protein</p>
                    <p className="font-semibold">{selectedMeal.protein_g ?? 0}g</p>
                  </div>
                  <div>
                    <p className="text-[#7a7974] text-xs">Carbs</p>
                    <p className="font-semibold">{selectedMeal.carbs_g ?? 0}g</p>
                  </div>
                  <div>
                    <p className="text-[#7a7974] text-xs">Fat</p>
                    <p className="font-semibold">{selectedMeal.fats_g ?? 0}g</p>
                  </div>
                </div>
              </div>

              {(selectedMeal.tags || []).length > 0 && (
                <div className="mt-5">
                  <p className="font-semibold text-sm text-[#28251d] dark:text-[#cdccca] mb-2">
                    Tags
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedMeal.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-xs text-[#7a7974] bg-[#f3f0ec] dark:bg-[#22211f] px-3 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedMeal.description && (
                <div className="mt-5">
                  <p className="font-semibold text-sm text-[#28251d] dark:text-[#cdccca] mb-2">
                    Details
                  </p>
                  <p className="text-sm text-[#7a7974] leading-relaxed">
                    {selectedMeal.description}
                  </p>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={closeMealModal}
                  className="px-4 py-2 rounded-xl bg-[#f3f0ec] dark:bg-[#22211f] text-sm font-medium text-[#7a7974]"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-bold text-[#28251d] dark:text-[#cdccca]">
                      {selectedWorkout.name}
                    </h3>
                    <span
                      className={`badge text-xs capitalize ${
                        selectedWorkout.level === "beginner"
                          ? "bg-[#d4dfcc] text-[#437a22]"
                          : selectedWorkout.level === "intermediate"
                          ? "bg-[#e9e0c6] text-[#d19900]"
                          : "bg-[#e0ced7] text-[#a12c7b]"
                      }`}
                    >
                      {selectedWorkout.level}
                    </span>
                  </div>

                  <p className="text-sm text-[#7a7974] mt-1">
                    {selectedWorkout.duration_min} min · {selectedWorkout.calories_burned} kcal
                  </p>
                </div>

                <button
                  onClick={closeWorkoutModal}
                  className="w-10 h-10 rounded-full bg-[#f3f0ec] dark:bg-[#22211f] text-[#7a7974] hover:text-[#28251d] dark:hover:text-[#cdccca] transition-colors"
                >
                  ✕
                </button>
              </div>

              {selectedWorkout.description && (
                <div className="mb-4">
                  <p className="font-semibold text-sm text-[#28251d] dark:text-[#cdccca] mb-2">
                    Description
                  </p>
                  <p className="text-sm text-[#7a7974] leading-relaxed">
                    {selectedWorkout.description}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2 mb-5">
                {(selectedWorkout.muscle_groups || []).map((mg, idx) => (
                  <span
                    key={idx}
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
                    <p className="font-semibold">{selectedWorkout.duration_min} min</p>
                  </div>
                  <div>
                    <p className="text-[#7a7974] text-xs">Calories</p>
                    <p className="font-semibold">{selectedWorkout.calories_burned} kcal</p>
                  </div>
                  <div>
                    <p className="text-[#7a7974] text-xs">Exercises</p>
                    <p className="font-semibold">{getWorkoutExerciseCount(selectedWorkout)}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="font-semibold text-sm text-[#28251d] dark:text-[#cdccca] mb-3">
                  Exercises
                </p>

                <div className="space-y-3">
                  {selectedWorkoutExercises.length > 0 ? (
                    selectedWorkoutExercises.map((exercise, idx) => {
                      const parsed = renderWorkoutExerciseMeta(exercise);
                      return (
                        <div
                          key={idx}
                          className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4 border border-black/5 dark:border-white/5"
                        >
                          <p className="font-semibold text-sm text-[#28251d] dark:text-[#cdccca]">
                            {parsed.name}
                          </p>
                          <p className="text-xs text-[#7a7974] mt-1">
                            {parsed.meta}
                          </p>
                        </div>
                      );
                    })
                  ) : (
                    <div className="rounded-2xl bg-[#f9f8f5] dark:bg-[#201f1d] p-4 border border-black/5 dark:border-white/5">
                      <p className="text-sm text-[#7a7974]">
                        No exercise details available.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-end">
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
    </div>
  );
}