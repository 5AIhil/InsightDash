const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection (mocked/local)
mongoose.connect('mongodb://127.0.0.1:27017/insightdash', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

// Schema & Model
const telemetrySchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  deviceId: { type: String, required: true },
  metricValue: { type: Number, required: true }
});

// Compound index for read optimization
telemetrySchema.index({ deviceId: 1, timestamp: -1 });

const Telemetry = mongoose.model('Telemetry', telemetrySchema);

// Auth Route
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Basic mock authentication
  if (username === 'admin' && password === 'admin') {
    const token = jwt.sign({ username, role: 'admin' }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({ token });
  }
  
  if (username === 'user' && password === 'user') {
    const token = jwt.sign({ username, role: 'user' }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({ token });
  }

  res.status(401).json({ error: 'Invalid credentials' });
});

// RBAC Middleware
const checkAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admins only' });
    }
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Protected Data Route
app.get('/api/data', checkAdmin, async (req, res) => {
  try {
    // Return dummy data for MVP since db might be empty
    const dummyData = [
      { timestamp: new Date(Date.now() - 50000).toISOString(), deviceId: 'dev-1', metricValue: 42 },
      { timestamp: new Date(Date.now() - 40000).toISOString(), deviceId: 'dev-1', metricValue: 48 },
      { timestamp: new Date(Date.now() - 30000).toISOString(), deviceId: 'dev-1', metricValue: 45 },
      { timestamp: new Date(Date.now() - 20000).toISOString(), deviceId: 'dev-1', metricValue: 50 },
      { timestamp: new Date(Date.now() - 10000).toISOString(), deviceId: 'dev-1', metricValue: 47 }
    ];
    
    // In a real app we'd fetch from DB:
    // const data = await Telemetry.find({ deviceId: 'dev-1' }).sort({ timestamp: -1 }).limit(10);
    
    res.json(dummyData);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
