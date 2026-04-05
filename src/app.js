const express = require("express");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const methodOverride = require("method-override");
const morgan = require("morgan");

const indexRoutes = require("./routes/indexRoutes");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const logger = require("./config/logger");

function createSessionStore() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || process.env.NODE_ENV === "test") {
    return undefined;
  }

  return MongoStore.create({
    mongoUrl: mongoUri,
    collectionName: "sessions"
  });
}

function createApp() {
  const app = express();

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views"));

  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(methodOverride("_method"));
  app.use(express.static(path.join(__dirname, "..", "public")));
  app.use(
    morgan("dev", {
      stream: {
        write: (message) => logger.http(message.trim())
      }
    })
  );

  app.use(
    session({
      secret: process.env.SESSION_SECRET || "development-secret",
      resave: false,
      saveUninitialized: false,
      store: createSessionStore(),
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 24
      }
    })
  );

  app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    res.locals.errorMessage = req.session.errorMessage || null;
    res.locals.successMessage = req.session.successMessage || null;

    delete req.session.errorMessage;
    delete req.session.successMessage;
    next();
  });

  app.use("/", indexRoutes);
  app.use("/", authRoutes);
  app.use("/tasks", taskRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
