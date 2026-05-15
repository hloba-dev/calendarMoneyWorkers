require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');

const authRouter = require('./routes/auth');
const apiRouter = require('./routes/api');
const requireAuth = require('./middleware/requireAuth');

const PORT = parseInt(process.env.PORT, 10) || 3000;
const MONGO_URI = process.env.MONGO_URI;
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev_only_change_me';

if (!MONGO_URI) {
  console.error('MONGO_URI is not set in .env');
  process.exit(1);
}
if (!process.env.AUTH_LOGIN || !process.env.AUTH_PASSWORD) {
  console.error('AUTH_LOGIN / AUTH_PASSWORD are not set in .env');
  process.exit(1);
}

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  })
);

app.use('/', authRouter);
app.use('/api', apiRouter);

app.get('/', requireAuth, (req, res) => {
  res.render('calendar', { user: req.session.user });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'internal_error' });
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Mongo connection error:', err);
    process.exit(1);
  });
