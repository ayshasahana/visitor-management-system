const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./config/db");
const jwt = require("jsonwebtoken");

const app = express();

// ================= SECRET KEY =================
const SECRET_KEY = "mysecretkey123vsm";

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  res.send("Visitor Management API Running");
});


// ==================================================
// ================= AUTH MIDDLEWARE =================
// ==================================================
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(401).json({ message: "Token required" });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }

    req.user = user;
    next();
  });
}


// ==================================================
// ================= ADMIN REGISTER =================
// ==================================================
app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = "INSERT INTO admins (email, password) VALUES (?, ?)";

    db.query(sql, [email, hashedPassword], (err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Error registering admin" });
      }

      res.json({ message: "Admin registered successfully" });
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
});


// ==================================================
// ================= ADMIN LOGIN =================
// ==================================================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM admins WHERE email = ?";

  db.query(sql, [email], async (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Server error" });
    }

    if (result.length === 0) {
      return res.status(400).json({ message: "Admin not found" });
    }

    const admin = result[0];

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token: token
    });
  });
});


// ==================================================
// ================= ADD VISITOR (ADMIN) =================
// ==================================================
app.post("/add-visitor", authenticateToken, (req, res) => {
  const {
    full_name,
    phone,
    email,
    id_number,
    person_to_meet,
    purpose
  } = req.body;

  const sql = `
    INSERT INTO visitors 
    (full_name, phone, email, id_number, person_to_meet, purpose, checkin_time) 
    VALUES (?, ?, ?, ?, ?, ?, NOW())
  `;

  db.query(
    sql,
    [full_name, phone, email, id_number, person_to_meet, purpose],
    (err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Error adding visitor" });
      }

      res.json({ message: "Visitor added successfully" });
    }
  );
});


// ==================================================
// ================= ADD VISITOR (PUBLIC) =================
// ==================================================
app.post("/public/add-visitor", (req, res) => {
  const {
    full_name,
    phone,
    email,
    id_number,
    person_to_meet,
    purpose
  } = req.body;

  const sql = `
    INSERT INTO visitors 
    (full_name, phone, email, id_number, person_to_meet, purpose, checkin_time) 
    VALUES (?, ?, ?, ?, ?, ?, NOW())
  `;

  db.query(
    sql,
    [full_name, phone, email, id_number, person_to_meet, purpose],
    (err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Error check-in visitor" });
      }

      res.json({ message: "Visitor checked in successfully" });
    }
  );
});


// ==================================================
// ================= GET VISITORS =================
// ==================================================
app.get("/visitors", authenticateToken, (req, res) => {
  const sql = "SELECT * FROM visitors ORDER BY checkin_time DESC";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Error fetching visitors" });
    }

    res.json(result);
  });
});


// ==================================================
// ================= CHECKOUT VISITOR =================
// ==================================================
app.put("/checkout/:id", authenticateToken, (req, res) => {
  const visitorId = req.params.id;

  const sql = "UPDATE visitors SET checkout_time = NOW() WHERE id = ?";

  db.query(sql, [visitorId], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Error checking out visitor" });
    }

    res.json({ message: "Visitor checked out successfully" });
  });
});


// ==================================================
// ================= DELETE VISITOR =================
// ==================================================
app.delete("/delete-visitor/:id", authenticateToken, (req, res) => {
  const visitorId = req.params.id;

  const sql = "DELETE FROM visitors WHERE id = ?";

  db.query(sql, [visitorId], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Error deleting visitor" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Visitor not found" });
    }

    res.json({ message: "Visitor deleted successfully" });
  });
});


// ==================================================
// ================= DASHBOARD API =================
// ==================================================
app.get("/dashboard", authenticateToken, (req, res) => {

  const totalQuery = "SELECT COUNT(*) AS total FROM visitors";
  const checkinQuery = "SELECT COUNT(*) AS checkin FROM visitors WHERE checkout_time IS NULL";
  const checkoutQuery = "SELECT COUNT(*) AS checkout_count FROM visitors WHERE checkout_time IS NOT NULL";

  db.query(totalQuery, (err, totalResult) => {
    if (err) return res.status(500).json({ message: "Error fetching total visitors" });

    db.query(checkinQuery, (err, checkinResult) => {
      if (err) return res.status(500).json({ message: "Error fetching checkin visitors" });

      db.query(checkoutQuery, (err, checkoutResult) => {
        if (err) return res.status(500).json({ message: "Error fetching checkout visitors" });

        res.json({
          total_visitors: totalResult[0].total,
          checked_in: checkinResult[0].checkin,
          checked_out: checkoutResult[0].checkout_count
        });
      });
    });
  });
});


// ==================================================
// ================= START SERVER =================
// ==================================================
app.listen(5000, "0.0.0.0", () => {
  console.log("Server running on port 5000 and accepting external connections");
});
