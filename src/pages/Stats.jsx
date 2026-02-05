import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { auth, db } from "../../firebase";

function Stats() {
  const [loading, setLoading] = useState(true);
  const [longestStreak, setLongestStreak] = useState(0);
  const [totalCompletions, setTotalCompletions] = useState(0);
  const [savedCount, setSavedCount] = useState(0);

  const fetchStats = async () => {
    if (!auth.currentUser) return;

    try {
      // 🔥 HABITS
      const habitsSnap = await getDocs(
        collection(db, "users", auth.currentUser.uid, "habits")
      );

      let maxStreak = 0;
      let total = 0;

      habitsSnap.forEach((doc) => {
        const data = doc.data();

        if (data.streak > maxStreak) {
          maxStreak = data.streak;
        }

        // fallback-safe counting
        if (data.totalCompleted) {
          total += data.totalCompleted;
        } else if (data.streak) {
          total += data.streak;
        }
      });

      // 💾 SAVED AFFIRMATIONS
      const savedSnap = await getDocs(
        collection(
          db,
          "users",
          auth.currentUser.uid,
          "savedAffirmations"
        )
      );

      setLongestStreak(maxStreak);
      setTotalCompletions(total);
      setSavedCount(savedSnap.size);
      setLoading(false);
    } catch (err) {
      console.error("Failed to load stats:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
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
          📈 Your Stats 📈
        </h1>
        <p className="text-black/50 text-md md:text-lg mb-12">
          Your peaceful progress, beautifully tracked
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto mt-10">
        {/* Longest Streak */}
        <div className="bg-pink-300/40 border-2 border-pink-400 rounded-xl p-6 text-center">
          <div className="text-3xl mb-2">🔥</div>
          <h3 className="text-black/60 font-semibold mb-1">
            Longest Streak
          </h3>
          <p className="text-2xl font-bold text-black/70">
            {longestStreak} Days
          </p>
        </div>

        {/* Total Completions */}
        <div className="bg-pink-300/40 border-2 border-pink-400 rounded-xl p-6 text-center">
          <div className="text-3xl mb-2">✅</div>
          <h3 className="text-black/60 font-semibold mb-1">
            Total Completions
          </h3>
          <p className="text-2xl font-bold text-black/70">
            {totalCompletions}
          </p>
        </div>

        {/* Saved Affirmations */}
        <div className="bg-pink-300/40 border-2 border-pink-400 rounded-xl p-6 text-center">
          <div className="text-3xl mb-2">💾</div>
          <h3 className="text-black/60 font-semibold mb-1">
            Saved Affirmations
          </h3>
          <p className="text-2xl font-bold text-black/70">
            {savedCount}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Stats;
