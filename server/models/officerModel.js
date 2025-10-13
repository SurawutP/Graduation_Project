const db = require("../config/database");
const bcrypt = require("bcrypt");

const create = async (officerData) => {
  const { fullname, username, email, password } = officerData;
  const hashedPassword = await bcrypt.hash(password, 10);
  const created_at = new Date();
  const updated_at = new Date();

  const [result] = await db.execute(
    "INSERT INTO officer (fullname, username, email, password, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    [fullname, username, email, hashedPassword, created_at, updated_at]
  );

  return result;
};

const findByUsername = async (username) => {
  const [rows] = await db.execute("SELECT * FROM officer WHERE username = ?", [
    username,
  ]);
  return rows[0];
};

const findByEmail = async (email) => {
  const [rows] = await db.execute("SELECT * FROM officer WHERE email = ?", [
    email,
  ]);
  return rows[0];
};

const findById = async (id) => {
  const [rows] = await db.execute(
    "SELECT id, fullname, username, email, created_at, updated_at FROM officer WHERE id = ?",
    [id]
  );
  return rows[0];
};

const findAll = async () => {
  const [rows] = await db.execute(
    "SELECT id, fullname, username, email, created_at, updated_at FROM officer ORDER BY created_at DESC"
  );
  return rows;
};

const updateById = async (id, updateData) => {
  const { fullname, username, email, password } = updateData;
  const updated_at = new Date();
  let query;
  let params;

  if (password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    query =
      "UPDATE officer SET fullname = ?, username = ?, email = ?, password = ?, updated_at = ? WHERE id = ?";
    params = [fullname, username, email, hashedPassword, updated_at, id];
  } else {
    query =
      "UPDATE officer SET fullname = ?, username = ?, email = ?, updated_at = ? WHERE id = ?";
    params = [fullname, username, email, updated_at, id];
  }

  const [result] = await db.execute(query, params);
  return result;
};

const deleteById = async (id) => {
  const [result] = await db.execute("DELETE FROM officer WHERE id = ?", [id]);
  return result;
};

const verifyPassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = {
  create,
  findByUsername,
  findByEmail,
  findById,
  findAll,
  updateById,
  deleteById,
  verifyPassword,
};
