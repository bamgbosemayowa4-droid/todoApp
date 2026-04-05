const { authenticateUser, registerUser } = require("../services/authService");
const logger = require("../config/logger");

function renderSignup(req, res) {
  res.render("auth/signup", { pageTitle: "Sign Up" });
}

function renderLogin(req, res) {
  res.render("auth/login", { pageTitle: "Login" });
}

async function signup(req, res, next) {
  try {
    const user = await registerUser(req.body);

    req.session.user = {
      id: user._id.toString(),
      username: user.username
    };
    req.session.successMessage = "Account created successfully.";

    logger.info("User signed up", { username: user.username });
    res.redirect("/tasks");
  } catch (error) {
    logger.warn("Signup failed", { message: error.message });
    req.session.errorMessage = error.message;
    if (error.statusCode && error.statusCode < 500) {
      return res.redirect("/signup");
    }
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await authenticateUser(req.body);

    req.session.user = {
      id: user._id.toString(),
      username: user.username
    };
    req.session.successMessage = "Welcome back.";

    logger.info("User logged in", { username: user.username });
    res.redirect("/tasks");
  } catch (error) {
    logger.warn("Login failed", { message: error.message });
    req.session.errorMessage = error.message;
    if (error.statusCode && error.statusCode < 500) {
      return res.redirect("/login");
    }
    next(error);
  }
}

function logout(req, res, next) {
  const username = req.session.user ? req.session.user.username : "unknown";

  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    logger.info("User logged out", { username });
    res.redirect("/login");
  });
}

module.exports = {
  renderSignup,
  renderLogin,
  signup,
  login,
  logout
};
