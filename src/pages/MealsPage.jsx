import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { getMeals, logMeal, deleteMeal, getTodaySummary } from "../services/meals";
import { MEAL_TYPES } from "../utils/helpers";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const FOODS_DB = [
  // Breakfast / Indian staples
  { name: "Oats Porridge", calories: 68, protein: 2.4, carbs: 12, fats: 1.4 },
  { name: "Poha", calories: 120, protein: 2.6, carbs: 23, fats: 2.5 },
  { name: "Upma", calories: 130, protein: 3, carbs: 22, fats: 3.5 },
  { name: "Idli", calories: 70, protein: 2, carbs: 14, fats: 0.4 },
  { name: "Dosa", calories: 160, protein: 3, carbs: 28, fats: 3.7 },
  { name: "Masala Dosa", calories: 210, protein: 4.5, carbs: 31, fats: 7 },
  { name: "Uttapam", calories: 190, protein: 4, carbs: 30, fats: 5 },
  { name: "Plain Paratha", calories: 260, protein: 6, carbs: 32, fats: 12 },
  { name: "Aloo Paratha", calories: 270, protein: 6, carbs: 36, fats: 11 },
  { name: "Chapati / Roti", calories: 110, protein: 3, carbs: 23, fats: 0.8 },
  { name: "Whole Wheat Bread", calories: 247, protein: 13, carbs: 41, fats: 4.2 },
  { name: "White Bread", calories: 265, protein: 9, carbs: 49, fats: 3.2 },
  { name: "Cornflakes", calories: 357, protein: 8, carbs: 84, fats: 0.4 },
  { name: "Muesli", calories: 378, protein: 11, carbs: 66, fats: 8 },

  // Rice / grains
  { name: "White Rice Cooked", calories: 130, protein: 2.4, carbs: 28, fats: 0.3 },
  { name: "Brown Rice Cooked", calories: 111, protein: 2.6, carbs: 23, fats: 0.9 },
  { name: "Jeera Rice", calories: 140, protein: 2.5, carbs: 24, fats: 4 },
  { name: "Veg Pulao", calories: 150, protein: 3.5, carbs: 24, fats: 4.5 },
  { name: "Chicken Biryani", calories: 200, protein: 10, carbs: 20, fats: 9 },
  { name: "Veg Biryani", calories: 150, protein: 4, carbs: 24, fats: 4 },
  { name: "Quinoa Cooked", calories: 120, protein: 4.4, carbs: 21.3, fats: 1.9 },
  { name: "Millet Cooked", calories: 119, protein: 3.5, carbs: 23.7, fats: 1 },
  { name: "Jowar Roti", calories: 120, protein: 3.2, carbs: 25, fats: 1.2 },
  { name: "Bajra Roti", calories: 119, protein: 3.6, carbs: 21.8, fats: 1.3 },

  // Dal / legumes / beans
  { name: "Dal Tadka", calories: 120, protein: 8, carbs: 18, fats: 2 },
  { name: "Moong Dal Cooked", calories: 105, protein: 7, carbs: 19, fats: 0.4 },
  { name: "Masoor Dal Cooked", calories: 116, protein: 9, carbs: 20, fats: 0.4 },
  { name: "Chana Dal Cooked", calories: 160, protein: 8.5, carbs: 27, fats: 2.6 },
  { name: "Rajma", calories: 140, protein: 8, carbs: 24, fats: 0.8 },
  { name: "Chole", calories: 164, protein: 9, carbs: 27, fats: 2.6 },
  { name: "Black Chana Cooked", calories: 160, protein: 8.9, carbs: 27, fats: 2.2 },
  { name: "Sprouts Salad", calories: 100, protein: 7, carbs: 18, fats: 0.8 },
  { name: "Soy Chunks Cooked", calories: 173, protein: 18, carbs: 9, fats: 8 },

  // Dairy / protein
  { name: "Milk", calories: 67, protein: 3.2, carbs: 5, fats: 4 },
  { name: "Curd / Dahi", calories: 60, protein: 3.1, carbs: 4.7, fats: 3 },
  { name: "Greek Yogurt", calories: 59, protein: 10, carbs: 3.6, fats: 0.4 },
  { name: "Paneer", calories: 265, protein: 18, carbs: 6, fats: 18 },
  { name: "Tofu", calories: 144, protein: 15, carbs: 3, fats: 8 },
  { name: "Cheese", calories: 348, protein: 24, carbs: 3, fats: 26 },
  { name: "Buttermilk", calories: 40, protein: 3, carbs: 4.8, fats: 1 },
  { name: "Whey Protein Scoop", calories: 120, protein: 24, carbs: 3, fats: 1.5 },

  // Eggs / chicken / meat / fish
  { name: "Boiled Egg", calories: 155, protein: 13, carbs: 1.1, fats: 11 },
  { name: "Egg Omelette", calories: 154, protein: 11, carbs: 2, fats: 11 },
  { name: "Egg Bhurji", calories: 168, protein: 10, carbs: 3, fats: 12 },
  { name: "Chicken Breast Grilled", calories: 165, protein: 31, carbs: 0, fats: 3.6 },
  { name: "Chicken Curry", calories: 180, protein: 16, carbs: 4, fats: 11 },
  { name: "Butter Chicken", calories: 230, protein: 15, carbs: 6, fats: 16 },
  { name: "Chicken Tikka", calories: 180, protein: 27, carbs: 2, fats: 7 },
  { name: "Mutton Curry", calories: 250, protein: 20, carbs: 3, fats: 18 },
  { name: "Fish Curry", calories: 170, protein: 18, carbs: 4, fats: 8 },
  { name: "Grilled Salmon", calories: 208, protein: 20, carbs: 0, fats: 13 },
  { name: "Tuna", calories: 132, protein: 28, carbs: 0, fats: 1.3 },
  { name: "Prawns", calories: 99, protein: 24, carbs: 0.2, fats: 0.3 },

  // Vegetables / sabzi
  { name: "Aloo Gobi", calories: 100, protein: 2.5, carbs: 13, fats: 4.5 },
  { name: "Bhindi Masala", calories: 90, protein: 2.5, carbs: 10, fats: 4.5 },
  { name: "Baingan Bharta", calories: 110, protein: 3, carbs: 10, fats: 6 },
  { name: "Palak Paneer", calories: 180, protein: 10, carbs: 7, fats: 12 },
  { name: "Paneer Butter Masala", calories: 210, protein: 12, carbs: 8, fats: 15 },
  { name: "Mixed Vegetable Curry", calories: 95, protein: 3, carbs: 12, fats: 4 },
  { name: "Cabbage Sabzi", calories: 45, protein: 1.8, carbs: 7, fats: 1.2 },
  { name: "Cauliflower Sabzi", calories: 60, protein: 2.5, carbs: 8, fats: 2.2 },
  { name: "Potato Boiled", calories: 87, protein: 1.9, carbs: 20, fats: 0.1 },
  { name: "Sweet Potato Boiled", calories: 86, protein: 1.6, carbs: 20, fats: 0.1 },
  { name: "Cucumber", calories: 15, protein: 0.7, carbs: 3.6, fats: 0.1 },
  { name: "Tomato", calories: 18, protein: 0.9, carbs: 3.9, fats: 0.2 },
  { name: "Onion", calories: 40, protein: 1.1, carbs: 9.3, fats: 0.1 },
  { name: "Carrot", calories: 41, protein: 0.9, carbs: 10, fats: 0.2 },
  { name: "Spinach", calories: 23, protein: 2.9, carbs: 3.6, fats: 0.4 },
  { name: "Broccoli", calories: 34, protein: 2.8, carbs: 7, fats: 0.4 },

  // Fruits
  { name: "Banana", calories: 89, protein: 1.1, carbs: 23, fats: 0.3 },
  { name: "Apple", calories: 52, protein: 0.3, carbs: 14, fats: 0.2 },
  { name: "Mango", calories: 60, protein: 0.8, carbs: 15, fats: 0.4 },
  { name: "Orange", calories: 47, protein: 0.9, carbs: 12, fats: 0.1 },
  { name: "Papaya", calories: 43, protein: 0.5, carbs: 11, fats: 0.3 },
  { name: "Pineapple", calories: 50, protein: 0.5, carbs: 13, fats: 0.1 },
  { name: "Watermelon", calories: 30, protein: 0.6, carbs: 8, fats: 0.2 },
  { name: "Guava", calories: 68, protein: 2.6, carbs: 14, fats: 1 },
  { name: "Pomegranate", calories: 83, protein: 1.7, carbs: 19, fats: 1.2 },
  { name: "Grapes", calories: 69, protein: 0.7, carbs: 18, fats: 0.2 },

  // Nuts / seeds / snacks
  { name: "Almonds", calories: 579, protein: 21, carbs: 22, fats: 50 },
  { name: "Cashews", calories: 553, protein: 18, carbs: 30, fats: 44 },
  { name: "Peanuts", calories: 567, protein: 26, carbs: 16, fats: 49 },
  { name: "Walnuts", calories: 654, protein: 15, carbs: 14, fats: 65 },
  { name: "Pistachios", calories: 562, protein: 20, carbs: 28, fats: 45 },
  { name: "Pumpkin Seeds", calories: 559, protein: 30, carbs: 11, fats: 49 },
  { name: "Flax Seeds", calories: 534, protein: 18, carbs: 29, fats: 42 },
  { name: "Chia Seeds", calories: 486, protein: 17, carbs: 42, fats: 31 },
  { name: "Peanut Butter", calories: 588, protein: 25, carbs: 20, fats: 50 },
  { name: "Samosa", calories: 308, protein: 5, carbs: 31, fats: 17 },
  { name: "Pakora", calories: 280, protein: 6, carbs: 25, fats: 17 },
  { name: "Khakhra", calories: 430, protein: 11, carbs: 68, fats: 10 },

  // Fast lookup generic cooked items
  { name: "Salad", calories: 35, protein: 1.5, carbs: 6, fats: 0.3 },
  { name: "Fruit Bowl", calories: 65, protein: 0.8, carbs: 16, fats: 0.2 },
  { name: "Soup", calories: 50, protein: 2, carbs: 8, fats: 1.2 },
  { name: "Sandwich", calories: 250, protein: 10, carbs: 28, fats: 10 },
  { name: "Burger", calories: 295, protein: 17, carbs: 30, fats: 12 },
  { name: "Pizza", calories: 266, protein: 11, carbs: 33, fats: 10 },
  { name: "Pasta", calories: 157, protein: 5.8, carbs: 30, fats: 1.1 },
  // More Indian dishes
{ name: "Sambar", calories: 65, protein: 2.8, carbs: 9, fats: 2.1 },
{ name: "Rasam", calories: 30, protein: 1, carbs: 5, fats: 0.8 },
{ name: "Curd Rice", calories: 140, protein: 3.5, carbs: 22, fats: 4.2 },
{ name: "Lemon Rice", calories: 180, protein: 3, carbs: 28, fats: 6 },
{ name: "Tamarind Rice", calories: 185, protein: 3.2, carbs: 30, fats: 6 },
{ name: "Khichdi", calories: 120, protein: 4, carbs: 20, fats: 2.5 },
{ name: "Veg Khichdi", calories: 115, protein: 4.2, carbs: 19, fats: 2.2 },
{ name: "Daliya Cooked", calories: 83, protein: 3, carbs: 18, fats: 0.7 },
{ name: "Sabudana Khichdi", calories: 160, protein: 2, carbs: 30, fats: 4 },
{ name: "Thepla", calories: 270, protein: 8, carbs: 38, fats: 9 },
{ name: "Puri", calories: 296, protein: 6, carbs: 40, fats: 12 },
{ name: "Bhatura", calories: 300, protein: 7, carbs: 45, fats: 10 },
{ name: "Naan", calories: 290, protein: 9, carbs: 47, fats: 7 },
{ name: "Butter Naan", calories: 320, protein: 9, carbs: 46, fats: 10 },
{ name: "Kulcha", calories: 280, protein: 8, carbs: 49, fats: 6 },
{ name: "Pav Bhaji", calories: 180, protein: 4, carbs: 24, fats: 7 },
{ name: "Misal Pav", calories: 190, protein: 7, carbs: 24, fats: 7 },
{ name: "Vada Pav", calories: 290, protein: 6, carbs: 35, fats: 13 },
{ name: "Dhokla", calories: 160, protein: 6, carbs: 26, fats: 3 },
{ name: "Khandvi", calories: 140, protein: 5, carbs: 18, fats: 5 },
{ name: "Handvo", calories: 190, protein: 7, carbs: 24, fats: 7 },
{ name: "Seviyan Upma", calories: 175, protein: 4, carbs: 30, fats: 4.5 },

// More curries / mains
{ name: "Dal Makhani", calories: 160, protein: 7, carbs: 18, fats: 7 },
{ name: "Yellow Dal", calories: 110, protein: 7, carbs: 17, fats: 1.5 },
{ name: "Kadhi", calories: 98, protein: 3.8, carbs: 8, fats: 5.5 },
{ name: "Kadhi Pakora", calories: 145, protein: 4.5, carbs: 12, fats: 8.5 },
{ name: "Matar Paneer", calories: 170, protein: 8.5, carbs: 10, fats: 11 },
{ name: "Shahi Paneer", calories: 230, protein: 10, carbs: 9, fats: 17 },
{ name: "Kadai Paneer", calories: 190, protein: 11, carbs: 8, fats: 13 },
{ name: "Chilli Paneer", calories: 210, protein: 12, carbs: 12, fats: 13 },
{ name: "Paneer Bhurji", calories: 205, protein: 14, carbs: 6, fats: 14 },
{ name: "Aloo Matar", calories: 110, protein: 3.2, carbs: 16, fats: 4 },
{ name: "Aloo Jeera", calories: 115, protein: 2.3, carbs: 17, fats: 4.5 },
{ name: "Gobi Manchurian", calories: 190, protein: 4, carbs: 22, fats: 9 },
{ name: "Mushroom Masala", calories: 120, protein: 4, carbs: 8, fats: 7 },
{ name: "Soybean Curry", calories: 150, protein: 13, carbs: 10, fats: 6 },
{ name: "Veg Kofta", calories: 180, protein: 5, carbs: 16, fats: 10 },
{ name: "Malai Kofta", calories: 220, protein: 6, carbs: 18, fats: 14 },

// Chicken / meat / fish additions
{ name: "Chicken Fried Rice", calories: 180, protein: 8, carbs: 24, fats: 6 },
{ name: "Chicken Noodles", calories: 175, protein: 7, carbs: 25, fats: 5 },
{ name: "Chicken Kebab", calories: 190, protein: 20, carbs: 3, fats: 11 },
{ name: "Tandoori Chicken", calories: 180, protein: 25, carbs: 2, fats: 7 },
{ name: "Chicken Soup", calories: 50, protein: 6, carbs: 2, fats: 2 },
{ name: "Keema", calories: 250, protein: 17, carbs: 4, fats: 18 },
{ name: "Mutton Keema", calories: 280, protein: 16, carbs: 3, fats: 22 },
{ name: "Fish Fry", calories: 220, protein: 20, carbs: 6, fats: 13 },
{ name: "Grilled Fish", calories: 140, protein: 22, carbs: 0, fats: 5 },
{ name: "Crab Curry", calories: 150, protein: 18, carbs: 4, fats: 6 },

// Vegetables / salads
{ name: "Cabbage Salad", calories: 35, protein: 1.5, carbs: 7, fats: 0.3 },
{ name: "Beetroot", calories: 43, protein: 1.6, carbs: 10, fats: 0.2 },
{ name: "Bottle Gourd", calories: 14, protein: 0.6, carbs: 3.4, fats: 0.1 },
{ name: "Bitter Gourd", calories: 17, protein: 1, carbs: 3.7, fats: 0.2 },
{ name: "Capsicum", calories: 31, protein: 1, carbs: 6, fats: 0.3 },
{ name: "Green Peas", calories: 81, protein: 5.4, carbs: 14, fats: 0.4 },
{ name: "Corn Boiled", calories: 96, protein: 3.4, carbs: 21, fats: 1.5 },
{ name: "Avocado", calories: 160, protein: 2, carbs: 9, fats: 15 },
{ name: "Lettuce", calories: 15, protein: 1.4, carbs: 2.9, fats: 0.2 },
{ name: "Zucchini", calories: 17, protein: 1.2, carbs: 3.1, fats: 0.3 },

// Fruits more
{ name: "Kiwi", calories: 61, protein: 1.1, carbs: 15, fats: 0.5 },
{ name: "Strawberries", calories: 32, protein: 0.7, carbs: 7.7, fats: 0.3 },
{ name: "Blueberries", calories: 57, protein: 0.7, carbs: 14, fats: 0.3 },
{ name: "Pear", calories: 57, protein: 0.4, carbs: 15, fats: 0.1 },
{ name: "Muskmelon", calories: 34, protein: 0.8, carbs: 8, fats: 0.2 },
{ name: "Dates", calories: 282, protein: 2.5, carbs: 75, fats: 0.4 },
{ name: "Raisins", calories: 299, protein: 3.1, carbs: 79, fats: 0.5 },
{ name: "Coconut Water", calories: 19, protein: 0.7, carbs: 3.7, fats: 0.2 },

// Dairy / drinks
{ name: "Skim Milk", calories: 34, protein: 3.4, carbs: 5, fats: 0.1 },
{ name: "Low Fat Yogurt", calories: 63, protein: 5.3, carbs: 7, fats: 1.6 },
{ name: "Lassi Sweet", calories: 120, protein: 3.5, carbs: 18, fats: 3.5 },
{ name: "Lassi Salted", calories: 75, protein: 3.3, carbs: 7, fats: 3.2 },
{ name: "Chocolate Milk", calories: 83, protein: 3.2, carbs: 10, fats: 3 },
{ name: "Soy Milk", calories: 54, protein: 3.3, carbs: 6, fats: 1.8 },
{ name: "Almond Milk Unsweetened", calories: 15, protein: 0.6, carbs: 0.3, fats: 1.2 },

// Snacks / bakery / convenience
{ name: "Popcorn", calories: 387, protein: 13, carbs: 78, fats: 4.5 },
{ name: "Bhel Puri", calories: 180, protein: 4, carbs: 32, fats: 4 },
{ name: "Sev Puri", calories: 260, protein: 5, carbs: 30, fats: 13 },
{ name: "Pani Puri", calories: 180, protein: 4, carbs: 34, fats: 3 },
{ name: "Plain Biscuit", calories: 470, protein: 7, carbs: 70, fats: 18 },
{ name: "Cake", calories: 350, protein: 4.5, carbs: 50, fats: 15 },
{ name: "Dark Chocolate", calories: 546, protein: 4.9, carbs: 61, fats: 31 },
{ name: "Ice Cream", calories: 207, protein: 3.5, carbs: 24, fats: 11 },
{ name: "French Fries", calories: 312, protein: 3.4, carbs: 41, fats: 15 },
{ name: "Nachos", calories: 489, protein: 7, carbs: 57, fats: 25 },

// Global staples
{ name: "Scrambled Eggs", calories: 149, protein: 10, carbs: 1.6, fats: 11 },
{ name: "Boiled Pasta", calories: 131, protein: 5, carbs: 25, fats: 1.1 },
{ name: "Macaroni", calories: 157, protein: 5.8, carbs: 31, fats: 0.9 },
{ name: "Noodles Cooked", calories: 138, protein: 4.5, carbs: 25, fats: 2.1 },
{ name: "Fried Rice", calories: 163, protein: 3.5, carbs: 24, fats: 5.2 },
{ name: "Hummus", calories: 166, protein: 8, carbs: 14, fats: 9.6 },
{ name: "Falafel", calories: 333, protein: 13, carbs: 32, fats: 18 },
{ name: "Wrap", calories: 290, protein: 9, carbs: 33, fats: 13 },
{ name: "Taco", calories: 226, protein: 9, carbs: 20, fats: 12 },
{ name: "Sushi", calories: 143, protein: 6, carbs: 27, fats: 0.2 },
];

export default function MealsPage() {
  const [meals, setMeals] = useState([]);
  const [summary, setSummary] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [qty, setQty] = useState(100);
  const [mealType, setMealType] = useState("breakfast");
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    const [m, s] = await Promise.all([getMeals(), getTodaySummary()]);
    setMeals(m.data); setSummary(s.data);
  };

  useEffect(() => { refresh(); }, []);

 const filtered = FOODS_DB
  .filter((f) =>
    (f.name || "").toLowerCase().includes(search.trim().toLowerCase())
  )
  .sort((a, b) => a.name.localeCompare(b.name))
  .slice(0, 25);

  const handleSelect = (food) => { setSelected(food); setSearch(food.name); };

  const handleLog = async () => {
    if (!selected) return toast.error("Select a food item first");
    setLoading(true);
    const factor = qty / 100;
    try {
      await logMeal({
        food_name: selected.name, meal_type: mealType, quantity_g: qty,
        calories: +(selected.calories * factor).toFixed(1),
        macros: {
          protein_g: +(selected.protein * factor).toFixed(1),
          carbs_g: +(selected.carbs * factor).toFixed(1),
          fats_g: +(selected.fats * factor).toFixed(1),
          fiber_g: 0, sugar_g: 0,
        },
      });
      toast.success(`${selected.name} logged! 🍽️`);
      setShowForm(false); setSelected(null); setSearch(""); setQty(100);
      refresh();
    } catch { toast.error("Failed to log meal"); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteMeal(id); toast.success("Meal removed"); refresh(); }
    catch { toast.error("Failed to delete"); }
  };

  const mealGroups = MEAL_TYPES.map(type => ({
    type, items: meals.filter(m => m.meal_type === type)
  })).filter(g => g.items.length > 0);

  const chartData = MEAL_TYPES.map(type => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    calories: meals.filter(m => m.meal_type === type).reduce((s, m) => s + m.calories, 0)
  })).filter(d => d.calories > 0);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#28251d] dark:text-[#cdccca]">Meal Tracker 🥗</h1>
          <p className="text-sm text-[#7a7974]">Log your meals and track daily nutrition</p>
        </div>
        <button onClick={() => setShowForm(s => !s)} className="btn-primary">
          {showForm ? "✕ Cancel" : "+ Log Meal"}
        </button>
      </div>

      {/* Today summary */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label:"Calories", val:`${summary.total_calories?.toFixed(0)} kcal`, color:"text-[#da7101]" },
            { label:"Protein", val:`${summary.total_protein_g?.toFixed(1)}g`, color:"text-[#01696f]" },
            { label:"Carbs", val:`${summary.total_carbs_g?.toFixed(1)}g`, color:"text-[#d19900]" },
            { label:"Fats", val:`${summary.total_fats_g?.toFixed(1)}g`, color:"text-[#da7101]" },
          ].map((s, i) => (
            <div key={i} className="card p-4 text-center">
              <p className={`text-xl font-bold tabular-nums ${s.color}`}>{s.val}</p>
              <p className="text-xs text-[#7a7974]">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Log form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            className="card p-6 overflow-hidden">
            <h3 className="font-semibold mb-4">Log a Meal</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Search Food</label>
                <input className="input" placeholder="e.g. Oats, Chicken..." value={search}
                  onChange={e => { setSearch(e.target.value); setSelected(null); }} />
                {search && !selected && filtered.length > 0 && (
                  <div className="mt-1 border border-[#d4d1ca] dark:border-[#393836] rounded-xl bg-white dark:bg-[#1c1b19] shadow-lg max-h-44 overflow-y-auto z-10 relative">
                    {filtered.map((f, i) => (
                      <button key={i} onClick={() => handleSelect(f)}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#f3f0ec] dark:hover:bg-[#22211f] flex justify-between items-center">
                        <span>{f.name}</span>
                        <span className="text-xs text-[#7a7974]">{f.calories} kcal/100g</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Meal Type</label>
                <select className="input" value={mealType} onChange={e => setMealType(e.target.value)}>
                  {MEAL_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Quantity (grams)</label>
                <input type="number" className="input" value={qty} onChange={e => setQty(+e.target.value)} />
              </div>
              {selected && (
                <div className="flex items-end">
                  <div className="p-3 bg-[#f3f0ec] dark:bg-[#22211f] rounded-xl text-xs w-full">
                    <p className="font-medium mb-1">{selected.name} — {qty}g</p>
                    <p className="text-[#da7101]">{(selected.calories * qty / 100).toFixed(0)} kcal · P:{(selected.protein*qty/100).toFixed(1)}g · C:{(selected.carbs*qty/100).toFixed(1)}g · F:{(selected.fats*qty/100).toFixed(1)}g</p>
                  </div>
                </div>
              )}
            </div>
            <button onClick={handleLog} disabled={loading || !selected} className="btn-primary mt-4">
              {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : "Log Meal ✓"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold text-sm mb-4">Calories by Meal Type</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="calories" fill="#01696f" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Meal log */}
      {mealGroups.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-3xl mb-3">🍽️</p>
          <h3 className="font-semibold mb-1">No meals logged today</h3>
          <p className="text-sm text-[#7a7974]">Click "+ Log Meal" to start tracking your nutrition.</p>
        </div>
      ) : (
        mealGroups.map(group => (
          <div key={group.type}>
            <h3 className="font-semibold text-sm capitalize mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#01696f]"/> {group.type}
            </h3>
            <div className="space-y-2">
              {group.items.map(m => (
                <motion.div key={m._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="card px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{m.food_name}</p>
                    <p className="text-xs text-[#7a7974]">{m.quantity_g}g · {m.calories.toFixed(0)} kcal · P:{m.macros?.protein_g?.toFixed(1)}g · C:{m.macros?.carbs_g?.toFixed(1)}g · F:{m.macros?.fats_g?.toFixed(1)}g</p>
                  </div>
                  <button onClick={() => handleDelete(m._id)} className="text-[#7a7974] hover:text-red-500 transition-colors text-sm ml-4">✕</button>
                </motion.div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
