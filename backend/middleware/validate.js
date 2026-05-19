const validateComplaint = (req, res, next) => {
  const { name, email, title, description, category, location } = req.body;
  if (!name || !email || !title || !description || !category || !location) {
    return res.status(400).json({ message: "All fields are required" });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }
  next();
};

module.exports = { validateComplaint };