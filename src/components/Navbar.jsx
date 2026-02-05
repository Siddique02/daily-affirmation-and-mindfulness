import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [avatarOpen, setAvatarOpen] = useState(false);

  useEffect(() => {
    const fetchUserName = async () => {
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          setUserName(snap.data().name);
        }
      } catch (error) {
        console.error("Error fetching user name:", error);
      }
    };

    fetchUserName();
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".avatar-container")) {
        setAvatarOpen(false);
      }
    };

    if (avatarOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [avatarOpen]);

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/affirmations", label: "Affirmations" },
    { to: "/tracker", label: "Mindfulness" },
    { to: "/stats", label: "Stats" },
  ];

  const getInitials = (name) => {
    if (!name) return "?";

    const words = name.trim().split(" ");
    if (words.length === 1) {
      return words[0][0].toUpperCase();
    }

    return words[0][0].toUpperCase() + words[words.length - 1][0].toUpperCase();
  };

  return (
    <>
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-slate-500 backdrop-blur-md shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">
          {/* Logo */}
          <Link to="/" className="text-2xl font-bold text-white">
            <div className="flex items-center">
              <h1 className="text-xl font-medium">
                <span>🌿</span> Serene Mind{" "}
              </h1>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex space-x-6">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-3 py-1 transition ${
                    isActive
                      ? "text-gray-900 font-semibold border-b-2 border-blue-200"
                      : "text-white/80 hover:text-white"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Desktop Avatar */}
          {user && (
            <div className="hidden md:flex items-center gap-3 relative avatar-container">
              <div
                onClick={() => setAvatarOpen((prev) => !prev)}
                className="w-10 h-10 rounded-full bg-pink-400 
                 flex items-center justify-center 
                 text-white font-bold uppercase 
                 cursor-pointer select-none"
                title={userName}
              >
                {getInitials(userName)}
              </div>

              {/* Avatar Dialog */}
              {avatarOpen && (
                <div className="absolute right-0 top-12 w-64 bg-white rounded-xl shadow-lg border p-4 z-50">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-pink-400 flex items-center justify-center text-white font-bold">
                      {getInitials(userName)}
                    </div>

                    <div className="text-left">
                      <p className="font-semibold text-gray-800">
                        {userName || "User"}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      signOut(auth);
                      navigate("/login");
                    }}
                    className="w-full bg-red-400 hover:bg-red-500 text-white font-semibold py-2 rounded-lg cursor-pointer transition"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Hamburger (Mobile) */}
          <button
            onClick={() => setOpen(true)}
            className="md:hidden text-white text-3xl"
          >
            ☰
          </button>
        </div>
      </nav>

      {/* BACKDROP */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/50 z-40"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-slate-500 z-50 transform transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-white text-xl font-bold">Menu</h2>
            <button
              onClick={() => setOpen(false)}
              className="text-white text-2xl"
            >
              ✕
            </button>
          </div>

          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded ${
                  isActive
                    ? "bg-pink-400 text-white font-semibold"
                    : "text-white/80 hover:text-white"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {user && (
            <button
              onClick={() => {
                signOut(auth);
                navigate("/login");
                setOpen(false);
              }}
              className="mt-4 bg-red-600 hover:bg-red-700 
            text-gray-900 font-semibold px-4 py-2 rounded cursor-pointer"
            >
              Logout
            </button>
          )}
        </div>

        {user && (
          <div className="flex items-center gap-3 border-t border-white/20 pt-4 pl-4 absolute bottom-6 w-full">
            <div
              className="w-12 h-12 rounded-full bg-pink-400 flex items-center justify-center text-white font-bold uppercase text-lg"
            >
              {getInitials(userName)}
            </div>

            <div className="text-left">
              <p className="text-white font-semibold">{userName || "User"}</p>
              <p className="text-white/70 text-sm truncate max-w-40">
                {user.email}
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
