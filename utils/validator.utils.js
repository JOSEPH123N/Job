const Joi = require('joi');

const registerSchema = Joi.object({
 name: Joi.string().min(1).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phoneNumber: Joi.string().pattern(/^[0-9]+$/).required(),
  interests: Joi.array().items(Joi.string()),
})


const loginSchema = Joi.object({
      email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});

module.exports={
   registerSchema,
  loginSchema,
  resetPasswordSchema,  
}