require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

// Middleware
app.use(express.json());
app.use(cors({ origin: '*' }));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.error("MongoDB Connection Error:", err));

// Lawyer Schema & Model
const lawyerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    specialization: { type: String, required: true },
    experience: { type: Number, required: true },
    location: { type: String, required: true },
    contact: { type: String, required: true },
    fees: { type: Number, required: true }
});
const Lawyer = mongoose.model('Lawyer', lawyerSchema);

// User Schema & Model
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});
const User = mongoose.model('User', userSchema);

// Authentication Middleware
const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ message: "Access Denied. No token provided." });

    try {
        const verified = jwt.verify(token.replace('Bearer ', ''), JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).json({ message: "Invalid token." });
    }
};

// Test API
app.get('/', (req, res) => {
    res.send("LegalPulse API is Running!");
});

// Lawyer APIs
app.get('/api/lawyers', async (req, res) => {
    try {
        const lawyers = await Lawyer.find();
        res.json(lawyers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/lawyers/:id', async (req, res) => {
    try {
        const lawyer = await Lawyer.findById(req.params.id);
        if (!lawyer) return res.status(404).json({ message: "Lawyer not found" });
        res.json(lawyer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/lawyers', async (req, res) => {
    try {
        const newLawyer = new Lawyer(req.body);
        await newLawyer.save();
        res.status(201).json(newLawyer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/lawyers/:id', async (req, res) => {
    try {
        const updatedLawyer = await Lawyer.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedLawyer) return res.status(404).json({ message: "Lawyer not found" });
        res.json(updatedLawyer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/lawyers/:id', async (req, res) => {
    try {
        const deletedLawyer = await Lawyer.findByIdAndDelete(req.params.id);
        if (!deletedLawyer) return res.status(404).json({ message: "Lawyer not found" });
        res.json({ message: "Lawyer deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// User APIs

// Register User with Hashed Password
app.post('/api/users/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();
        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Login User & Generate JWT
app.post('/api/users/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get All Users (Protected Route)
app.get('/api/users', authMiddleware, async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get User by ID (Protected)
app.get('/api/users/:id', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update User (Protected)
app.put('/api/users/:id', authMiddleware, async (req, res) => {
    try {
        const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select("-password");
        if (!updatedUser) return res.status(404).json({ message: "User not found" });
        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete User (Protected)
app.delete('/api/users/:id', authMiddleware, async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);
        if (!deletedUser) return res.status(404).json({ message: "User not found" });
        res.json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start Server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
