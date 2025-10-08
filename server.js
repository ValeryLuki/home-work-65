require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const dataRoutes = require('./routes/data');
require('./config/passport');
const { connectDB } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'keyboard cat';
const isProduction = process.env.NODE_ENV === 'production';


app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


app.set('trust proxy', process.env.TRUST_PROXY === 'true');
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      maxAge: 1000 * 60 * 60 * 24 * 7, 
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());


connectDB()
  .then((db) => {
    console.log('MongoDB connected');
    app.locals.db = db;
    console.log('DB saved to app.locals.db');

   
    app.use('/', authRoutes);
    app.use('/', dataRoutes);

    app.get('/', (req, res) => {
      res.json({ message: 'Express + Passport + MongoDB server is running' });
    });

    
    app.listen(PORT, () => {
      console.log(`Server started on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
