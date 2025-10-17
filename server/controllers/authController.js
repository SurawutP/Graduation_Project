const db = require("../models/db");
const officerModel = require("../models/officerModel");
const {
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../utils/jwtHelper");
const { sendSuccess, sendError } = require("../utils/responseHelper");

const register = async (req, res) => {
  try {
    const { fullname, username, email, password } = req.body;

    // ✅ ตรวจสอบว่ากรอกครบหรือไม่
    if (!fullname || !username || !email || !password) {
      return sendError(res, "กรุณากรอกข้อมูลให้ครบถ้วน", 400);
    }

    // ✅ ตรวจสอบความยาวรหัสผ่าน
    if (password.length < 6) {
      return sendError(res, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร", 400);
    }

    // ✅ ตรวจสอบรูปแบบอีเมล (regex)
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return sendError(res, "รูปแบบอีเมลไม่ถูกต้อง", 400);
    }

    // ✅ ตรวจว่าชื่อผู้ใช้ซ้ำหรือไม่
    const existingOfficer = await officerModel.findByUsername(username);
    if (existingOfficer) {
      return sendError(res, "ชื่อผู้ใช้นี้มีอยู่ในระบบแล้ว", 400);
    }

    // ✅ ตรวจว่าอีเมลซ้ำหรือไม่
    const existingEmail = await officerModel.findByEmail(email);
    if (existingEmail) {
      return sendError(res, "อีเมลนี้มีอยู่ในระบบแล้ว", 400);
    }

    // ✅ บันทึกข้อมูลใหม่
    const result = await officerModel.create({
      fullname,
      username,
      email,
      password,
    });

    return sendSuccess(
      res,
      {
        id: result.insertId,
        fullname,
        username,
        email,
      },
      "ลงทะเบียนสำเร็จ",
      201
    );
    
  } catch (error) {
    console.error("Register error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการลงทะเบียน", 500, error);
  }
};


const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return sendError(res, "กรุณากรอก username และ password", 400);
    }

    const officer = await officerModel.findByUsername(username);
    if (!officer) {
      return sendError(res, "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", 401);
    }

    const isPasswordValid = await officerModel.verifyPassword(
      password,
      officer.password
    );
    if (!isPasswordValid) {
      return sendError(res, "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", 401);
    }

    const tokenPayload = {
      id: officer.id,
      username: officer.username,
      fullname: officer.fullname,
    };

    const token = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return sendSuccess(
      res,
      {
        token,
        refreshToken,
        officer: {
          id: officer.id,
          fullname: officer.fullname,
          username: officer.username,
        },
      },
      "เข้าสู่ระบบสำเร็จ"
    );
  } catch (error) {
    console.error("Login error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการเข้าสู่ระบบ", 500, error);
  }
};

const getProfile = async (req, res) => {
  try {
    const officer = await officerModel.findById(req.user.id);

    if (!officer) {
      return sendError(res, "ไม่พบข้อมูลผู้ใช้", 404);
    }

    return sendSuccess(res, officer);
  } catch (error) {
    console.error("Profile error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการดึงข้อมูล", 500, error);
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!oldPassword || !newPassword) {
      return sendError(res, "กรุณากรอกรหัสผ่านเก่าและรหัสผ่านใหม่", 400);
    }

    if (newPassword.length < 6) {
      return sendError(res, "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร", 400);
    }

    const officer = await officerModel.findById(userId);
    if (!officer) {
      return sendError(res, "ไม่พบข้อมูลผู้ใช้", 404);
    }

    const fullOfficer = await officerModel.findByUsername(officer.username);
    const isPasswordValid = await officerModel.verifyPassword(
      oldPassword,
      fullOfficer.password
    );
    if (!isPasswordValid) {
      return sendError(res, "รหัสผ่านเก่าไม่ถูกต้อง", 401);
    }

    await officerModel.updateById(userId, {
      fullname: officer.fullname,
      username: officer.username,
      password: newPassword,
    });

    return sendSuccess(res, null, "เปลี่ยนรหัสผ่านสำเร็จ");
  } catch (error) {
    console.error("Change password error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน", 500, error);
  }
};

const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return sendError(res, "กรุณาระบุ refresh token", 400);
    }

    try {
      const decoded = verifyRefreshToken(refreshToken);

      const officer = await officerModel.findById(decoded.id);
      if (!officer) {
        return sendError(res, "ไม่พบข้อมูลผู้ใช้", 404);
      }

      const tokenPayload = {
        id: officer.id,
        username: officer.username,
        fullname: officer.fullname,
      };

      const newToken = generateToken(tokenPayload);
      const newRefreshToken = generateRefreshToken(tokenPayload);

      return sendSuccess(
        res,
        {
          token: newToken,
          refreshToken: newRefreshToken,
        },
        "รีเฟรช token สำเร็จ"
      );
    } catch (error) {
      console.error("Token verification error:", error);
      return sendError(res, "Refresh token ไม่ถูกต้องหรือหมดอายุ", 401);
    }
  } catch (error) {
    console.error("Refresh token error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการรีเฟรช token", 500, error);
  }
};
const updateProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { fullname, email } = req.body;

    if (!userId) {
      return sendError(res, "ไม่พบผู้ใช้ในระบบ", 401);
    }

    // ✅ ป้องกัน undefined (ถ้าไม่มีค่า ให้ใช้ null แทน)
    const safeFullname = fullname ?? null;
    const safeEmail = email ?? null;

    const [result] = await db.query(
      `UPDATE officer 
       SET fullname = ?, email = ?, updated_at = NOW()
       WHERE id = ?`,
      [safeFullname, safeEmail, userId]
    );

    if (result.affectedRows === 0) {
      return sendError(res, "ไม่พบผู้ใช้ที่ต้องการอัปเดต", 404);
    }

    const [rows] = await db.query(
      "SELECT id, fullname, username, email FROM officer WHERE id = ?",
      [userId]
    );

    return sendSuccess(res, rows[0], "อัปเดตข้อมูลสำเร็จ ✅");
  } catch (error) {
    console.error("Update profile error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการอัปเดตข้อมูล", 500, error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  refreshToken,
};
