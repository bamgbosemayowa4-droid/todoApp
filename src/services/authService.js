const bcrypt = require("bcrypt");

const User = require("../models/User");

async function registerUser({ username, password }) {
  const normalizedUsername = (username || "").trim();
  const normalizedPassword = (password || "").trim();

  if (!normalizedUsername || !normalizedPassword) {
    const error = new Error("Username and password are required.");
    error.statusCode = 400;
    throw error;
  }

  const existingUser = await User.findOne({ username: normalizedUsername });
  if (existingUser) {
    const error = new Error("Username already exists.");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(normalizedPassword, 10);
  const user = await User.create({
    username: normalizedUsername,
    password: hashedPassword
  });

  return user;
}

async function authenticateUser({ username, password }) {
  const normalizedUsername = (username || "").trim();
  const normalizedPassword = (password || "").trim();

  if (!normalizedUsername || !normalizedPassword) {
    const error = new Error("Username and password are required.");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ username: normalizedUsername });
  if (!user) {
    const error = new Error("Invalid username or password.");
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(normalizedPassword, user.password);
  if (!isMatch) {
    const error = new Error("Invalid username or password.");
    error.statusCode = 401;
    throw error;
  }

  return user;
}

module.exports = {
  registerUser,
  authenticateUser
};
