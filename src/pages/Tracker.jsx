import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../../firebase";

function Tracker() {
  const [habitProgress, setHabitProgress] = useState({});
  const [loading, setLoading] = useState(true);

  const habits = [
    {
      id: "meditation",
      title: "Meditation",
      emoji: "🧘‍♂️",
      desc: "Take a moment to find calm",
    },
    {
      id: "gratitude",
      title: "Gratitude",
      emoji: "🙏",
      desc: "Reflect on what you’re thankful for",
    },
    {
      id: "breathing",
      title: "Breathing",
      emoji: "🌬️",
      desc: "Slow breathing to relax your body",
    },
  ];

  const today = () => new Date().toISOString().split("T")[0];

  // 🔹 Fetch all habit streaks
  const fetchHabits = async () => {
    if (!auth.currentUser) return;

    const data = {};

    for (const habit of habits) {
      const ref = doc(
        db,
        "users",
        auth.currentUser.uid,
        "habits",
        habit.id
      );

      const snap = await getDoc(ref);

      if (snap.exists()) {
        data[habit.id] = snap.data();
      }
    }

    setHabitProgress(data);
    setLoading(false);
  };

  // 🔹 Mark habit as done
  const markDone = async (habitId) => {
    if (!auth.currentUser) return;

    const ref = doc(
      db,
      "users",
      auth.currentUser.uid,
      "habits",
      habitId
    );

    const snap = await getDoc(ref);
    const todayDate = today();

    let newStreak = 1;

    if (snap.exists()) {
      const { streak, lastCompletedDate } = snap.data();

      if (lastCompletedDate === todayDate) return;

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      newStreak =
        lastCompletedDate === yesterdayStr ? streak + 1 : 1;
    }

    await setDoc(ref, {
      streak: newStreak,
      lastCompletedDate: todayDate,
      updatedAt: serverTimestamp(),
    });

    fetchHabits();
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-200">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center text-center bg-blue-200 p-5">
      {/* Header */}
      <div className="flex flex-col items-center mt-18">
        <h1 className="text-2xl md:text-4xl font-bold text-black/50 mb-6">
          Mindfulness Tracker
        </h1>
        <p className="text-black/50 text-md md:text-lg mb-12">
          Create gentle routines for inner peace
        </p>
      </div>

      {/* Habit Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {habits.map((habit) => {
          const progress = habitProgress[habit.id];
          const isDone =
            progress?.lastCompletedDate === today();
          const streak = progress?.streak || 0;

          return (
            <div
              key={habit.id}
              className={`p-6 rounded-xl border transition-all hover:scale-105
              ${
                isDone
                  ? "bg-green-200/60 border-green-400"
                  : "bg-pink-300/40 border-pink-400"
              }`}
            >
              <div className="text-4xl mb-4">{habit.emoji}</div>

              <h2 className="text-xl font-semibold text-black/60 mb-2">
                {habit.title}
              </h2>

              <p className="text-black/50 mb-6">{habit.desc}</p>

              <div className="flex flex-col items-center gap-2 bg-white/40 py-2 rounded-lg border border-blue-300 mb-4">
                <span className="text-black/60 font-semibold">
                  {streak}
                </span>
                <span className="text-black/50 text-sm">
                  Day Streak
                </span>
              </div>

              <button
                onClick={() => markDone(habit.id)}
                disabled={isDone}
                className={`w-full py-2 rounded-full font-semibold transition cursor-pointer
                ${
                  isDone
                    ? "bg-green-500 text-white cursor-not-allowed"
                    : "bg-blue-400 hover:bg-blue-500 text-white"
                }`}
              >
                {isDone ? "Completed ✓" : "Mark as Done"}
              </button>

              {isDone && (
                <div className="mt-4 text-green-600 font-semibold">
                  Well done! 🌱
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Tracker;
