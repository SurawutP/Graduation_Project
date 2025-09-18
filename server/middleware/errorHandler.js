const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "ข้อมูลไม่ถูกต้อง",
      errors: err.errors
    });
  }

  if (err.name === "UnauthorizedError") {
    return res.status(401).json({
      success: false,
      message: "ไม่มีสิทธิ์เข้าถึง"
    });
  }

  if (err.code === "ER_DUP_ENTRY") {
    return res.status(400).json({
      success: false,
      message: "ข้อมูลซ้ำในระบบ"
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "เกิดข้อผิดพลาดในระบบ",
    ...(process.env.NODE_ENV === "development" && { error: err.stack })
  });
};

module.exports = errorHandler;