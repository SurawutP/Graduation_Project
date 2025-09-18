const db = require("../config/database");
const bcrypt = require("bcrypt");

const create = async (officerData) => {
  const { fullname, username, password } = officerData;
  const hashedPassword = await bcrypt.hash(password, 10);
  const created_at = new Date();
  const updated_at = new Date();

  const [result] = await db.execute(
    "INSERT INTO officer (fullname, username, password, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    [fullname, username, hashedPassword, created_at, updated_at]
  );

  return result;
};

const findByUsername = async (username) => {
  const [rows] = await db.execute(
    "SELECT * FROM officer WHERE username = ?",
    [username]
  );
  return rows[0];
};

const findById = async (id) => {
  const [rows] = await db.execute(
    "SELECT id, fullname, username, created_at, updated_at FROM officer WHERE id = ?",
    [id]
  );
  return rows[0];
};

const findAll = async () => {
  const [rows] = await db.execute(
    "SELECT id, fullname, username, created_at, updated_at FROM officer ORDER BY created_at DESC"
  );
  return rows;
};

const updateById = async (id, updateData) => {
  const { fullname, username, password } = updateData;
  const updated_at = new Date();
  let query;
  let params;

  if (password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    query = "UPDATE officer SET fullname = ?, username = ?, password = ?, updated_at = ? WHERE id = ?";
    params = [fullname, username, hashedPassword, updated_at, id];
  } else {
    query = "UPDATE officer SET fullname = ?, username = ?, updated_at = ? WHERE id = ?";
    params = [fullname, username, updated_at, id];
  }

  const [result] = await db.execute(query, params);
  return result;
};

const deleteById = async (id) => {
  const [result] = await db.execute(
    "DELETE FROM officer WHERE id = ?",
    [id]
  );
  return result;
};

const verifyPassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = {
  create,
  findByUsername,
  findById,
  findAll,
  updateById,
  deleteById,
  verifyPassword
};