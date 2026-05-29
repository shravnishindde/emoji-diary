import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";
import bgImage from "./images/diary_PNG7.png";

const API = process.env.REACT_APP_API;

function App() {
  // ── Auth state ──
  const [token, setToken]         = useState(localStorage.getItem("token"));
  const [username, setUsername]   = useState("");
  const [password, setPassword]   = useState("");
  const [authError, setAuthError] = useState("");

  // ── Diary state ──
  const [date, setDate]       = useState("");
  const [entries, setEntries] = useState([]);
  const [sticky, setSticky]   = useState(null);

  const emojis = [
    "😊","😁","😄","🙂","😌","😇",
    "🥰","😍","😎","🤩","😜","🤗",
    "😴","🥱","😪","😢","😭","😞",
    "😔","😡","😤","😰","😱","😳",
    "🥺","🤔","🤭","😶","😐","😑"
  ];

  // ── Auth handlers ──
  const register = async () => {
    try {
      setAuthError("");
      await axios.post(`${API}/api/auth/register`, { username, password });
      alert("Registered successfully! Please log in.");
    } catch {
      setAuthError("Registration failed. Try different credentials.");
    }
  };

  const login = async () => {
    try {
      setAuthError("");
      const res = await axios.post(`${API}/api/auth/login`, { username, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
    } catch {
      setAuthError("Invalid username or password.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setEntries([]);
  };

  // ── Diary handlers ──
  const fetchEntries = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/diary`, {
        headers: { Authorization: token }
      });
      setEntries(res.data);
    } catch (err) {
      console.error("Error fetching entries", err);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchEntries();
  }, [token, fetchEntries]);

  const addEntry = async () => {
    if (!date || !sticky) {
      alert("Please enter a day and drop an emoji.");
      return;
    }
    try {
      await axios.post(
        `${API}/diary`,
        { emoji: sticky.emoji, date },
        { headers: { Authorization: token } }
      );
      setDate("");
      setSticky(null);
      fetchEntries();
    } catch (err) {
      console.error("Error adding entry", err);
    }
  };

  const deleteEntry = async (id) => {
    try {
      await axios.delete(`${API}/diary/${id}`, {
        headers: { Authorization: token }
      });
      fetchEntries();
    } catch (err) {
      console.error("Error deleting entry", err);
    }
  };

  // ══════════════════════════════════════════
  // LOGIN SCREEN — styled via App.css
  // ══════════════════════════════════════════
  if (!token) {
    return (
      <div className="login-bg">
        <div className="blob blob-tl" />
        <div className="blob blob-tr" />
        <div className="blob blob-bl" />
        <div className="blob blob-br" />
        <div className="diary-lines" />

        <div className="corner-deco deco-tl">
          <span>📓</span><span>✏️</span><span>🌸</span>
        </div>
        <div className="corner-deco deco-tr">
          <span>⭐</span><span>🥰</span><span>🌈</span>
        </div>
        <div className="corner-deco deco-bl">
          <span>🎀</span><span>🍀</span><span>💜</span>
        </div>
        <div className="corner-deco deco-br">
          <span>🌙</span><span>💫</span><span>🦋</span>
        </div>

        <div className="login-page">
          <div className="brand">
            <span className="brand-icon">📔</span>
            <div className="brand-title">Emoji Diary</div>
            <div className="brand-sub">Your feelings, your way ✨</div>
          </div>

          

          <div className="form-space">
            <div className="auth-inner">
              <h2 className="auth-heading">Welcome Back 👋</h2>
              <input
                className="auth-input"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <input
                className="auth-input"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {authError && <p className="auth-error">{authError}</p>}
              <div className="auth-buttons">
                <button className="auth-btn auth-btn-outline" onClick={register}>
                  Register
                </button>
                <button className="auth-btn auth-btn-filled" onClick={login}>
                  Login
                </button>
              </div>
            </div>
          </div>

        
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════
  // MAIN DIARY SCREEN
  // ══════════════════════════════════════════
  return (
    <div style={styles.mainContainer}>

      {/* Logout — fixed to top-right, never disrupts layout */}
      <button onClick={logout} style={styles.logoutBtn}>Logout </button>

      <i><u><h1 style={styles.h1}>~My Dairy</h1></u></i>

      {/* TOP SECTION */}
      <div style={styles.topFlex}>

        {/* DIARY IMAGE */}
        <div
          style={styles.imageContainer}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const emojiDropped = e.dataTransfer.getData("emoji");
            setSticky({ emoji: emojiDropped });
          }}
        >
          {/* EMOJI DROP BOX ON STICKY NOTE */}
          <div style={styles.emojiDropBox}>
            {sticky ? (
              <span style={styles.droppedEmoji}>{sticky.emoji}</span>
            ) : (
              <span style={styles.dropText}>Drop Sticky Here</span>
            )}
          </div>

          {/* DATE INPUT SECTION */}
          <div style={styles.overlay}>
            <label style={styles.label}>Enter Day</label>
            <input
              type="text"
              placeholder="e.g., Monday"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={styles.dateInput}
            />
          </div>

          {/* ADD ENTRY BUTTON */}
          <button onClick={addEntry} style={styles.addButton}>
            Add Entry
          </button>
        </div>

        {/* EMOJI GRID */}
        <div style={styles.emojiContainer}>
          <h3 style={styles.emojiTitle}>Choose Sticky</h3>
          <div style={styles.emojiGrid}>
            {emojis.map((emoji, index) => (
              <div
                key={index}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("emoji", emoji)}
                style={styles.emojiItem}
              >
                {emoji}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* DIARY ENTRIES */}
      <div style={styles.bottomFlex}>
        <u><h1 style={styles.h1}>Diary Entries</h1></u>

        {entries.length === 0 ? (
          <p style={styles.noEntries}>No entries yet</p>
        ) : (
          <div style={styles.entriesGrid}>
            {entries.map((entry) => (
              <div key={entry._id} style={styles.card}>
                <h2 style={styles.entryEmoji}>{entry.emoji}</h2>
                <p style={styles.entryDate}><strong>Day:</strong> {entry.date}</p>
                <button
                  onClick={() => deleteEntry(entry._id)}
                  style={styles.deleteButton}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= STYLES ================= */
const styles = {

  mainContainer: {
    fontFamily: "Arial, sans-serif",
    margin: "10px auto",
    maxWidth: "1200px",
    padding: "0 20px",
    textAlign: "center",
  },

  // Fixed top-right — never affects page flow
  logoutBtn: {
    position: "fixed",
    top: "18px",
    right: "24px",
    zIndex: 999,
    padding: "10px 18px",
    backgroundColor: "#f44336",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "bold",
    cursor: "pointer",
    boxShadow: "0 3px 10px rgba(0,0,0,0.2)",
  },

  
h1: {
    fontSize: "46px",
    textAlign: "center",
    fontWeight: "700",
    letterSpacing: "2px",
    margin: "30px 100px 50px 100px",
    fontFamily: "Poppins, sans-serif",
    background: "linear-gradient(180deg, #a7c7fc8e, #ffffffb8)",
    color: "#312e2e",
  },

  topFlex: {
    display: "flex",
    padding: "5px",
    gap: "30px",
    justifyContent: "center",
    flexWrap: "wrap",
  },


  imageContainer: {
    height: "560px",
    width: "450px",
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    borderRadius: "10px",
    position: "relative",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
    border: "1px solid black",
  },

  emojiDropBox: {
    position: "absolute",
    top: "20px",
    right: "65px",
    width: "120px",
    height: "120px",
    backgroundColor: "rgba(254, 230, 8, 0.31)",
    border: "2px dashed #f9a825",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all 0.3s ease",
    zIndex: 10,
  },

  droppedEmoji: { fontSize: "50px" },

  dropText: {
    color: "#795548",
    fontSize: "14px",
    fontWeight: "bold",
    textAlign: "center",
    padding: "5px",
  },

  addButton: {
    position: "absolute",
    top: "380px",
    left: "150px",
    padding: "10px 20px",
    cursor: "pointer",
    fontSize: "25px",
    backgroundColor: "#4CAF50",
    color: "white",
    border: "none",
    borderRadius: "5px",
    fontWeight: "bold",
    boxShadow: "5px 5px 5px rgba(0, 0, 0, 0.26)",
    transition: "background-color 0.3s ease",
  },

  overlay: {
    position: "absolute",
    bottom: "230px",
    left: "110px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    alignItems: "center",
  },

  label: {
    color: "#454545",
    fontSize: "38px",
    textShadow: "1px 1px 2px rgba(255,255,255,0.8)",
  },

  dateInput: {
    padding: "10px",
    width: "210px",
    fontSize: "20px",
    border: "2px solid #0c0c0c",
    borderRadius: "5px",
    backgroundColor: "rgba(255,255,255,0.9)",
    margin: "20px 0",
    textAlign: "center",
  },

  emojiContainer: {
    border: "1px solid #0a0a0a",
    borderRadius: "10px",
    padding: "20px",
    width: "600px",
    overflowY: "auto",
    backgroundColor: "#f1f8d1",
    boxShadow: "10px 10px 10px rgba(0, 0, 0, 0.26)",
    boxSizing: "border-box",
  },

  emojiTitle: {
    marginTop: "0",
    marginBottom: "30px",
    color: "#333",
    fontSize: "30px",
  },

  emojiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(6, 1fr)",
    gap: "15px",
    marginTop: "10px",
  },

  emojiItem: {
    fontSize: "30px",
    padding: "12px",
    textAlign: "center",
    border: "2px solid #e0e0e0",
    borderRadius: "8px",
    cursor: "grab",
    background: "#fafafa",
    boxShadow: "5px 5px 5px rgba(0, 0, 0, 0.26)",
    transition: "all 0.2s ease",
  },

  bottomFlex: {
    padding: "30px 20px",
    marginTop: "20px",
    textAlign: "center",
    borderTop: "2px solid black",
    backgroundColor: "#f2f4ede3",
  },

  entriesGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "20px",
    justifyContent: "center",
  },

  card: {
    padding: "20px",
    width: "250px",
    borderRadius: "12px",
    boxShadow: "0 3px 10px rgba(0,0,0,0.15)",
    textAlign: "center",
    border: "5px solid black",
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "150%",
    backgroundPosition: "center",
    transition: "transform 0.2s ease",
  },

  entryEmoji: { fontSize: "50px", margin: "10px 0" },

  entryDate: { fontSize: "16px", color: "#555", margin: "10px 0" },

  deleteButton: {
    marginTop: "15px",
    padding: "8px 20px",
    backgroundColor: "#f44336",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
    transition: "background-color 0.3s ease",
  },

  noEntries: {
    textAlign: "center",
    color: "#999",
    fontSize: "18px",
    marginTop: "20px",
  },
};

export default App;