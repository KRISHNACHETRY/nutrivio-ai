export const calculateBMI = (weight, heightCm) => {
  if (!weight || !heightCm) return null;
  const h = heightCm / 100;
  return (weight / (h * h)).toFixed(1);
};

export const getBMICategory = (bmi) => {
  if (bmi < 18.5) return { label: "Underweight", color: "text-blue-500" };
  if (bmi < 25) return { label: "Normal", color: "text-green-500" };
  if (bmi < 30) return { label: "Overweight", color: "text-yellow-500" };
  return { label: "Obese", color: "text-red-500" };
};

export const formatDate = (date) => new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const formatTime = (date) => new Date(date).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

export const getCalorieProgress = (consumed, goal) => Math.min(Math.round((consumed / goal) * 100), 100);

export const getMacroColors = () => ({
  protein: "#01696f", carbs: "#d19900", fats: "#da7101", fiber: "#437a22",
});

export const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"];
export const FITNESS_GOALS = ["weight_loss", "muscle_gain", "maintenance", "endurance"];
export const DIETARY_PREFS = ["non_veg", "vegetarian", "vegan", "keto", "paleo"];
export const FITNESS_LEVELS = ["beginner", "intermediate", "advanced"];
