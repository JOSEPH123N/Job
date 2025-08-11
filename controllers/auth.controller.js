const mongoose = require('mongoose')
const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require("jsonwebtoken");
const crypto = require("crypto-js")

// const errorHandler = require('../middlewares/error-handler.middleware')

const register = async (req, res, next)=>{
    try {
        const {name, email, password, phoneNumber,interests } = req.body;

        const existingUser = await User.findOne({email});
        if(existingUser){
        const error = new Error("Email already exists");
        error.statusCode = 400;
        return next(error); // send to error handler
        }

     const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phoneNumber,
      interests,
    });
     res.success("data", {
      message: "User registered successfully",
      user: {
        id: user._id,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
    }, 201);
    } catch (err) {
        next(err)  //Send any caught error to error handler
    }
}

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      return next(error);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      return next(error);
    }

     const token = jwt.sign(
      { id: user._id, name: user.name},
      process.env.JWT_SECRET
    );

    res.success("data", { user, token }, 200);
  } catch (err) {
    next(err);
  }
};



const getMe = async(req, res, next)=>{
try {
    const user = req.user; // Assuming user is set by auth middleware
    if (!user) {
      return next({ statusCode: 401, message: "Unauthorized" });
    }
    res.success("data", { user }, 200);
  } catch (err) {
    next(err);
  }
}


const forgotPassword = async(req, res, next)=>{
    try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if(!user){
   return next({ statusCode: 404, message: "User not found" });

    // const error = new Error("User not found");
    // error.statusCode = 404;
    // return next(error)

    }

    const token = crypto.randomBytes(32).toString("hex"); // create a secure unique token 
    const resetLink = `http://yourapp.com/reset-password?token=${token}`; //This creates a password reset URL that includes the token in the query string.
    
    user.otpCode = token;
    user.otpExpiresAt = Date.now() + 3600000; // 1 hour
    await user.save();
    console.log(`Reset link: ${resetLink}`); // reset link

    res.success("message", "Password reset link sent to email", 200);




    } catch (err) {
        next(err)
    }
}


//reset Password

const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOne({
      otpCode: token,
      otpExpiresAt: { $gt: Date.now() },
    });

    if (!user) {
      return next({ statusCode: 400, message: "Token is invalid or expired" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.otpCode = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    res.success("message", "Password reset successful", 200);
  } catch (err) {
    next(err);
  }
};

// Logout (client handles token removal)
const logout = async (req, res, next) => {
  try {
    res.success("message", "Logged out successfully", 200);
  } catch (err) {
    next(err);
  }
};
const socialLogin = async (req, res, next)=>{
  try {
    const user = req.user; // passport injects this

    //Generate JWT
    const token = jwt.sign(
      {id: user._id},
      process.env.JWT_SECRET,
      {expiresIn: "7d"}
    )
    return res.success(
      "Login Successful",
      {user, token},
      200
    )
  } catch (error) {
    console.error(error)
    next(error)
  }
}



const requestOTP = async(req, res, next)=>{
try {const {phoneNumber} = req.body;
const user = await User.findOne({phoneNumber})

if(!user){
    return next ({statusCode:404, message: "Phone number not registered"})
}

const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
user.otpCode = otpCode;
user.otpExpiresAt=  Date.now()+ 10 * 60 *1000;
await user.save();
// await axios.post(
//       "https://app.mnotify.com/smsapi",
//       {
//         recipient: phoneNumber,
//         sender: "AppName",
//         message: `Your OTP is ${otpCode}`,
//         is_schedule: false,
//       },
//       {
//         headers: {
//           "Content-Type": "application/json",
//           "Authorization": `Bearer ${process.env.MNOTIFY_API_KEY}`,
//         },
//       }
//     );
res.success("message", "OTP sent via sms", 200)
} catch (err) {
    next(err)
}
};

const confirmOTP =async(req, res, next)=>{


try {
    const {phoneNumber, otpCode}= req.body;
const user = await User.findOne({
    phoneNumber,
    otpCode,
    otpExpiresAt: {$gt: Date.now()}
});

if(!user){
return next({ statusCode: 400, message: "Invalid or expired OTP" });
};

user.isPhoneVerified = true,
user.otpCode= undefined,
user.otpExpiresAt = undefined,
await user.save();
res.success("message", "Phone number verified", 200);

} catch (err) {
    next(err)
}
}
// Confirm OTP
// const confirmOTP = async (req, res, next) => {
//   try {
//     const { phoneNumber, otpCode } = req.body;

//     const user = await User.findOne({
//       phoneNumber,
//       otpCode,
//       otpExpiresAt: { $gt: Date.now() },
//     });

//     if (!user) {
//       return next({ statusCode: 400, message: "Invalid or expired OTP" });
//     }

//     user.isPhoneVerified = true;
//     user.otpCode = undefined;
//     user.otpExpiresAt = undefined;
//     await user.save();

//     res.success("message", "Phone number verified", 200);
//   } catch (err) {
//     next(err);
//   }
// };
module.exports={
register,
logout,
login,
forgotPassword,
socialLogin,
resetPassword,
getMe,
requestOTP,
confirmOTP
}