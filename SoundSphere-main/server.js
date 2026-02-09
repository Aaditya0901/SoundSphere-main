const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static("public"));

const SECRET_KEY = process.env.JWT_SECRET || "defaultsecretkey"; // Use environment variables

// Database setup
const db = new sqlite3.Database("./music.db", (err) => {
    if (err) console.error("Database connection error:", err.message);
    else console.log("Connected to SQLite database.");
});

// Create tables
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        isAdmin INTEGER DEFAULT 0
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS songs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        artist TEXT,
        filePath TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS playlists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        userId INTEGER,
        FOREIGN KEY (userId) REFERENCES users(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        songId INTEGER,
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (songId) REFERENCES songs(id)
    )`);
});

// Middleware for verifying tokens
const verifyToken = (req, res, next) => {
    const token = req.headers["authorization"];
    if (!token) return res.status(403).json({ error: "Access denied. No token provided." });

    jwt.verify(token.split(" ")[1], SECRET_KEY, (err, decoded) => {
        if (err) return res.status(401).json({ error: "Invalid token" });
        req.user = decoded;
        next();
    });
};

// Signup Route
app.post("/signup", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: "Missing fields" });

        const hashedPassword = await bcrypt.hash(password, 10);
        db.run("INSERT INTO users (username, password) VALUES (?, ?)", [username, hashedPassword], function (err) {
            if (err) return res.status(400).json({ error: "Username already exists" });
            res.json({ message: "User registered successfully", userId: this.lastID });
        });
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
});

// Login Route
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Missing fields" });

    db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        const token = jwt.sign({ id: user.id, isAdmin: user.isAdmin }, SECRET_KEY, { expiresIn: "2h" });
        res.json({ token, userId: user.id, isAdmin: user.isAdmin });
    });
});

// Logout Route
app.post("/logout", verifyToken, (req, res) => {
    // The actual logout logic will be handled on the client-side
    res.json({ message: "Logout successful" });
  });  

  app.post("/playlists", verifyToken, (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Missing playlist name" });
  
    db.run("INSERT INTO playlists (name, userId) VALUES (?, ?)", [name, req.user.id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Playlist created successfully", playlistId: this.lastID });
    });
  });

  app.post("/playlists/:playlistId/songs", verifyToken, (req, res) => {
    const { songId } = req.body;
    const playlistId = req.params.playlistId;
    if (!songId) return res.status(400).json({ error: "Missing song ID" });
  
    db.run("INSERT INTO playlist_songs (playlistId, songId) VALUES (?, ?)", [playlistId, songId], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Song added to playlist successfully" });
    });
  });
  
  app.get("/playlists", verifyToken, (req, res) => {
    db.all("SELECT * FROM playlists WHERE userId = ?", [req.user.id], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  });
  

// Fetch Songs Route
app.get("/songs", (req, res) => {
    db.all("SELECT * FROM songs", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add to Favorites (Protected)
app.post("/favorites", verifyToken, (req, res) => {
    const { songId } = req.body;
    if (!songId) return res.status(400).json({ error: "Missing song ID" });

    db.run("INSERT INTO favorites (userId, songId) VALUES (?, ?)", [req.user.id, songId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Added to favorites", favoriteId: this.lastID });
    });
});

// Fetch User Favorites (Protected)
app.get("/favorites", verifyToken, (req, res) => {
    db.all(
        "SELECT songs.* FROM favorites JOIN songs ON favorites.songId = songs.id WHERE favorites.userId = ?",
        [req.user.id],
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        }
    );
});

// Delete a Song (Admin Only)
app.delete("/songs/:id", verifyToken, (req, res) => {
    if (!req.user.isAdmin) return res.status(403).json({ error: "Unauthorized access" });

    const songId = req.params.id;
    db.run("DELETE FROM songs WHERE id = ?", [songId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Song not found" });
        res.json({ message: "Song deleted successfully" });
    });
});

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
