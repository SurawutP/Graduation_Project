const officerModel = require("../models/officerModel");
const { sendSuccess, sendError } = require("../utils/responseHelper");

const getAllOfficers = async (req, res) => {
  try {
    const officers = await officerModel.findAll();
    return sendSuccess(res, officers, "ดึงข้อมูลเจ้าหน้าที่ทั้งหมดสำเร็จ");
  } catch (error) {
    console.error("Get all officers error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการดึงข้อมูล", 500, error);
  }
};

const getOfficerById = async (req, res) => {
  try {
    const { id } = req.params;
    const officer = await officerModel.findById(id);
    
    if (!officer) {
      return sendError(res, "ไม่พบข้อมูลเจ้าหน้าที่", 404);
    }
    
    return sendSuccess(res, officer, "ดึงข้อมูลเจ้าหน้าที่สำเร็จ");
  } catch (error) {
    console.error("Get officer by id error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการดึงข้อมูล", 500, error);
  }
};

const createOfficer = async (req, res) => {
  try {
    const { fullname, username, password } = req.body;

    if (!fullname || !username || !password) {
      return sendError(res, "กรุณากรอกข้อมูลให้ครบถ้วน", 400);
    }

    if (password.length < 6) {
      return sendError(res, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร", 400);
    }

    const existingOfficer = await officerModel.findByUsername(username);
    if (existingOfficer) {
      return sendError(res, "ชื่อผู้ใช้นี้มีอยู่ในระบบแล้ว", 400);
    }

    const result = await officerModel.create({ fullname, username, password });
    
    return sendSuccess(
      res,
      {
        id: result.insertId,
        fullname,
        username
      },
      "สร้างเจ้าหน้าที่สำเร็จ",
      201
    );
  } catch (error) {
    console.error("Create officer error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการสร้างเจ้าหน้าที่", 500, error);
  }
};

const updateOfficer = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullname, username, password } = req.body;

    if (!fullname || !username) {
      return sendError(res, "กรุณากรอก fullname และ username", 400);
    }

    const officer = await officerModel.findById(id);
    if (!officer) {
      return sendError(res, "ไม่พบข้อมูลเจ้าหน้าที่", 404);
    }

    if (username !== officer.username) {
      const existingOfficer = await officerModel.findByUsername(username);
      if (existingOfficer) {
        return sendError(res, "ชื่อผู้ใช้นี้มีอยู่ในระบบแล้ว", 400);
      }
    }

    if (password && password.length < 6) {
      return sendError(res, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร", 400);
    }

    await officerModel.updateById(id, { fullname, username, password });
    
    return sendSuccess(res, null, "แก้ไขข้อมูลเจ้าหน้าที่สำเร็จ");
  } catch (error) {
    console.error("Update officer error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการแก้ไขข้อมูล", 500, error);
  }
};

const deleteOfficer = async (req, res) => {
  try {
    const { id } = req.params;
    
    const officer = await officerModel.findById(id);
    if (!officer) {
      return sendError(res, "ไม่พบข้อมูลเจ้าหน้าที่", 404);
    }

    if (req.user.id === parseInt(id)) {
      return sendError(res, "ไม่สามารถลบบัญชีของตัวเองได้", 400);
    }

    await officerModel.deleteById(id);
    
    return sendSuccess(res, null, "ลบเจ้าหน้าที่สำเร็จ");
  } catch (error) {
    console.error("Delete officer error:", error);
    return sendError(res, "เกิดข้อผิดพลาดในการลบข้อมูล", 500, error);
  }
};

module.exports = {
  getAllOfficers,
  getOfficerById,
  createOfficer,
  updateOfficer,
  deleteOfficer
};