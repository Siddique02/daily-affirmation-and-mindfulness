import { useState, useEffect } from "react";
import affirmations from "../data/affirmations";
import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";

function Affirmation() {
  const [activeTab, setActiveTab] = useState("affirmations");
  const [current, setCurrent] = useState("");
  const [savedAffirmations, setSavedAffirmations] = useState([]);
  const [deletingId, setDeletingId] = useState(null);
  const [savingCurrent, setSavingCurrent] = useState(false);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      generateAffirmation();
      await fetchSavedAffirmations();
      setLoading(false);
    };

    init();
  }, [auth.currentUser]);

  // Generate a random affirmation
  const generateAffirmation = () => {
    const random =
      affirmations[Math.floor(Math.random() * affirmations.length)];
    setCurrent(random);
  };

  // Fetch saved affirmations from Firestore
  const fetchSavedAffirmations = async () => {
    if (!auth.currentUser) return;

    try {
      const q = query(
        collection(db, "users", auth.currentUser.uid, "savedAffirmations"),
        orderBy("savedAt", "desc"),
      );

      const snapshot = await getDocs(q);
      const savedData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setSavedAffirmations(savedData);
      setSavedIds(savedData.map((item) => item.text));
    } catch (err) {
      console.error("Error fetching saved affirmations: ", err);
    }
  };

  // Save current affirmation
  const saveAffirmation = async () => {
    if (!auth.currentUser) {
      alert("You must be logged in to save affirmations.");
      return;
    }
    try {
      setSavingCurrent(true);
      const docRef = await addDoc(
        collection(db, "users", auth.currentUser.uid, "savedAffirmations"),
        { text: current, savedAt: serverTimestamp() },
      );
      await fetchSavedAffirmations();
      setSavingCurrent(false);
    } catch (err) {
      console.error(err);
      alert("Failed to save affirmation: " + err.message);
      setSavingCurrent(false);
    }
  };

  // Delete a saved affirmation
  const deleteAffirmation = async (id) => {
    if (!auth.currentUser) return;
    try {
      setDeletingId(id);
      await deleteDoc(
        doc(db, "users", auth.currentUser.uid, "savedAffirmations", id),
      );
      await fetchSavedAffirmations();
      setDeletingId(null);
    } catch (err) {
      console.error("Failed to delete affirmation: ", err);
      setDeletingId(null);
    }
  };

  useEffect(() => {
    generateAffirmation();
    fetchSavedAffirmations();
  }, [auth.currentUser]);

  const isCurrentSaved = savedIds.includes(current);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center text-center bg-blue-200 p-5">
      {/* Header */}
      <div className="flex flex-col items-center mt-18">
        <h1 className="text-2xl md:text-4xl font-bold text-black/50 mb-6">
          Daily Affirmations
        </h1>
        <p className="text-black/50 text-md md:text-lg mb-12">
          Positive thoughts to uplift your mind and soul
        </p>

        {/* Tabs */}
        <div className="flex space-x-4 mb-7">
          <button
            onClick={() => setActiveTab("affirmations")}
            className={`font-bold py-2 px-6 rounded-full transition cursor-pointer ${
              activeTab === "affirmations"
                ? "bg-pink-400 text-white"
                : "hover:bg-pink-400 text-black/50 border-2 border-pink-600"
            }`}
          >
            Affirmations
          </button>

          <button
            onClick={() => setActiveTab("saved")}
            className={`font-bold py-2 px-6 rounded-full transition cursor-pointer ${
              activeTab === "saved"
                ? "bg-pink-400 text-white"
                : "hover:bg-pink-400 text-black/50 border-2 border-pink-600"
            }`}
          >
            Saved {`(${savedAffirmations.length})`}
          </button>
        </div>
      </div>

      {/* Affirmation Content */}
      {activeTab === "affirmations" && (
        <>
          <div className="bg-pink-300/40 p-10 border-2 border-pink-400 rounded-xl max-w-7xl flex flex-col items-center">
            <span className="text-xl md:text-3xl font-bold text-black/50 mb-6">
              🌼
            </span>
            {current && (
              <p className="text-black/50 text-md md:text-2xl mb-8">
                "{current}"
              </p>
            )}

            {!isCurrentSaved ? (
              savingCurrent ? (
                <button
                  disabled={true}
                  onClick={saveAffirmation}
                  className="bg-green-300 text-white font-bold py-2 px-4 rounded-full cursor-not-allowed"
                >
                  Saving to Favorites...
                </button>
              ) : (
                <button
                  onClick={saveAffirmation}
                  className="bg-green-400 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-full cursor-pointer"
                >
                  Save to Favorites
                </button>
              )
            ) : (
              <span className="text-green-700 font-bold text-lg flex items-center gap-2">
                ✅ Saved to Favorites
              </span>
            )}
          </div>

          {/* Generate New Affirmation Button OUTSIDE the pink box */}
          <div className="mt-7">
            <button
              onClick={generateAffirmation}
              className="bg-pink-400 hover:bg-pink-500 text-white font-bold py-2 px-6 rounded-full cursor-pointer"
            >
              Generate New Affirmation
            </button>
          </div>
        </>
      )}

      {/* Saved Tab */}
      {activeTab === "saved" && (
        <div className="bg-pink-300/40 p-10 border-2 border-pink-400 rounded-xl w-full max-w-xl flex flex-col items-center">
          <span className="text-2xl mb-6">💾</span>

          {savedAffirmations.length === 0 ? (
            <p className="text-black/50 text-md md:text-xl">
              You haven't saved any affirmations yet 🌱
            </p>
          ) : (
            <div className="flex flex-col gap-4 w-full">
              {savedAffirmations.map((item) => (
                <div
                  key={item.id}
                  className="bg-green-200/50 border-2 border-green-400 p-4 rounded-lg flex justify-between items-center text-black/70"
                >
                  <span>{item.text}</span>
                  {deletingId === item.id ? (
                    <span className="text-gray-500 italic">Deleting...</span>
                  ) : (
                    <button
                      onClick={() => deleteAffirmation(item.id)}
                      className="text-red-600 font-bold text-xl hover:bg-red-600 cursor-pointer rounded-sm p-1 transition"
                    >
                      ❌
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Affirmation;
