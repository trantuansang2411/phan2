const express = require('express');
const router = express.Router();
const User = require('../models/User');
// POST /api/auth/register - Register new user
router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = new User({ username, password });
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(400).json({ message: 'Error registering user', error: error.message });
    }
});
// POST /api/auth/login - Login user
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(400).json({ message: 'Invalid username or password' });
        }
        req.session.userId = user._id;
        //Express-session will auto set cookie, but let's send confirmation
        res.cookie('sid', req.sessionID, {
            httpOnly: true,
            secure: false, // Set to true if using HTTPS
            maxAge: 1000 * 60 * 60
        }); // 1 hour

        res.json({ message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
});

// POST /api/auth/logout - Logout user
router.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ message: 'Error logging out', error: err.message });
        }
        // Clear cookie
        res.clearCookie('sid');
        res.clearCookie("connect.sid"); //default name
        res.json({ message: 'Logout successful' });
    });

});

router.get('/profile', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ message: 'Not authenticated' });
    }
    const user = await User.findById(req.session.userId).select('-password');
    res.json(user);
});

module.exports = router;