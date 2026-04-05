const logger = require("../config/logger");

function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;

  logger.error("Unhandled application error", {
    statusCode,
    message: error.message,
    path: req.originalUrl
  });

  if (res.headersSent) {
    return next(error);
  }

  res.status(statusCode).render("error", {
    pageTitle: "Something went wrong",
    statusCode,
    message: statusCode === 500 ? "An unexpected error occurred." : error.message
  });
}

module.exports = errorHandler;
