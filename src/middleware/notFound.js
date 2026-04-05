function notFound(req, res) {
  res.status(404).render("error", {
    pageTitle: "Page Not Found",
    statusCode: 404,
    message: "The page you are looking for does not exist."
  });
}

module.exports = notFound;
