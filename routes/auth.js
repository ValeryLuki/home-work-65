const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const passport = require('passport');
const userStore = require('../utils/userStore');



router.post('/register', async (req, res) => {
try {
const { email, password, displayName } = req.body;
if (!email || !password) return res.status(400).json({ error: 'Email and password required' });


const existing = await userStore.findByEmail(email);
if (existing) return res.status(409).json({ error: 'Email already registered' });


const saltRounds = 10;
const passwordHash = await bcrypt.hash(password, saltRounds);
const user = await userStore.createUser({ email, passwordHash, displayName });



req.login(user, err => {
if (err) return res.status(500).json({ error: 'Login after register failed' });
return res.status(201).json({ message: 'Registered and logged in', user: { id: user.id, email: user.email, displayName: user.displayName } });
});
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Server error' });
}
});



router.post('/login', (req, res, next) => {
passport.authenticate('local', (err, user, info) => {
if (err) return next(err);
if (!user) return res.status(401).json({ error: info?.message || 'Login failed' });
req.login(user, (err) => {
if (err) return next(err);

const safeUser = { id: user.id, email: user.email, displayName: user.displayName };
return res.json({ message: 'Logged in', user: safeUser });
});
})(req, res, next);
});



router.get('/logout', (req, res) => {
req.logout(() => {

req.session.destroy(err => {
if (err) console.error('Session destroy error:', err);
res.clearCookie('connect.sid');
return res.json({ message: 'Logged out' });
});
});
});


module.exports = router;