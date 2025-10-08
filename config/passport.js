const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const userStore = require('../utils/userStore');


passport.use(
new LocalStrategy({ usernameField: 'email', passwordField: 'password' }, async (email, password, done) => {
try {
const user = await userStore.findByEmail(email);
if (!user) return done(null, false, { message: 'Incorrect email or password.' });
const match = await bcrypt.compare(password, user.passwordHash);
if (!match) return done(null, false, { message: 'Incorrect email or password.' });
return done(null, user);
} catch (err) {
return done(err);
}
})
);


passport.serializeUser((user, done) => {
done(null, user.id);
});


passport.deserializeUser(async (id, done) => {
try {
const user = await userStore.findById(id);
done(null, user || false);
} catch (err) {
done(err);
}
});