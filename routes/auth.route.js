const express = require('express');
const router = express.Router();
const {registerSchema, loginSchema, resetPasswordSchema}= require('../utils/validator.utils')
const authController = require("../controllers/auth.controller");
const validate= require('../middlewares/validation.middleware')
const passport = requre("../config/pass.passport");
const jwt = require('jsonwebtoken');
const authMiddlewareHandler = require('../middlewares/auth.middleware');
require('dotenv').config();



router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", authMiddlewareHandler, authController.getMe)
//  POST for reset-password
rpouter.post("/forgot-password", authController.forgotPassword)
router.post("/reset-password", validate(resetPasswordSchema), authController.resetPassword);
router.post("/verify-number/requestPhoneVerification", authController.requestOTP);
router.post("/verify-number/confirmPhone", authController.confirmOTP);


// Start Google login (redirect to Google )
router.get("/google", passport.authenticate('google', {
  scope: ['profile', 'email']
}));


// Callback route for Google to redirect to after authentication
// router.get('/auth/google/callback', passport.authenticate('google', { failureRedirect: false }), (req, res) => {
//     res.redirect('http://localhost:4000')
// })


router.get("/google/callback", passport.authenticate("google", {session: false, failureRedirect: "/"}), authController.socialLogin);


router.get('/logout', (req, res) => {
    req.logout((error) => {
        if (error) {
            return res.status(500).json({ error: 'Something went wrong' })
        }

        res.status(204).send()
    })
})


// app.get('/me', ensureAuthenticated, (req, res) => {
//     res.json({ id: req.user._id, name: req.user.name, email: req.user.email }) 
// })
module.exports=router