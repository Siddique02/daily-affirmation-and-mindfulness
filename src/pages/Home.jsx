import { useState, useEffect } from "react";
import affirmations from "../data/affirmations";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import QuickCard from "../components/QuickCard";
import { useNavigate } from "react-router-dom";

function App() {
  const [dailyAffirmation, setDailyAffirmation] = useState("");
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserName = async () => {
      if (!auth.currentUser) return;

      try {
        const userDocRef = doc(db, "users", auth.currentUser.uid);
        const userSnap = await getDoc(userDocRef);

        if (userSnap.exists()) {
          setUserName(userSnap.data().name);
        }
      } catch (err) {
        console.error("Error fetching user name:", err);
      }
    };

    fetchUserName();
  }, [auth.currentUser]);

  useEffect(() => {
    const fetchDailyAffirmation = async () => {
      if (!auth.currentUser) {
        setDailyAffirmation("Log in to see your daily affirmation 🌼");
        setLoading(false);
        return;
      }

      try {
        const today = new Date().toISOString().split("T")[0];
        const docRef = doc(
          db,
          "users",
          auth.currentUser.uid,
          "dailyAffirmation",
          today,
        );
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          // Already have today's affirmation
          setDailyAffirmation(docSnap.data().text);
        } else {
          // Pick a random affirmation for today
          const randomAffirmation =
            affirmations[Math.floor(Math.random() * affirmations.length)];
          await setDoc(docRef, {
            text: randomAffirmation,
            createdAt: serverTimestamp(),
          });
          setDailyAffirmation(randomAffirmation);
        }
      } catch (err) {
        console.error("Error fetching daily affirmation:", err);
        setDailyAffirmation("Something went wrong. Please refresh.");
      } finally {
        setLoading(false);
      }
    };

    fetchDailyAffirmation();
  }, [auth.currentUser]);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center text-center bg-blue-200 p-5 overflow-hidden">
      <div className="flex flex-col items-center mt-18">
        <img className="logo-animate" src="logo.svg" alt="Logo" width={130} />
        <h1 className="text-3xl md:text-5xl font-bold text-black/50 mb-6">
          Welcome Back <span className="text-pink-400">{userName}</span>
        </h1>
        <p className="text-black/50 text-md md:text-xl mb-12">
          A place where daily mindfulness meets personal growth.
        </p>
      </div>

      <div className="bg-pink-300/40 p-10 border-2 border-pink-400 rounded-xl max-w-7xl flex flex-col items-center">
        <h2 className="text-xl md:text-3xl font-bold text-black/50 mb-6">
          🌼 Today's Affirmation 🌼
        </h2>
        <p className="text-black/50 text-md md:text-2xl mb-8">
          "{dailyAffirmation}"
        </p>
      </div>


      <div className="w-full max-w-7xl mt-8 pt-12 mb-20">
        <h3 className="text-xl md:text-3xl font-bold text-black/50 mb-8 text-center">
          Quick Actions
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <QuickCard
            title="View Affirmations"
            desc="Discover affirmations and save your favorites"
            icon="🌸"
            onClick={() => navigate("/affirmations")}
          />
          
          <QuickCard
            title="Mindfulness Tracker"
            desc="Track your mindfulness journey and see your progress"
            icon="📊"
            onClick={() => navigate("/tracker")}
          />

          <QuickCard
            title="Stats & Insights"
            desc="View your mindfulness statistics and insights"
            icon="📈"
            onClick={() => navigate("/stats")}
          />
        </div>
      </div>

    </div>
  );
}

export default App;
