const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const multer = require("multer");
const fs = require("fs").promises;
const path = require("path");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, "../data.json");

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// Static file serving for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Multer configuration for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads');
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Helper: Generate consistent groupId from groupName
function generateGroupId(groupName) {
  // Simple hash function for consistent groupId across users with same group name
  let hash = 0;
  const normalized = groupName.toLowerCase().trim();
  for (let i = 0; i < normalized.length; i++) {
    hash = ((hash << 5) - hash) + normalized.charCodeAt(i);
    hash = hash & hash; // Convert to 32bit integer
  }
  return 'grp_' + Math.abs(hash).toString(36);
}

// Helper: Load Data
async function loadData() {
  try {
    const data = await fs.readFile(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("[loadData] Error:", error);
    if (error.code === "ENOENT") {
      // Create default DB if not exists
      const defaultData = { users: [], notes: [] };
      await saveData(defaultData);
      return defaultData;
    }
    throw error;
  }
}

// Helper: Save Data
async function saveData(data) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2));
}

// Routes
app.get("/", (req, res) => {
  res.json({ message: "Modern AI Notes Server is running with Persistence!" });
});

// Auth Routes
app.post("/api/login", async (req, res) => {
  console.log('[/api/login] Request received:', req.body);
  try {
    const { username, groupName } = req.body;
    if (!username) {
      console.log('[/api/login] Missing username');
      return res.status(400).json({ error: "Username required" });
    }
    if (!groupName) {
      console.log('[/api/login] Missing groupName');
      return res.status(400).json({ error: "Group Name required" });
    }

    console.log('[/api/login] Loading data from DB...');
    const db = await loadData();
    console.log('[/api/login] DB loaded, users count:', db.users.length);
    
    // Generate consistent groupId from groupName
    const groupId = generateGroupId(groupName);
    console.log('[/api/login] Generated groupId:', groupId, 'for groupName:', groupName);
    
    let user = db.users.find((u) => u.username === username);

    if (!user) {
      console.log('[/api/login] Creating new user:', username);
      user = {
        id: Math.random().toString(36).substring(2, 9),
        username,
        email: `${username}@example.com`,
        groupId: groupId, // Consistent groupId based on groupName
        groupName: groupName, // Store groupName for reference
        isAdmin: false,
      };
      db.users.push(user);
      await saveData(db);
      console.log('[/api/login] New user created and saved:', user.id, 'groupId:', user.groupId);
    } else {
      console.log('[/api/login] Existing user found:', user.id);
      // Update groupId and groupName if user logs in with different group
      if (user.groupId !== groupId || user.groupName !== groupName) {
        console.log('[/api/login] Updating user groupId from', user.groupId, 'to', groupId);
        user.groupId = groupId;
        user.groupName = groupName;
        await saveData(db);
        console.log('[/api/login] User group updated');
      }
    }
    console.log('[/api/login] Sending response:', user);
    res.json(user);
  } catch (error) {
    console.error('[/api/login] ERROR:', error);
    res.status(500).json({ error: "Internal Server Error", message: error.message });
  }
});

// File Upload Endpoint
app.post("/api/upload", upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Generate file URL
    const fileUrl = `http://localhost:${port}/uploads/${req.file.filename}`;
    
    console.log(`[Upload] File uploaded: ${req.file.originalname} -> ${req.file.filename}`);
    
    res.json({
      success: true,
      filename: req.file.originalname,
      url: fileUrl,
      size: req.file.size
    });
  } catch (error) {
    console.error("[Upload] Error:", error);
    res.status(500).json({ error: "Upload failed", message: error.message });
  }
});

// Note Routes
app.get("/api/notes", async (req, res) => {
  try {
    const { userId, groupId } = req.query;
    if (!userId || !groupId) return res.status(400).json({ error: "User ID and Group ID required" });

    const db = await loadData();
    const groupNotes = db.notes
      .filter((n) => n.groupId === groupId)
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    res.json(groupNotes);
  } catch (error) {
    console.error("[GET /api/notes] Error:", error);
    res.status(500).json({ error: "Internal Server Error", message: error.message });
  }
});

app.post("/api/notes", async (req, res) => {
  try {
    const note = req.body;
    if (!note.userId || !note.content) {
      return res.status(400).json({ error: "Invalid note data" });
    }

    const db = await loadData();
    db.notes.push(note);
    await saveData(db);
    res.status(201).json(note);
  } catch (error) {
    console.error("[POST /api/notes] Error:", error);
    res.status(500).json({ error: "Internal Server Error", message: error.message });
  }
});

app.put("/api/notes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updatedNote = req.body;

    const db = await loadData();
    const index = db.notes.findIndex((n) => n.id === id);

    if (index === -1) return res.status(404).json({ error: "Note not found" });

    db.notes[index] = updatedNote;
    await saveData(db);
    res.json(updatedNote);
  } catch (error) {
    console.error("[PUT /api/notes] Error:", error);
    res.status(500).json({ error: "Internal Server Error", message: error.message });
  }
});

app.delete("/api/notes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const db = await loadData();
    db.notes = db.notes.filter((n) => n.id !== id);
    await saveData(db);
    res.status(204).send();
  } catch (error) {
    console.error("[DELETE /api/notes] Error:", error);
    res.status(500).json({ error: "Internal Server Error", message: error.message });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
