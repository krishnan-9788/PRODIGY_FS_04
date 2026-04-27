const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Register User
exports.register = async (req, res) => {
    console.log('Register attempt:', req.body.username);
    try {
        const { username, password } = req.body;
        
        let user = await User.findOne({ username });
        if (user) {
            console.log('Register failed: User already exists');
            return res.status(400).json({ message: 'User already exists' });
        }

        user = new User({ username, password });
        await user.save();

        console.log('Register success:', username);
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.status(201).json({ token, user: { id: user._id, username: user.username } });
    } catch (err) {
        console.error('Register error:', err.message);
        res.status(500).json({ message: err.message });
    }
};

// Login User
exports.login = async (req, res) => {
    console.log('Login attempt:', req.body.username);
    try {
        const { username, password } = req.body;
        
        const user = await User.findOne({ username });
        if (!user) {
            console.log('Login failed: User not found');
            return res.status(400).json({ message: 'User not found' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            console.log('Login failed: Incorrect password');
            return res.status(400).json({ message: 'Incorrect password' });
        }

        console.log('Login success:', username);
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user._id, username: user.username } });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ message: err.message });
    }
};

// Get current user info (optional but useful)
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
