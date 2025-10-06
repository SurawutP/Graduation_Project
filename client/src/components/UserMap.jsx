import { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Rectangle,
  Circle,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { toast } from "react-toastify";

// -----------------------------
// Constants & Icons
// -----------------------------
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// -----------------------------
// Helpers
// -----------------------------
function MapController() {
  useMap();
  return null;
}

function MapClickHandler({ setPopupMarkerId, setShowPopup }) {
  useMapEvents({
    mousedown: () => {
      setPopupMarkerId(null);
      setShowPopup(false);
    },
  });
  return null;
}

// Convert rai to square meters and calculate rectangle bounds
function calculateRectangleBounds(lat, lng, areaRai) {
  const areaM2 = areaRai * 1600;
  const sideLength = Math.sqrt(areaM2);
  const metersPerDegree = 111139;
  const halfSideLat = sideLength / 2 / metersPerDegree;
  const halfSideLng = halfSideLat / Math.cos((lat * Math.PI) / 180);
  const bounds = [
    [lat - halfSideLat, lng - halfSideLng],
    [lat + halfSideLat, lng + halfSideLng],
  ];
  return bounds;
}

// Calculate new centers for sub-circles based on wind direction
function calculateSubCircleCenters(lat, lng, radii, windDirection) {
  const metersPerDegree = 111139;
  const subCircleRadius = radii[0];
  const maxRadius = subCircleRadius * 5;
  const centers = [];
  const rad = (windDirection * Math.PI) / 180;
  const fractions = [0.2, 0.4, 0.6, 0.8, 1.0];
  const maxDistance = maxRadius - subCircleRadius;
  for (const fraction of fractions) {
    const distance = maxDistance * fraction;
    const deltaLat = (distance * Math.cos(rad)) / metersPerDegree;
    const deltaLng =
      (distance * Math.sin(rad)) /
      (metersPerDegree * Math.cos((lat * Math.PI) / 180));
    centers.push([lat + deltaLat, lng + deltaLng]);
  }
  console.log("sadasdass")
  return centers;
}

// Calculate radii for 5 sub-circles and max circle based on wind speed (U in m/s)
function calculateSubCircleRadii(U) {
  const maxDistanceMeters = Math.min(U * 3600, 20000);
  const subCircleRadius = maxDistanceMeters / 5;
  const subCircleRadii = Array(5).fill(subCircleRadius);
  return { subCircles: subCircleRadii, maxRadius: maxDistanceMeters };
}

// Calculate PM2.5 for sub-circles using linear interpolation
function calculateSubCirclePM25(pm25_max, numCircles) {
  const pm25_values = [];
  for (let i = 0; i < numCircles; i++) {
    const fraction = 1 - (i + 1) / (numCircles + 0.5);
    const pm25 = parseFloat(pm25_max * fraction).toFixed(2);
    pm25_values.push(pm25 < 0.01 ? 0.01 : pm25);
  }
  return pm25_values;
}

// Determine PM2.5 level and color (enhanced for brighter colors)
function getPMLevel(pmValue) {
  if (pmValue <= 12) return { level: "ดีมาก", color: "#00FF00" }; // Brighter green
  if (pmValue <= 35) return { level: "ดี", color: "#80FF00" };    // Brighter green-yellow
  if (pmValue <= 55) return { level: "ปานกลาง", color: "#FFFF00" }; // Brighter yellow
  if (pmValue <= 150) return { level: "มีผลกระทบต่อสุขภาพ", color: "#FF9900" }; // Brighter orange
  return { level: "อันตราย", color: "#FF0000" }; // Brighter red
}

// Calculate PM2.5 using Box Model
function calculateBoxModel(areaRai, U, b) {
  const acres = areaRai * 0.39525691699605;
  const P = (4e7 * acres) / (24 * 3600); // mg/s
  const Q = P; // mg/s
  const A = acres * 4046.85642;
  const W = Math.sqrt(A) * (Math.SQRT2 / 2);
  const C0mg = P / (U * W * b); // mg/m³
  
  if (isNaN(C0mg) || !isFinite(C0mg)) {
    throw new Error("การคำนวณ Box Model ไม่ถูกต้อง");
  }
  
  const C0ug = C0mg * 1000; // µg/m³
  const pm10_min = parseFloat(0.6 * C0ug).toFixed(1);
  const pm10_max = parseFloat(0.75 * C0ug).toFixed(1);
  const pm25_min = parseFloat(0.36 * pm10_min).toFixed(1);
  const pm25_max = parseFloat(0.65 * pm10_max).toFixed(1);
  
  return { pm10_min, pm10_max, pm25_min, pm25_max };
}

// Simulate dispersion calculation
async function simulateDispersion(marker) {
  if (!marker.area || parseFloat(marker.area) <= 0) {
    return null;
  }

  const areaRai = parseFloat(marker.area);
  
  // Get current weather data
  const now = new Date();
  const thailandTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" }));
  const date = thailandTime.toISOString().slice(0, 10);
  const hour = Math.floor(thailandTime.getHours());

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${marker.lat}&longitude=${marker.lng}&hourly=wind_speed_10m,wind_direction_10m,boundary_layer_height&timezone=Asia%2FBangkok&start_date=${date}&end_date=${date}&wind_speed_unit=ms`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`ไม่สามารถดึงข้อมูลสภาพอากาศ: ${response.statusText}`);
    }
    
    const js = await response.json();
    const idx = js.hourly?.time?.findIndex(
      (t) => t === `${date}T${hour.toString().padStart(2, "0")}:00`
    );
    
    if (idx === -1) {
      throw new Error("ไม่พบข้อมูลชั่วโมงที่เลือก");
    }

    const U = js.hourly.wind_speed_10m?.[idx];
    const b = js.hourly.boundary_layer_height?.[idx];
    const dir = js.hourly.wind_direction_10m?.[idx];

    if ([U, b, dir].some((v) => v === undefined || v === null)) {
      throw new Error("ข้อมูลสภาพอากาศไม่ครบถ้วน");
    }
    
    if (U === 0 || b === 0) {
      throw new Error("ความเร็วลมหรือ mixing height เป็นศูนย์");
    }

    // Calculate Box Model
    const { pm10_min, pm10_max, pm25_min, pm25_max } = calculateBoxModel(areaRai, U, b);
    const level = getPMLevel(parseFloat(pm25_max));

    // Calculate dispersion circles
    const { subCircles: subCircleRadii, maxRadius } = calculateSubCircleRadii(U);
    const subCircleCenters = calculateSubCircleCenters(marker.lat, marker.lng, subCircleRadii, dir);
    const subCirclePM25 = calculateSubCirclePM25(pm25_max, 5);
    
    const subCircles = subCircleRadii.map((radius, index) => {
      const pm25 = subCirclePM25[index];
      const circleLevel = getPMLevel(parseFloat(pm25));
      return {
        radius,
        center: subCircleCenters[index],
        pm25,
        color: circleLevel.color,
        level: circleLevel.level,
      };
    });

    const maxCircle = {
      radius: maxRadius,
      center: [marker.lat, marker.lng],
      pm25: "0.00",
      color: "#adadadff", // Light gray for dashed line
      level: getPMLevel(0).level,
    };

    return {
      U,
      b,
      dir,
      level,
      pm10_min,
      pm10_max,
      pm25_min,
      pm25_max,
      subCircles,
      maxCircle,
    };
  } catch (error) {
    console.error("Simulation error:", error);
    toast.error(`เกิดข้อผิดพลาด: ${error.message}`);
    return null;
  }
}


function UserMap() {
  const DEFAULT_CENTER = [13.736717, 100.523186];
  const DEFAULT_ZOOM = 8;

  const [markers, setMarkers] = useState([]);
  const [popupMarkerId, setPopupMarkerId] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedMarkerId, setSelectedMarkerId] = useState(null);
  const mapRef = useRef();

  // Load markers from database
  useEffect(() => {
    fetch("http://localhost:3001/api/pm25")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch PM2.5 data");
        return res.json();
      })
      .then((data) => {
        setMarkers(
          data.map((item) => {
            let result = null;

            if (item.box_model && item.dispersion_area && item.open_meteo) {
              const U = item.open_meteo.avg_wind_speed || 0;
              const dir = item.open_meteo.wind_direction || 0;
              const dustRadius = item.dispersion_area.dust_radius || 0;

              // Calculate sub-circles from stored data
              let subCircles = [];
              if (dustRadius > 0) {
                const subCircleRadius = dustRadius / 5;
                const subCircleRadii = Array(5).fill(subCircleRadius);
                const subCircleCenters = calculateSubCircleCenters(
                  item.lat,
                  item.lng,
                  subCircleRadii,
                  dir
                );

                subCircles = [
                  {
                    radius: subCircleRadius,
                    center: subCircleCenters[0],
                    pm25: item.dispersion_area.red_zone,
                    color: getPMLevel(parseFloat(item.dispersion_area.red_zone)).color,
                    level: getPMLevel(parseFloat(item.dispersion_area.red_zone)).level,
                  },
                  {
                    radius: subCircleRadius * 2,
                    center: subCircleCenters[1],
                    pm25: item.dispersion_area.orange_zone,
                    color: getPMLevel(parseFloat(item.dispersion_area.orange_zone)).color,
                    level: getPMLevel(parseFloat(item.dispersion_area.orange_zone)).level,
                  },
                  {
                    radius: subCircleRadius * 3,
                    center: subCircleCenters[2],
                    pm25: item.dispersion_area.orange_zone,
                    color: getPMLevel(parseFloat(item.dispersion_area.orange_zone)).color,
                    level: getPMLevel(parseFloat(item.dispersion_area.orange_zone)).level,
                  },
                  {
                    radius: subCircleRadius * 4,
                    center: subCircleCenters[3],
                    pm25: item.dispersion_area.green_zone,
                    color: getPMLevel(parseFloat(item.dispersion_area.green_zone)).color,
                    level: getPMLevel(parseFloat(item.dispersion_area.green_zone)).level,
                  },
                  {
                    radius: subCircleRadius * 5,
                    center: subCircleCenters[4],
                    pm25: item.dispersion_area.green_zone,
                    color: getPMLevel(parseFloat(item.dispersion_area.green_zone)).color,
                    level: getPMLevel(parseFloat(item.dispersion_area.green_zone)).level,
                  },
                ];
              }

              result = {
                U: U,
                b: item.open_meteo.mixing_height || 0,
                dir: dir,
                pm10_min: item.box_model.pm10_min || "0.0",
                pm10_max: item.box_model.pm10_max || "0.0",
                pm25_min: item.box_model.pm25_min || "0.0",
                pm25_max: item.box_model.pm25_max || "0.0",
                level: getPMLevel(parseFloat(item.box_model.pm25_max)),
                subCircles: subCircles,
                maxCircle: {
                  radius: item.dispersion_area.max_distance || 0,
                  center: [item.lat, item.lng],
                  pm25: "0.00",
                  color: "#D3D3D3", // Light gray for dashed line
                  level: getPMLevel(0).level,
                },
                isCalculated: true, // บอกว่าเป็นข้อมูลจากฐานข้อมูล
              };
            }

            return {
              id: item.id,
              lat: item.lat,
              lng: item.lng,
              name: item.location_name || "สถานที่ไม่ระบุ",
              province: item.province || "ไม่ระบุ",
              area: item.area_rai || "",
              measure_time: item.measure_time || "ไม่ระบุ",
              result: result,
            };
          })
        );
      })
      .catch((err) => {
        console.error(err);
        toast.error("ไม่สามารถดึงข้อมูล PM2.5 ได้: " + err.message);
      });
  }, []);

  const togglePopup = async (id) => {
    const selectedMarker = markers.find((m) => m.id === id);
    if (!selectedMarker) return;
    
    if (popupMarkerId === id) {
      setShowPopup(false);
      setSelectedMarkerId(null);
      setTimeout(() => {
        setPopupMarkerId(null);
      }, 300);
    } else {
      setPopupMarkerId(id);
      setSelectedMarkerId(id);
      setShowPopup(true);
      
      // ใช้ข้อมูลจากฐานข้อมูลถ้ามี ถ้าไม่มีค่อยคำนวณใหม่
      if (selectedMarker.result && selectedMarker.result.isCalculated) {
        // ใช้ result จากฐานข้อมูลโดยตรง
      } else {
        // คำนวณใหม่ด้วยข้อมูลปัจจุบัน
        const newResult = await simulateDispersion(selectedMarker);
        if (newResult) {
          setMarkers(prev => prev.map(m => 
            m.id === id ? { ...m, result: { ...newResult, isCalculated: false } } : m
          ));
        }
      }
      
      if (mapRef.current) {
        mapRef.current.flyTo([selectedMarker.lat, selectedMarker.lng], 13, {
          duration: 1,
        });
      }
    }
  };

  return (
    <div className="container mx-auto space-y-6 p-4 relative">
      <div className="mx-auto w-full max-w-7xl rounded-3xl border border-zinc-200 bg-zinc-50 p-10 shadow-xl">
        <h2 className="mb-4 text-2xl font-bold text-zinc-800">
          แผนที่ตรวจสอบฝุ่น PM2.5
        </h2>
        <p className="text-sm text-zinc-600">
          คลิกที่หมุดบนแผนที่หรือรายการด้านล่างเพื่อดูรายละเอียดการกระจายฝุ่น
          <br />
          <span className="text-blue-600 font-medium">
            การคลิกหมุดจะทำการคำนวณใหม่ด้วยข้อมูลสภาพอากาศปัจจุบัน (ถ้าไม่มีข้อมูลในฐานข้อมูล)
          </span>
        </p>
      </div>

      <div className="overflow-hidden rounded-lg bg-white shadow-lg z-10">
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={DEFAULT_ZOOM}
          style={{ height: "600px" }}
          className="relative z-10"
          ref={mapRef}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap contributors"
          />
          <MapClickHandler
            setPopupMarkerId={setPopupMarkerId}
            setShowPopup={setShowPopup}
          />
          <MapController />
          {markers.map((m) => (
            <div key={m.id}>
              <Marker
                position={[m.lat, m.lng]}
                icon={markerIcon}
                eventHandlers={{
                  click: () => {
                    console.log("Marker clicked:", m.id);
                    togglePopup(m.id);
                  },
                }}
              />
              {/* Show Rectangle for selected marker only */}
              {m.id === selectedMarkerId && m.area && m.result && (
                <Rectangle
                  bounds={calculateRectangleBounds(
                    m.lat,
                    m.lng,
                    parseFloat(m.area)
                  )}
                  pathOptions={{
                    color: m.result.level.color || "blue",
                    weight: 2,
                    fillOpacity: 0.2,
                  }}
                />
              )}
              {}
              {m.area && m.result && (
                <>
                  {m.result.subCircles.map((circle, index) => (
                    <Circle
                      key={`${m.id}-sub-${index}`}
                      center={circle.center}
                      radius={circle.radius}
                      pathOptions={{
                        color: circle.color,
                        weight: m.id === selectedMarkerId ? 3 : 2, 
                        fillOpacity: m.id === selectedMarkerId ? 0.15 : 0.1, 
                      }}
                    />
                  ))}
                  {m.result.maxCircle && (
                    <Circle
                      key={`${m.id}-max`}
                      center={m.result.maxCircle.center}
                      radius={m.result.maxCircle.radius}
                      pathOptions={{
                        color: m.result.maxCircle.color,
                        weight: m.id === selectedMarkerId ? 3 : 2,
                        fillOpacity: 0, 
                        dashArray: "10 10", 
                      }}
                    />
                  )}
                </>
              )}
            </div>
          ))}
        </MapContainer>
      </div>

      {markers.length > 0 && (
        <div className="relative rounded-lg bg-white p-6 shadow-lg z-20">
          <h2 className="mb-4 text-xl font-bold">รายการพื้นที่ตรวจสอบ</h2>
          <div className="max-h-64 space-y-2 overflow-auto">
            {markers.map((m) => (
              <div
                key={m.id}
                className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${
                  m.id === popupMarkerId ? "bg-green-50" : "hover:bg-gray-50"
                }`}
                onClick={() => togglePopup(m.id)}
                onMouseDown={() => {
                  setPopupMarkerId(null);
                  setShowPopup(false);
                  setSelectedMarkerId(null);
                }}
              >
                <div>
                  <div className="font-medium flex items-center gap-2">
                    {m.name || "สถานที่ไม่ระบุ"}
                    {m.result && !m.result.isCalculated && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        คำนวณใหม่
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600">
                    จังหวัด: {m.province || "ไม่ระบุ"} | ขนาดพื้นที่:{" "}
                    {m.area || "-"} ไร่{" "}
                    {m.result && (
                      <>
                        | PM2.5 ={" "}
                        <span style={{ color: m.result.level.color }}>
                          {m.result.pm25_max} µg/m³
                        </span>
                        {m.result.maxCircle ? (
                          <>
                            {" "}
                            | รัศมีฝุ่นใหญ่สุด:{" "}
                            {(m.result.maxCircle.radius / 1000).toFixed(2)} กม.
                          </>
                        ) : null}
                      </>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    เวลาวัด: {m.result && !m.result.isCalculated ? 'ปัจจุบัน' : m.measure_time || "ไม่ระบุ"}
                  </div>
                </div>
              </div>
            ))}
            {popupMarkerId && (
              <div
                className={`fixed inset-0 flex items-center justify-end bg-gray-200/50 z-50 transition-opacity duration-300 ${
                  showPopup ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
                onMouseDown={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowPopup(false);
                    setSelectedMarkerId(null);
                    setTimeout(() => setPopupMarkerId(null), 300);
                  }
                }}
              >
                <div
                  className={`bg-white rounded-lg p-6 max-w-md w-full shadow-2xl transform transition-transform duration-300 ${
                    showPopup ? "scale-100" : "scale-95"
                  }`}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  {markers
                    .filter((m) => m.id === popupMarkerId)
                    .map((m) => (
                      <div
                        key={m.id}
                        className="space-y-2 text-sm text-gray-900"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">📍ชื่อสถานที่:</span>
                          <span>{m.name || "ไม่ระบุ"}</span>
                          {m.result && !m.result.isCalculated && (
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              คำนวณใหม่
                            </span>
                          )}
                        </div>
                        <div>
                          <span className="font-semibold">จังหวัด:</span>{" "}
                          {m.province || "ไม่ระบุ"}
                        </div>
                        <div>
                          <span className="font-semibold">พิกัด:</span> {m.lat.toFixed(6)},{" "}
                          {m.lng.toFixed(6)}
                        </div>
                        <div>
                          <span className="font-semibold">เวลาวัด:</span>{" "}
                          {m.result && !m.result.isCalculated ? 'ข้อมูลปัจจุบัน' : m.measure_time || "ไม่ระบุ"}
                        </div>
                        <div>
                          <span className="font-semibold">พื้นที่:</span>{" "}
                          {m.area} ไร่
                        </div>
                        {m.result && (
                          <>
                            <div>
                              <span className="font-semibold">ความเร็วลม:</span>{" "}
                              {m.result.U.toFixed(2)} m/s
                            </div>
                            <div>
                              <span className="font-semibold">
                                รัศมีฝุ่นใหญ่สุด:
                              </span>{" "}
                              {(m.result.maxCircle.radius / 1000).toFixed(2)}{" "}
                              กม.
                            </div>
                            <div>
                              <span className="font-semibold">ทิศลม:</span>{" "}
                              {m.result.dir ?? "--"}°
                            </div>
                            <div>
                              <span className="font-semibold">
                                Mixing Height:
                              </span>{" "}
                              {m.result.b.toFixed(0)} m
                            </div>
                            <div>
                              <span className="font-semibold">
                                PM2.5 (Box Model):
                              </span>{" "}
                              <span style={{ color: m.result.level.color }}>
                                {m.result.pm25_max} µg/m³ (
                                {m.result.level.level})
                              </span>
                            </div>
                            <hr className="my-2 border-gray-200" />
                            <div>
                              <span className="font-semibold">
                                🌫 การกระจายฝุ่น:
                              </span>
                            </div>
                            {m.result.subCircles.map((circle, index) => (
                              <div key={index} className="text-gray-700">
                                วงที่ {index + 1}: PM2.5 ={" "}
                                <span style={{ color: circle.color }}>
                                  {circle.pm25} µg/m³ ({circle.level})
                                </span>
                              </div>
                            ))}
                          </>
                        )}
                        <div className="flex gap-2 mt-4">
                          <button
                            onClick={() => {
                              setShowPopup(false);
                              setSelectedMarkerId(null);
                              setTimeout(() => setPopupMarkerId(null), 300);
                            }}
                            className="flex-1 rounded-md bg-zinc-600 px-4 py-2 text-white hover:bg-zinc-700"
                          >
                            ปิด
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserMap;