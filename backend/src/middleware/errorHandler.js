export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      error: 'Uploaded file is too large. Maximum allowed size is 5 MB.',
    });
  }

  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      error: messages.join('; ') || 'Validation failed.',
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      error: 'A record with this unique identifier already exists.',
    });
  }

  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    success: false,
    error: err.message || 'An unexpected server error occurred.',
  });
}
