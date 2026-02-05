import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();

    const fullName = e.target.fullName.value;
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // 🔥 CREATE USER DOCUMENT IN FIRESTORE
      await setDoc(doc(db, "users", user.uid), {
        name: fullName,
        email: user.email,
        createdAt: serverTimestamp(),
        streak: 0,
        lastActiveDate: null,
      });

      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Signup failed: " + err.message);
    }
  };

  const handleGoogleSignup = async () => {
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // 🔥 CREATE / MERGE USER DOCUMENT
      await setDoc(
        doc(db, "users", user.uid),
        {
          name: user.displayName || "User",
          email: user.email,
          createdAt: serverTimestamp(),
          streak: 0,
          lastActiveDate: null,
        },
        { merge: true }
      );

      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Google signup failed: " + err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-200 px-6">
      <form
        className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md"
        onSubmit={handleSignup}
      >
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
          Create Account
        </h2>

        <label className="block mb-4">
          <span className="text-gray-700">Full Name</span>
          <input
            name="fullName"
            type="text"
            placeholder="Enter your full name"
            className="mt-1 block w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
          />
        </label>

        <label className="block mb-4">
          <span className="text-gray-700">Email</span>
          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            className="mt-1 block w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
          />
        </label>

        <label className="block mb-6">
          <span className="text-gray-700">Password</span>
          <input
            name="password"
            type="password"
            placeholder="Enter your password"
            className="mt-1 block w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
          />
        </label>

        <button
          type="submit"
          className="cursor-pointer w-full bg-purple-600 text-white py-2 rounded-md hover:bg-purple-700 transition-colors mb-4"
        >
          Sign Up
        </button>

        <button
          type="button"
          onClick={handleGoogleSignup}
          className="cursor-pointer w-full flex justify-center items-center border border-gray-300 rounded-md py-2 hover:bg-gray-300 transition-colors mb-4"
        >
          <img src="/google.svg" alt="Google" className="w-5 h-5 mr-2" />
          Continue with Google
        </button>

        <p className="text-center text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-purple-600 font-semibold hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
