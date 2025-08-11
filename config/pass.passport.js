const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcryptjs');
const User = require('../models/user.model'); // Adjust the path as necessary
require('dotenv').config();


//Google strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Check if user already exists in the database
    const  user = await User.findOne({ googleId: profile.id });
    

    if(user){
        return done(null, user)
    }

    const newUser = await User.create({
      googleId: profile.id,
      name: profile.displayName,
      email: profile.emails[0].value,
    //   thumbnail: profile._json.picture
    })
   
    return done(null, newUser);
  } catch (err) {
    console.error(err);
    return done(err, null);
  }
}));


passport.serializeUser((user, done) => {
  done(null, user._id);
});


passport.deserializeUser(async (userId, done) => {
  try {
    const user = await User.findById({_id: userId });
    if (!user) {
      return done(new Error('User not found'));
    }

    done(null, user);
  } catch (err) {
    console.error(err);
    done(err);
  }
});

module.exports = passport;