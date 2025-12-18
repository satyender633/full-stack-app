require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";

// Middleware
app.use(cors());
app.use(express.json());

// In-memory database
const db = {
  users: [
    // Sample user for testing
    {
      id: 1,
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      password: bcrypt.hashSync("password123", 10), // hashed password
      createdAt: new Date().toISOString(),
    },
  ],
  sessions: [], // Store active sessions/tokens
};

// Helper function to generate user ID
const generateUserId = () => {
  return db.users.length > 0 ? Math.max(...db.users.map((u) => u.id)) + 1 : 1;
};

// Helper function to find user by email
const findUserByEmail = (email) => {
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
};

// Helper function to generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access token required",
    });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    const user = db.users.find((u) => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    req.user = user;
    next();
  });
};

// ==================== AUTH ENDPOINTS ====================

// POST /api/v1/auth/signup
app.post("/api/v1/auth/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    // Password length validation
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    // Check if user already exists
    if (findUserByEmail(email)) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: generateUserId(),
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);

    // Generate token
    const token = generateToken(newUser.id);

    // Store session
    db.sessions.push({
      userId: newUser.id,
      token,
      createdAt: new Date().toISOString(),
    });

    console.log("Signup successful:", { email: newUser.email, id: newUser.id });

    // Return user data without password
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: userWithoutPassword,
        token,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// POST /api/v1/auth/login
app.post("/api/v1/auth/login", async (req, res) => {
  try {
    const { email, password, remember } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find user
    const user = findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate token (extend expiry if remember is true)
    const tokenExpiry = remember ? "30d" : "7d";
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
      expiresIn: tokenExpiry,
    });

    // Store session
    db.sessions.push({
      userId: user.id,
      token,
      createdAt: new Date().toISOString(),
    });

    console.log("Login successful:", { email: user.email, id: user.id });

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: userWithoutPassword,
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// POST /api/v1/auth/logout
app.post("/api/v1/auth/logout", authenticateToken, (req, res) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    // Remove session from in-memory store
    db.sessions = db.sessions.filter((s) => s.token !== token);

    console.log("Logout successful:", { userId: req.user.id });

    res.json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// GET /api/v1/auth/me - Get current user
app.get("/api/v1/auth/me", authenticateToken, (req, res) => {
  try {
    const { password: _, ...userWithoutPassword } = req.user;

    res.json({
      success: true,
      data: {
        user: userWithoutPassword,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// ==================== USER ENDPOINTS ====================

// GET /api/v1/users - Get all users (protected)
app.get("/api/v1/users", authenticateToken, (req, res) => {
  try {
    const usersWithoutPasswords = db.users.map(({ password, ...user }) => user);

    res.json({
      success: true,
      data: {
        users: usersWithoutPasswords,
        total: usersWithoutPasswords.length,
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// GET /api/v1/users/:id - Get user by ID (protected)
app.get("/api/v1/users/:id", authenticateToken, (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = db.users.find((u) => u.id === userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: {
        user: userWithoutPassword,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// ==================== STATS ENDPOINTS ====================

// GET /api/v1/stats/dashboard - Get dashboard statistics (protected)
app.get("/api/v1/stats/dashboard", authenticateToken, (req, res) => {
  try {
    const stats = {
      totalUsers: db.users.length,
      activeSessions: db.sessions.length,
      newUsersToday: db.users.filter((u) => {
        const today = new Date().toDateString();
        const userDate = new Date(u.createdAt).toDateString();
        return today === userDate;
      }).length,
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// ==================== HEALTH CHECK ====================

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log("\n=== Sample Test User ===");
  console.log("Email: john@example.com");
  console.log("Password: password123");
  console.log("=======================\n");
});
