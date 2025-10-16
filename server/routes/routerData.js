const db = require("../models/db");
const express = require("express");
const router = express.Router();

router.get("/pm25", async (req, res) => {
  try {
    const [result] = await db.query(
      "SELECT a.id, a.lat, a.lng, a.location_name, a.area_rai, a.created_at, a.updated_at, " +
        "b.pm25_min, b.pm25_max, a.province, IFNULL(a.measure_time, '') AS measure_time, " +
        "o.avg_wind_speed, o.wind_direction, o.mixing_height " +
        "FROM area a " +
        "LEFT JOIN box_model b ON a.id = b.area_id " +
        "LEFT JOIN open_meteo o ON b.open_meteo_id = o.id"
    );
    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(500).send("Error fetching PM2.5 data");
  }
});

router.post("/save-data", async (req, res) => {
  const { area, box_model, open_meteo } = req.body;
  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    // Insert area data
    const [areaResult] = await connection.query(
      "INSERT INTO area (lat, lng, location_name, area_rai, province, measure_time, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())",
      [
        area.lat,
        area.lng,
        area.location_name,
        area.area_rai,
        area.province,
        area.measure_time, // ✅ เพิ่มอันนี้
      ]
    );

    // Insert open_meteo data
    const [openMeteoResult] = await connection.query(
      "INSERT INTO open_meteo (record_datetime, avg_wind_speed, wind_direction, mixing_height, created_time) VALUES (?, ?, ?, ?, NOW())",
      [
        open_meteo.record_datetime,
        open_meteo.avg_wind_speed,
        open_meteo.wind_direction,
        open_meteo.mixing_height,
      ]
    );

    // Insert box_model data
    const [boxResult] = await connection.query(
      "INSERT INTO box_model (officer_id, area_id, open_meteo_id, pm25_min, pm25_max, created_time) VALUES (?, ?, ?, ?, ?, NOW())",
      [
        box_model.officer_id,
        areaResult.insertId,
        openMeteoResult.insertId,
        box_model.pm25_min,
        box_model.pm25_max,
        // box_model.stability_class
      ]
    );

    await connection.commit();
    res.send({
      message: "Data saved successfully",
      area_id: areaResult.insertId,
      box_model_id: boxResult.insertId,
      open_meteo_id: openMeteoResult.insertId,
    });
  } catch (err) {
    if (connection) await connection.rollback();
    console.log(err);
    res.status(500).send("Error saving data");
  } finally {
    if (connection) connection.release();
  }
});

router.put("/update-area/:id", async (req, res) => {
  const id = req.params.id;
  const {
    lat,
    lng,
    location_name,
    area_rai,
    province,
    measure_time,
    pm25_min,
    pm25_max,
    avg_wind_speed,
    wind_direction,
    mixing_height,
  } = req.body;

  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    console.log("📩 update-area payload:", req.body);

    // ✅ อัปเดตตาราง area
    const [areaResult] = await connection.query(
      `UPDATE area 
       SET lat = ?, 
           lng = ?, 
           location_name = ?, 
           area_rai = ?, 
           province = ?, 
           measure_time = ?, 
           updated_at = NOW() 
       WHERE id = ?`,
      [lat, lng, location_name, area_rai, province, measure_time, id]
    );

    // ✅ ดึง box_model_id และ open_meteo_id
    const [linkedData] = await connection.query(
      `SELECT b.id AS box_model_id, o.id AS open_meteo_id 
       FROM box_model b 
       LEFT JOIN open_meteo o ON b.open_meteo_id = o.id 
       WHERE b.area_id = ? 
       ORDER BY b.id DESC LIMIT 1`,
      [id]
    );

    if (linkedData.length > 0) {
      const { box_model_id, open_meteo_id } = linkedData[0];

      // ✅ อัปเดต box_model
      await connection.query(
        `UPDATE box_model 
         SET pm25_min = ?, 
             pm25_max = ? 
         WHERE id = ?`,
        [pm25_min, pm25_max, box_model_id]
      );

      // ✅ อัปเดต open_meteo
      await connection.query(
        `UPDATE open_meteo 
         SET avg_wind_speed = ?, 
             wind_direction = ?, 
             mixing_height = ?, 
             record_datetime = ? 
         WHERE id = ?`,
        [
          avg_wind_speed,
          wind_direction,
          mixing_height,
          measure_time,
          open_meteo_id,
        ]
      );
    } else {
      console.log(
        "⚠️ ไม่มีข้อมูลเชื่อมกับ box_model หรือ open_meteo สำหรับ area_id =",
        id
      );
    }

    await connection.commit();

    res.send({
      message: "อัปเดตข้อมูลพื้นที่และผลจำลองสำเร็จ ✅",
      areaUpdated: areaResult.affectedRows,
    });
  } catch (err) {
    if (connection) await connection.rollback();
    console.error(
      "❌ Error updating area:",
      err.sqlMessage || err.message,
      err
    );
    res.status(500).send("Error updating area and related data");
  } finally {
    if (connection) connection.release();
  }
});

router.delete("/delete-area/:id", async (req, res) => {
  const id = req.params.id;
  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    // ตรวจสอบว่า id เป็นตัวเลข
    if (isNaN(id)) {
      throw new Error("Invalid ID format");
    }

    // ได้ open_meteo_id จาก box_model ก่อนลบ
    const [boxModelData] = await connection.query(
      "SELECT open_meteo_id FROM box_model WHERE area_id = ?",
      [id]
    );

    // ลบข้อมูลใน box_model ก่อน (เพราะมี foreign key constraint)
    await connection.query("DELETE FROM box_model WHERE area_id = ?", [id]);

    // ลบข้อมูลใน open_meteo ถ้ามีการเชื่อมโยง
    if (boxModelData.length > 0) {
      const openMeteoIds = boxModelData
        .map((row) => row.open_meteo_id)
        .filter((id) => id !== null);
      if (openMeteoIds.length > 0) {
        await connection.query("DELETE FROM open_meteo WHERE id IN (?)", [
          openMeteoIds,
        ]);
      }
    }

    // ลบข้อมูลใน area
    const [result] = await connection.query("DELETE FROM area WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      throw new Error("No record found with the given ID");
    }

    await connection.commit();
    res.send({
      message: "Area deleted successfully",
      affectedRows: result.affectedRows,
    });
  } catch (err) {
    if (connection) await connection.rollback();
    console.log(err);
    res
      .status(500)
      .send({ message: "Error deleting area", error: err.message });
  } finally {
    if (connection) connection.release();
  }
});

// เพิ่ม route สำหรับอัพเดท box_model
router.put("/update-box-model/:id", async (req, res) => {
  const id = req.params.id;
  const { pm25_min, pm25_max, stability_class } = req.body;

  try {
    const [result] = await db.query(
      "UPDATE box_model SET pm25_min = ?, pm25_max = ?, stability_class = ? WHERE id = ?",
      [pm25_min, pm25_max, stability_class, id]
    );
    res.send({
      message: "Box model updated",
      affectedRows: result.affectedRows,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send("Error updating box model");
  }
});

// เพิ่ม route สำหรับดูข้อมูล open_meteo
router.get("/weather-data", async (req, res) => {
  try {
    const [result] = await db.query(
      "SELECT * FROM open_meteo ORDER BY record_datetime DESC"
    );
    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(500).send("Error fetching weather data");
  }
});
router.post("/weather-data", async (req, res) => {
  try {
    const [result] = await db.query(
      "SELECT * FROM open_meteo ORDER BY record_datetime DESC"
    );
    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(500).send("Error fetching weather data");
  }
});

module.exports = router;
