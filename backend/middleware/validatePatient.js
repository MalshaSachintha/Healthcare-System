const validatePatient = (req, res, next) => {
  const {
    fullName,
    dateOfBirth,
    email,
    primaryPhone,
    privacyConsent,
    dataConsent,
  } = req.body;

  if (!fullName || !dateOfBirth || !email || !primaryPhone) {
    return res
      .status(400)
      .json({ status: "error", message: "Missing required fields" });
  }

  if (!privacyConsent || !dataConsent) {
    return res
      .status(400)
      .json({ status: "error", message: "Consent is required" });
  }

  next();
};

export default validatePatient;
