const express = require("express");
const session = require('express-session')
const passport = require('passport')
const cors = require("cors");
const { config } = require("dotenv");
const authRoutes = require("./routes/auth.route");
const errorHandler = require("./middlewares/error-handler.middleware");
const responseHandler = require("./middlewares/response-handler.middleware");

config();

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(responseHandler);
app.use(session({
    secret: 'session-secret',
    resave: false,
    saveUninitialized: false
}))
app.use(passport.initialize())
app.use(passport.session())

app.use("/api/auth", authRoutes);

app.use(errorHandler);

module.exports = app;
