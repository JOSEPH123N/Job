const validate = (schema) => {
  return (req, res, next) => {
    const payload = {
      ...req.body,
      ...req.params,
      ...req.query,
    };

    const { error } = schema.validate(payload, { abortEarly: false });

    if (error) {
      console.log("Validation payload:", payload);
      console.log("Joi error:", error);

      const validationError = new Error("Validation failed");
      validationError.statusCode = 400;
      validationError.message = error.details.map((err) => err.message);
      return next(validationError);
    }

    next();
  };
};

module.exports = validate;
