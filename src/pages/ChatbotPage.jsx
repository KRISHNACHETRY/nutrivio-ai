import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sendMessage, getChatHistory } from "../services/chatbot";
import { useAuth } from "../context/AuthContext";

const SUGGESTIONS = [
  "What should I eat for breakfast?",
  "How many calories do I need daily?",
  "Best exercises for weight loss?",
  "How much water should I drink?",
  "What is a healthy BMI range?",
];

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0,1,2].map(i => (
        <motion.div key={i} animate={{ y: [0,-4,0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i*0.15 }}
          className="w-2 h-2 rounded-full bg-[#7a7974]" />
      ))}
    </div>
  );
}

export default function ChatbotPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    { role: "assistant", content: `Hi ${user?.full_name?.split(" ")[0] || "there"}! 👋 I'm Nutrivio AI, your personal nutrition and fitness coach. Ask me anything about food, calories, workouts, or your health goals!` }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    getChatHistory().then(r => {
      if (r.data.length > 0) {
        setMessages(r.data.map(m => ({ role: m.role, content: m.content })));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: msg }]);
    setLoading(true);
    try {
      const res = await sendMessage(msg);
      setMessages(prev => [...prev, { role: "assistant", content: res.data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I couldn't connect to the AI service. Please check your API configuration." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl h-[calc(100vh-8rem)] flex flex-col">
      <div className="mb-4">
        <h1 className="text-xl font-bold text-[#28251d] dark:text-[#cdccca]">AI Health Coach 🤖</h1>
        <p className="text-sm text-[#7a7974]">Powered by Groq · Ask anything about nutrition & fitness</p>
      </div>

      {/* Chat window */}
      <div className="flex-1 card overflow-y-auto p-4 space-y-4 min-h-0">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-[#cedcd8] text-[#01696f] font-bold text-xs flex items-center justify-center mr-2 mt-0.5 shrink-0">AI</div>
              )}
              <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-[#01696f] text-white rounded-br-sm"
                  : "bg-[#f3f0ec] dark:bg-[#22211f] text-[#28251d] dark:text-[#cdccca] rounded-bl-sm"
              }`}>
                {m.content}
              </div>
              {m.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-[#cedcd8] text-[#01696f] font-bold text-xs flex items-center justify-center ml-2 mt-0.5 shrink-0">
                  {user?.full_name?.charAt(0) || "U"}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 rounded-full bg-[#cedcd8] text-[#01696f] font-bold text-xs flex items-center justify-center mr-2 shrink-0">AI</div>
            <div className="bg-[#f3f0ec] dark:bg-[#22211f] rounded-2xl rounded-bl-sm">
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
        {SUGGESTIONS.map((s, i) => (
          <button key={i} onClick={() => send(s)}
            className="shrink-0 px-3 py-1.5 text-xs rounded-full bg-[#f3f0ec] dark:bg-[#22211f] hover:bg-[#cedcd8] dark:hover:bg-[#313b3b] text-[#7a7974] hover:text-[#01696f] transition-colors whitespace-nowrap">
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2 mt-3">
        <input className="input flex-1" placeholder="Ask about nutrition, workouts, or health..."
          value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()} disabled={loading} />
        <button onClick={() => send()} disabled={!input.trim() || loading} className="btn-primary px-4">
          {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : "Send"}
        </button>
      </div>
    </div>
  );
}
