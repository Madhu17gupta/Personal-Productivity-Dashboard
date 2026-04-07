const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ================= DB CONNECT =================
const db = new sqlite3.Database("./Personal.db", (err) => {
  if (err) {
    console.error("DB Error:", err.message);
  } else {
    console.log("Connected to SQLite DB ✅");
  }
});

// ================= TEST API =================
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

// ================= GET TASKS =================
app.get("/tasks", (req, res) => {
  db.all("SELECT * FROM Tasks", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

// ================= ADD TASK =================
app.post("/tasks", (req, res) => {
  const { title, status, priority, dueDate } = req.body;

  const query = `
    INSERT INTO Tasks (title, status, priority, dueDate)
    VALUES (?, ?, ?, ?)
  `;

  db.run(query, [title, status, priority, dueDate], function (err) {
    if (err) return res.status(500).json(err);

    res.json({
      id: this.lastID,
      title,
      status,
      priority,
      dueDate,
    });
  });
});

// ================= DELETE TASK =================
app.delete("/tasks/:id", (req, res) => {
  const id = req.params.id;

  db.run("DELETE FROM Tasks WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json(err);

    res.json({ message: "Deleted ✅" });
  });
});

// ================= START SERVER =================
app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});