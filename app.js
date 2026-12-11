require('dotenv').config();

const express = require('express');
const createError = require('http-errors');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');

// ==================== Routes ====================

const indexRouter = require('./routes/index');
const applicantRouter = require('./routes/applicants/applicant.routes');
const managerRouter = require('./routes/managers/mangersRoutes');
const signinRouter = require('./routes/auth/signin');
const adminRouter = require('./routes/admin/admin.routes');

// ==================== Initialize Express ====================

const app = express();

// ==================== View Engine ====================

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// ==================== Middleware ====================

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ==================== Register Routes ====================

app.use('/', indexRouter);
app.use('/applicants', applicantRouter);
app.use('/managers', managerRouter);
app.use('/auth', signinRouter);
app.use('/admin', adminRouter);

// ==================== 404 Handler ====================

app.use((req, res, next) => {
  next(createError(404));
});

// ==================== Error Handler ====================

app.use((err, req, res, next) => {
  res.locals.message = err.message;

  res.locals.error =
      req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;