const express = require('express');
const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session && req.session.user) return res.redirect('/');
  res.render('login', { error: null });
});

router.post('/login', (req, res) => {
  const { login, password } = req.body || {};
  const expectedLogin = process.env.AUTH_LOGIN;
  const expectedPassword = process.env.AUTH_PASSWORD;

  if (
    typeof login === 'string' &&
    typeof password === 'string' &&
    login === expectedLogin &&
    password === expectedPassword
  ) {
    req.session.user = { login };
    return res.redirect('/');
  }

  res.status(401).render('login', { error: 'Неверный логин или пароль' });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
});

module.exports = router;
