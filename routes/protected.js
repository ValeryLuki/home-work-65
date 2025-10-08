const express = require('express');
const router = express.Router();
const ensureAuthenticated = require('../middleware/ensureAuthenticated');


router.get('/protected', ensureAuthenticated, (req, res) => {

res.json({ message: 'This is a protected resource', user: { id: req.user.id, email: req.user.email, displayName: req.user.displayName } });
});


module.exports = router;