import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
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
import { Check, Trash2 } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";

// -----------------------------
// Constants & Icons
// -----------------------------
const TH_PROVINCES = [
  "กรุงเทพมหานคร",
  "กระบี่",
  "กาญจนบุรี",
  "กาฬสินธุ์",
  "กำแพงเพชร",
  "ขอนแก่น",
  "จันทบุรี",
  "ฉะเชิงเทรา",
  "ชลบุรี",
  "ชัยนาท",
  "ชัยภูมิ",
  "ชุมพร",
  "เชียงราย",
  "เชียงใหม่",
  "ตรัง",
  "ตราด",
  "ตาก",
  "นครนายก",
  "นครปฐม",
  "นครพนม",
  "นครราชสีมา",
  "นครศรีธรรมราช",
  "นครสวรรค์",
  "นนทบุรี",
  "นราธิวาส",
  "น่าน",
  "บึงกาฬ",
  "บุรีรัมย์",
  "ปทุมธานี",
  "ประจวบคีรีขันธ์",
  "ปราจีนบุรี",
  "ปัตตานี",
  "พระนครศรีอยุธยา",
  "พะเยา",
  "พังงา",
  "พัทลุง",
  "พิจิตร",
  "พิษณุโลก",
  "เพชรบุรี",
  "เพชรบูรณ์",
  "แพร่",
  "ภูเก็ต",
  "มหาสารคาม",
  "มุกดาหาร",
  "แม่ฮ่องสอน",
  "ยโสธร",
  "ยะลา",
  "ร้อยเอ็ด",
  "ระนอง",
  "ระยอง",
  "ราชบุรี",
  "ลพบุรี",
  "ลำปาง",
  "ลำพูน",
  "เลย",
  "ศรีสะเกษ",
  "สกลนคร",
  "สงขลา",
  "สตูล",
  "สมุทรปราการ",
  "สมุทรสงคราม",
  "สมุทรสาคร",
  "สระแก้ว",
  "สระบุรี",
  "สิงห์บุรี",
  "สุโขทัย",
  "สุพรรณบุรี",
  "สุราษฎร์ธานี",
  "สุรินทร์",
  "หนองคาย",
  "หนองบัวลำภู",
  "อ่างทอง",
  "อุดรธานี",
  "อุตรดิตถ์",
  "อุทัยธานี",
  "อุบลราชธานี",
  "อำนาจเจริญ",
];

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

function MapClickHandler({ addMarker, setPopupMarkerId, setShowPopup }) {
  useMapEvents({
    click(e) {
      addMarker(e.latlng);
    },
    mousedown: () => {
      setPopupMarkerId(null);
      setShowPopup(false);
    },
  });
  return null;
}

// Reverse geocode place name
async function getPlaceName(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
    );
    if (!response.ok) throw new Error("Network response was not ok");
    const data = await response.json();
    return data.display_name || "สถานที่ไม่ระบุ";
  } catch (err) {
    console.error("Error fetching place name:", err);
    return `สถานที่ไม่ระบุ (Error: ${err.message})`;
  }
}

// Reverse geocode province from lat/lng
async function getProvinceFromLatLng(lat, lng) {
  try {
    const res = await axios.get("https://nominatim.openstreetmap.org/reverse", {
      params: { format: "json", lat, lon: lng, zoom: 10, addressdetails: 1 },
      headers: {
        "User-Agent": "PM25-Sim/1.0 (contact@example.com)",
        "Accept-Language": "th,en;q=0.8",
      },
    });
    const js = res.data;
    console.log("Full API response:", js);
    console.log("Address details:", js?.address);

    const possibleProvinces = [
      js?.address?.state,
      js?.address?.province,
      js?.address?.county,
      js?.address?.region,
      js?.address?.administrative_area_level_1,
      js?.address?.city,
    ].filter(Boolean);
    console.log("Address details:", js?.address);
    console.log("Possible provinces from API:", possibleProvinces);
    return possibleProvinces[0] || "";
  } catch (err) {
    console.error("Error fetching province:", err);
    return "";
  }
}

// Function to find matching province name from TH_PROVINCES
function findMatchingProvince(provinceFromApi) {
  console.log("Trying to match province:", provinceFromApi);
  if (!provinceFromApi) return "";

  if (
    provinceFromApi.toLowerCase().includes("bangkok") ||
    provinceFromApi.includes("กรุงเทพ")
  ) {
    return "กรุงเทพมหานคร";
  }
  if (TH_PROVINCES.includes(provinceFromApi)) {
    console.log("Direct match found:", provinceFromApi);
    return provinceFromApi;
  }

  const matches = TH_PROVINCES.filter((province) => {
    const cleanApi = provinceFromApi
      .replace(/จังหวัด|changwat|province|จ\.|จังหวัด/gi, "")
      .trim();
    const cleanProvince = province
      .replace(/จังหวัด|changwat|province|จ\./gi, "")
      .trim();

    const isMatch =
      cleanProvince.includes(cleanApi) ||
      cleanApi.includes(cleanProvince) ||
      cleanProvince.toLowerCase().includes(cleanApi.toLowerCase()) ||
      cleanApi.toLowerCase().includes(cleanProvince.toLowerCase());

    if (isMatch) {
      console.log(
        `Match found: API="${cleanApi}" -> Province="${cleanProvince}"`
      );
    }
    return isMatch;
  });

  console.log("All matches found:", matches);
  const result = matches.length > 0 ? matches[0] : "";
  console.log("Final matched province:", result);
  return result;
}

// Fly map to province location
async function flyToProvince(provinceName, mapRef) {
  try {
    const res = await axios.get("https://nominatim.openstreetmap.org/search", {
      params: {
        q: `${provinceName}, Thailand`,
        countrycodes: "th",
        format: "jsonv2",
        addressdetails: 1,
        limit: 5,
        "accept-language": "th",
      },
      headers: {
        "User-Agent": "PM25-Sim/1.0 (contact@example.com)",
        "Accept-Language": "th,en;q=0.8",
      },
    });
    const data = res.data;
    if (!Array.isArray(data) || data.length === 0)
      throw new Error("ไม่พบจังหวัดนี้");
    const item = data[0];
    if (item.boundingbox && mapRef?.current) {
      const [south, north, west, east] = item.boundingbox.map(Number);
      const bounds = L.latLngBounds([south, west], [north, east]);
      mapRef.current.fitBounds(bounds, { padding: [40, 40] });
    } else if (item.lat && item.lon && mapRef?.current) {
      mapRef.current.flyTo([Number(item.lat), Number(item.lon)], 9, {
        duration: 1,
      });
    }
  } catch (e) {
    console.error(e);
    toast.error(`เลื่อนไปยังจังหวัดไม่สำเร็จ: ${e.message}`);
  }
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

// Calculate radii for 5 sub-circles and max circle based on wind speed (U in m/s)
function calculateSubCircleRadii(U) {
  const maxDistanceMeters = Math.min(U * 3600, 20000);
  const subCircleRadius = maxDistanceMeters / 5;
  const subCircleRadii = Array(5).fill(subCircleRadius);
  return { subCircles: subCircleRadii, maxRadius: maxDistanceMeters };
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
  return centers;
}

// ส่วนของ PM2.5 decay rate

function calculateDecayPM25(pm25_max, distance, b, v_d) {
  const k = v_d / b;
  const pm25 = pm25_max * Math.exp(-k * distance);
  return parseFloat(pm25).toFixed(2);
}

// Determine PM2.5 level and color
function getPMLevel(pmValue) {
  if (pmValue >= 0 && pmValue <= 15.0)
    return { level: "ดีมาก", color: "#03b0f5" };
  else if (pmValue > 15.0 && pmValue <= 25.0)
    return { level: "ดี", color: "#66CC00" };
  else if (pmValue > 25.0 && pmValue <= 37.5)
    return { level: "ปานกลาง", color: "#FFCE00" };
  else if (pmValue > 37.5 && pmValue <= 75.0)
    return { level: "เริ่มมีผลต่อสุขภาพ", color: "#FF6600" };
  else return { level: "มีผลต่อสุขภาพ", color: "#FF0000" };
}


// -----------------------------
// Component
// -----------------------------
function Map() {
  const navigate = useNavigate();
  const DEFAULT_CENTER = [13.736717, 100.523186];
  const DEFAULT_ZOOM = 8;

  const [date, setDate] = useState(() => {
    const now = new Date();
    const thailandTime = new Date(
      now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
    );
    return thailandTime.toISOString().slice(0, 10);
  });
  const [hour, setHour] = useState(() => {
    const thailandTime = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
    );
    return Math.floor(thailandTime.getHours());
  });
  // Deposition velocity (m/s)
  const [markers, setMarkers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [popupMarkerId, setPopupMarkerId] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState("");
  const [inputLat, setInputLat] = useState("");
  const [inputLng, setInputLng] = useState("");
  const [isLatError, setIsLatError] = useState(false);
  const [isLngError, setIsLngError] = useState(false);
  const [isAreaError, setIsAreaError] = useState(false);
  const mapRef = useRef();

  const v_d = 0.0024;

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

            // ✅ ใช้ค่าจาก DB โดยตรง (ไม่ต้องมี item.box_model)
            if (
              item.pm25_max !== null &&
              item.avg_wind_speed !== null &&
              item.wind_direction !== null &&
              item.mixing_height !== null &&
              item.dust_radius !== null
            ) {
              const U = item.avg_wind_speed || 0;
              const dir = item.wind_direction || 0;
              const b = item.mixing_height || 0;
              const dustRadius =
                item.dust_radius ||
                item.max_distance ||
                Math.max(U * 3600, 1000);

              // ✅ กลับทิศลมให้พัด “ไป” ไม่ใช่ “มา”
              const trueWindDir = (dir + 180) % 360;

              // ✅ วงย่อย
              const subCircleRadius = dustRadius / 5;
              const subCircleRadii = Array(5).fill(subCircleRadius);
              const subCircleCenters = calculateSubCircleCenters(
                item.lat,
                item.lng,
                subCircleRadii,
                trueWindDir
              );

              const maxDistance = dustRadius - subCircleRadius;
              const midpoints = [0.1, 0.3, 0.5, 0.7, 0.9];
              const subCircles = subCircleRadii.map((radius, index) => {
                const distance = maxDistance * midpoints[index];
                const pm25 = calculateDecayPM25(
                  item.pm25_max,
                  distance,
                  b,
                  v_d
                );
                const circleLevel = getPMLevel(Number(pm25));
                return {
                  radius,
                  center: subCircleCenters[index],
                  pm25,
                  color: circleLevel.color,
                  level: circleLevel.level,
                };
              });

              // ✅ วงกลมใหญ่สุด
              const pm25_maxCircle = calculateDecayPM25(
                item.pm25_max,
                dustRadius,
                b,
                v_d
              );
              const maxCircle = {
                radius: dustRadius,
                center: [item.lat, item.lng],
                pm25: pm25_maxCircle,
                color: getPMLevel(Number(pm25_maxCircle)).color,
                level: getPMLevel(Number(pm25_maxCircle)).level,
              };

              result = {
                U,
                b,
                dir,
                pm25_min: Number(item.pm25_min || 0).toFixed(1),
                pm25_max: Number(item.pm25_max || 0).toFixed(1),
                level: getPMLevel(item.pm25_max),
                subCircles,
                maxCircle,
              };
            }

            // ✅ เวลาจำลองจาก DB
            let savedDate = null;
            let savedHour = null;
            if (item.measure_time && typeof item.measure_time === "string") {
              try {
                const utcDate = new Date(item.measure_time);
                const thailandDate = new Date(
                  utcDate.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
                );
                savedDate = thailandDate.toISOString().slice(0, 10);
                savedHour = thailandDate.getHours();
              } catch (e) {
                console.warn(
                  "Invalid measure_time format:",
                  item.measure_time,
                  e.message
                );
              }
            }

            return {
              id: item.id,
              lat: item.lat,
              lng: item.lng,
              name: item.location_name,
              province: item.province,
              area: item.area_rai,
              date: savedDate,
              hour: savedHour,
              result: result,
            };
          })
        );
      })
      .catch((err) => {
        console.error(err);
        toast.error("ไม่สามารถดึงข้อมูล PM2.5 ได้: " + err.message);
      });
  }, [navigate, v_d]);

  // Time helpers
  const now = new Date();
  const thailandNow = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
  );
  const selectedDate = new Date(`${date}T00:00:00`);
  const isToday = thailandNow.toDateString() === selectedDate.toDateString();
  const isBeforeToday =
    selectedDate <
    new Date(
      thailandNow.getFullYear(),
      thailandNow.getMonth(),
      thailandNow.getDate()
    );
  const currentHour = Math.floor(thailandNow.getHours());
  const disableSimulateBtn = false;
  // isBeforeToday || (isToday && hour < currentHour);

  const maxDate = new Date(thailandNow);
  maxDate.setDate(thailandNow.getDate() + 7);
  const maxDateStr = maxDate.toISOString().slice(0, 10);

  const addMarker = async (latlng) => {
    console.log("Adding marker at:", latlng);
    const name = await getPlaceName(latlng.lat, latlng.lng);
    const provinceFromApi = await getProvinceFromLatLng(latlng.lat, latlng.lng);
    const matchedProvince = findMatchingProvince(provinceFromApi);

    const newMarker = {
      id: `temp-${Date.now()}`,
      lat: Number(latlng.lat.toFixed(6)),
      lng: Number(latlng.lng.toFixed(6)),
      name,
      province: selectedProvince || matchedProvince,
      area: "",
      result: null,
    };

    setMarkers((prev) => [...prev, newMarker]);
    setSelectedId(newMarker.id);
    setInputLat(newMarker.lat.toString());
    setInputLng(newMarker.lng.toString());

    if (matchedProvince) {
      setSelectedProvince(matchedProvince);
    } else {
      setSelectedProvince("");
    }

    await simulate(newMarker.id, false); // Simulate without saving
  };

  const addMarkerFromInput = async (lat, lng) => {
    console.log("Adding marker from input:", { lat, lng });
    const name = await getPlaceName(lat, lng);
    const provinceFromApi = await getProvinceFromLatLng(lat, lng);
    const matchedProvince = findMatchingProvince(provinceFromApi);

    const newMarker = {
      id: `temp-${Date.now()}`,
      lat: Number(lat),
      lng: Number(lng),
      name,
      province: matchedProvince,
      area: "",
      result: null,
    };

    setMarkers((prev) => [...prev, newMarker]);
    setSelectedId(newMarker.id);

    if (matchedProvince) {
      setSelectedProvince(matchedProvince);
    } else {
      setSelectedProvince("");
    }

    if (mapRef.current) {
      mapRef.current.flyTo([lat, lng], 11, { duration: 1 });
    }

    await simulate(newMarker.id, false); // Simulate without saving
  };

  const handleLatChange = async (value) => {
    const lat = parseFloat(value);
    setInputLat(value);
    if (selectedId) {
      await updateMarker(selectedId, { lat });
    }
    if (isNaN(lat) || lat < -90 || lat > 90) {
      setIsLatError(true);
    } else {
      setIsLatError(false);
      if (!isNaN(lat) && inputLng && !isNaN(parseFloat(inputLng))) {
        const lng = parseFloat(inputLng);
        if (lng >= -180 && lng <= 180) {
          if (selectedId) {
            await updateMarker(selectedId, { lat, lng });
            await simulate(selectedId, false); // Simulate without saving
          } else {
            await addMarkerFromInput(lat, lng);
          }
        }
      }
    }
  };

  const handleLngChange = async (value) => {
    setInputLng(value);
    const lng = parseFloat(value);
    if (isNaN(lng) || lng < -180 || lng > 180) {
      setIsLngError(true);
    } else {
      setIsLngError(false);
      if (!isNaN(lng) && inputLat && !isNaN(parseFloat(inputLat))) {
        const lat = parseFloat(inputLat);
        if (lat >= -90 && lat <= 90) {
          if (selectedId) {
            await updateMarker(selectedId, { lat, lng });
            await simulate(selectedId, false); // Simulate without saving
          } else {
            await addMarkerFromInput(lat, lng);
          }
        }
      }
    }
  };

  const removeMarker = async (id) => {
    // หาหมุดจาก state

    // ✅ ถ้ายังไม่ได้บันทึกในฐานข้อมูล (id เป็น temp-xxx)
    if (String(id).startsWith("temp-")) {
      setMarkers((prev) => prev.filter((m) => m.id !== id));
      toast.info("ลบหมุดจำลองแล้ว (ยังไม่ได้บันทึกลงฐานข้อมูล)");
      return;
    }

    // ✅ ถ้ามี id จริงใน database
    try {
      const response = await axios.delete(
        `http://localhost:3001/api/delete-area/${id}`
      );
      if (response.status === 200) {
        setMarkers((prev) => prev.filter((m) => m.id !== id));
        toast.success("ลบข้อมูลจากฐานข้อมูลสำเร็จ");
      }
    } catch (error) {
      console.error("Error deleting marker:", error);
      toast.error(
        "ไม่สามารถลบข้อมูลได้: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  const updateMarker = async (id, updates) => {
    setMarkers((prev) =>
      prev.map((m) =>
        String(m.id) === String(id) ? { ...m, ...updates, result: null } : m
      )
    );

    if (updates.lat !== undefined && updates.lng !== undefined) {
      try {
        console.log(
          "Updating location info for coordinates:",
          updates.lat,
          updates.lng
        );
        const name = await getPlaceName(updates.lat, updates.lng);
        const provinceFromApi = await getProvinceFromLatLng(
          updates.lat,
          updates.lng
        );
        const matchedProvince = findMatchingProvince(provinceFromApi);

        setMarkers((prev) =>
          prev.map((m) =>
            String(m.id) === String(id)
              ? { ...m, name, province: matchedProvince }
              : m
          )
        );

        if (String(id) === String(selectedId)) {
          setSelectedProvince(matchedProvince || "");
        }

        if (mapRef.current) {
          mapRef.current.flyTo([updates.lat, updates.lng], 13, { duration: 1 });
        }
      } catch (error) {
        console.error("Error updating marker location info:", error);
        toast.error("ไม่สามารถอัปเดตข้อมูลสถานที่: " + error.message);
      }
    }
  };

  const simulate = async (
    id,
    saveToDatabase = false,
    simDate = date,
    simHour = hour
  ) => {
    const marker = markers.find((m) => String(m.id) === String(id));
    if (!marker) {
      toast.error("กรุณาเลือกหมุด");
      return;
    }

    const isTempMarker = String(marker.id).startsWith("temp-");

    // ✅ ตรวจการเปลี่ยนแปลงจากค่าจำลองจริง (ไม่อิง selectedMarker)
    const isDateChanged = marker.date !== simDate;
    const isHourChanged = Number(marker.hour) !== Number(simHour);

    // หมายเหตุ: ถ้าอยากให้ตรวจพื้นที่ด้วย ต้องเพิ่ม field prevArea ใน updateMarker
    const isAreaChanged = false;

    // ✅ เงื่อนไข: หมุดจาก DB และไม่มีการเปลี่ยน → ไม่ต้องจำลองใหม่
  //  if (!isTempMarker && !saveToDatabase && !isAreaChanged) {
  //    // ✅ ถ้าวันหรือชั่วโมงเปลี่ยน ให้จำลองใหม่เสมอ
  //    if (!isDateChanged && !isHourChanged) {
  //      console.log("⏸ ไม่มีการเปลี่ยนแปลง → ใช้ข้อมูลจากฐานข้อมูลเดิม");
  //      toast.info("ข้อมูลนี้ถูกจำลองและบันทึกไว้แล้ว ❌");
  //      return;
  //    }
  //  }

    console.log("🌀 เริ่มจำลอง:", {
      id,
      isTempMarker,
      isDateChanged,
      isHourChanged,
      isAreaChanged,
      saveToDatabase,
    });

    // ✅ ใช้เวลาจำลองที่เลือก
    let usedDate = simDate;
    let usedHour = simHour;

    // ✅ ป้องกันเวลาย้อนหลัง
    if (disableSimulateBtn && !(marker.date && marker.hour)) {
      toast.error("ไม่สามารถจำลองเวลาที่ผ่านมาได้");
      return;
    }

    if (marker.lat == null || marker.lng == null) {
      toast.error("ตำแหน่งไม่ถูกต้อง");
      return;
    }

    const areaRai = parseFloat(marker.area || 0);
    if (isNaN(areaRai) || areaRai <= 0 || areaRai > 10000) {
      toast.error("กรุณากรอกขนาดพื้นที่ระหว่าง 1-10,000 ไร่");
      return;
    }

    try {
      let U, b, dir;

      // ✅ กรณีหมุดจากฐานข้อมูล และยังไม่มีการเปลี่ยนเวลา/พื้นที่ → ใช้ค่าที่บันทึกไว้
      if (
        !isTempMarker &&
        marker.result &&
        !isDateChanged &&
        !isHourChanged &&
        !isAreaChanged
      ) {
        U = marker.result.U;
        b = marker.result.b;
        dir = marker.result.dir;
        console.log("✅ ใช้ข้อมูลลมจากฐานข้อมูล:", { U, b, dir });
      } else {
        // ✅ หมุดใหม่ หรือมีการเปลี่ยน → ดึงข้อมูลสภาพอากาศใหม่
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${marker.lat}&longitude=${marker.lng}&hourly=wind_speed_10m,wind_direction_10m,boundary_layer_height&timezone=Asia%2FBangkok&start_date=${usedDate}&end_date=${usedDate}&wind_speed_unit=ms`;
        console.log("🌤 ดึงข้อมูลสภาพอากาศจาก:", url);

        const response = await fetch(url);
        if (!response.ok)
          throw new Error(
            `ไม่สามารถดึงข้อมูลสภาพอากาศ: ${response.statusText}`
          );
        const js = await response.json();

        const targetTime = `${usedDate}T${usedHour
          .toString()
          .padStart(2, "0")}:00`;
        const idx = js.hourly?.time?.findIndex((t) => t.startsWith(targetTime));
        if (idx === -1) throw new Error("ไม่พบข้อมูลชั่วโมงที่เลือก");

        U = js.hourly.wind_speed_10m?.[idx];
        b = js.hourly.boundary_layer_height?.[idx];
        dir = js.hourly.wind_direction_10m?.[idx];

        if ([U, b, dir].some((v) => v === undefined || v === null))
          throw new Error("ข้อมูลสภาพอากาศไม่ครบถ้วน");
        if (U === 0 || b === 0)
          throw new Error("ความเร็วลมหรือ mixing height เป็นศูนย์");

        console.log("🌬 ข้อมูลลมใหม่:", { U, b, dir });
      }

      // คำนวณ Box Model
      const acres = areaRai * 0.39525691699605;
      const P = (4e7 * acres) / (24 * 3600);
      const A = acres * 4046.85642;
      const W = Math.sqrt(A) * (Math.SQRT2 / 2);
      const C0mg = P / (U * W * b);
      const C0ug = C0mg * 1000;

      if (isNaN(C0mg) || !isFinite(C0mg))
        throw new Error("การคำนวณ Box Model ไม่ถูกต้อง");

      const pm10_min = parseFloat(0.6 * C0ug).toFixed(1);
      const pm10_max = parseFloat(0.75 * C0ug).toFixed(1);
      const pm25_min = parseFloat(0.36 * pm10_min).toFixed(1);
      const pm25_max = parseFloat(0.65 * pm10_max).toFixed(1);
      const level = getPMLevel(parseFloat(pm25_max));

      // ✅ คำนวณวงกลมผลกระทบ
      const { subCircles: subCircleRadii, maxRadius } =
        calculateSubCircleRadii(U);
      const trueWindDir = (dir + 180) % 360;
      const subCircleCenters = calculateSubCircleCenters(
        marker.lat,
        marker.lng,
        subCircleRadii,
        trueWindDir
      );

      const maxDistance = maxRadius - subCircleRadii[0];
      const midpoints = [0.1, 0.3, 0.5, 0.7, 0.9];
      const subCircles = subCircleRadii.map((radius, index) => {
        const distance = maxDistance * midpoints[index];
        const pm25 = calculateDecayPM25(pm25_max, distance, b, v_d);
        const circleLevel = getPMLevel(parseFloat(pm25));
        return {
          radius,
          center: subCircleCenters[index],
          pm25,
          color: circleLevel.color,
          level: circleLevel.level,
        };
      });

      const pm25_maxCircle = calculateDecayPM25(pm25_max, maxRadius, b, v_d);
      const maxCircle = {
        radius: maxRadius,
        center: [marker.lat, marker.lng],
        pm25: pm25_maxCircle,
        color: getPMLevel(parseFloat(pm25_maxCircle)).color,
        level: getPMLevel(parseFloat(pm25_maxCircle)).level,
      };

      const newResult = {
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
        isCalculated: !saveToDatabase,
      };

      // ✅ อัปเดตผลการจำลองใน state
      const newMarker = { ...marker, result: newResult };
      setMarkers((prev) =>
        prev.map((m) => (m.id === marker.id ? newMarker : m))
      );

      // ✅ ถ้าผู้ใช้เลือก "บันทึก"
      if (saveToDatabase) {
        const selectedDateTime = new Date(
          `${usedDate}T${usedHour.toString().padStart(2, "0")}:00:00`
        );

        if (!isTempMarker) {
          // ✅ ส่งข้อมูลครบทั้ง area + box_model + open_meteo
          await axios.put(
            `http://localhost:3001/api/update-area/${marker.id}`,
            {
              lat: marker.lat,
              lng: marker.lng,
              location_name: marker.name,
              area_rai: areaRai,
              province: selectedProvince || marker.province,
              measure_time: `${usedDate} ${String(usedHour).padStart(
                2,
                "0"
              )}:00:00`,

              // ✅ เพิ่มค่าผลจำลอง
              pm25_min: newResult.pm25_min,
              pm25_max: newResult.pm25_max,
              avg_wind_speed: newResult.U,
              wind_direction: newResult.dir,
              mixing_height: newResult.b,
            }
          );
          toast.success("อัปเดตข้อมูลสำเร็จ ✅");
        } else {
          await axios.post("http://localhost:3001/api/save-data", {
            area: {
              lat: marker.lat,
              lng: marker.lng,
              location_name: marker.name,
              area_rai: areaRai,
              province: selectedProvince || marker.province,
              measure_time: `${usedDate} ${String(usedHour).padStart(
                2,
                "0"
              )}:00:00`,
              created_at: selectedDateTime
                .toISOString()
                .slice(0, 19)
                .replace("T", " "),
            },
            box_model: {
              officer_id: 1,
              pm10_min: newResult.pm10_min,
              pm10_max: newResult.pm10_max,
              pm25_min: newResult.pm25_min,
              pm25_max: newResult.pm25_max,
              created_at: selectedDateTime
                .toISOString()
                .slice(0, 19)
                .replace("T", " "),
            },
            open_meteo: {
              officer_id: 1,
              record_datetime: `${usedDate} ${String(usedHour).padStart(
                2,
                "0"
              )}:00:00`,
              avg_wind_speed: newResult.U,
              wind_direction: newResult.dir,
              mixing_height: newResult.b,
              created_at: selectedDateTime
                .toISOString()
                .slice(0, 19)
                .replace("T", " "),
            },
          });
          toast.success("บันทึกข้อมูลใหม่สำเร็จ ✅");
        }

        setShowPopup(false);
        setPopupMarkerId(null);
      }
    } catch (err) {
      console.error("Simulation error:", err);
      toast.error(`เกิดข้อผิดพลาด: ${err.message}`);
    }
  };

  const clearAll = () => {
    // 🧹 เคลียร์ช่องกรอกทั้งหมด
    setSelectedProvince("");
    setInputLat("");
    setInputLng("");
    setIsLatError(false);
    setIsLngError(false);
    setIsAreaError(false);

    // ✅ รีเซ็ตวันที่และชั่วโมงเป็นเวลาปัจจุบัน
    const now = new Date();
    const thailandTime = new Date(
      now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
    );
    setDate(thailandTime.toISOString().slice(0, 10));
    setHour(thailandTime.getHours());

    // ✅ ยกเลิกการเลือกหมุด (แต่ไม่ยุ่งกับหมุดในแผนที่)
    setSelectedId(null);
    setPopupMarkerId(null);
    setShowPopup(false);

    // ✅ เลื่อนแผนที่กลับไปที่จุดเริ่มต้น
    if (mapRef.current) {
      mapRef.current.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 1 });
    }

    toast.info("ล้างข้อมูลช่องกรอกและยกเลิกการเลือกหมุดเรียบร้อย 🧼");
  };

  const togglePopup = async (id) => {
    const selectedMarker = markers.find((m) => m.id === id);
    if (!selectedMarker) return;
    if (popupMarkerId === id) {
      setShowPopup(false);
      setTimeout(() => {
        setPopupMarkerId(null);
        setSelectedId(null);
        setInputLat("");
        setInputLng("");
      }, 300);
    } else {
      setPopupMarkerId(id);
      setSelectedId(id);
      setShowPopup(true);
      setInputLat(selectedMarker.lat.toString());
      setInputLng(selectedMarker.lng.toString());
      if (selectedMarker.province) {
        setSelectedProvince(selectedMarker.province);
      }
      if (mapRef.current)
        mapRef.current.flyTo([selectedMarker.lat, selectedMarker.lng], 13, {
          duration: 2,
        });
      await simulate(
        id,
        false,
        selectedMarker.date || date,
        selectedMarker.hour || hour
      ); // Simulate without saving
    }
  };

  const selectedMarker = markers.find(
    (m) => String(m.id) === String(selectedId)
  );

  return (
    <div className="container mx-auto relative px-6 mt-28">
      <div className="max-w-7xl mx-auto mb-10">
        <div className="bg-white shadow-lg rounded-2xl p-8 border border-gray-200 transition-all duration-300">
          {/* หัวข้อ */}
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl shadow-md">
              <Check className="text-white" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">
              ตั้งค่าการจำลอง
            </h2>
          </div>

          {/* ฟอร์มตั้งค่า */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
            {/* วันที่ */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                วันที่
              </label>
              <input
                type="date"
                lang="th-TH"
                value={date ?? selectedMarker?.date ?? ""}
                min={thailandNow.toISOString().slice(0, 10)}
                max={maxDateStr}
                onChange={(e) => {
                  const newDate = e.target.value;
                  setDate(newDate);
                  if (selectedId) {
                   updateMarker(selectedId, { date: newDate }); 
                  }
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* ชั่วโมง */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                ชั่วโมง
              </label>
              <select
                value={hour ?? selectedMarker?.hour ?? ""}
                onChange={(e) => {
                  const newHour = Number(e.target.value);
                  setHour(newHour);
                  if (selectedId) {
                      updateMarker(selectedId, { hour: newHour });
                  }
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="" disabled>
                  เลือกชั่วโมง…
                </option>

                {Array.from({ length: 24 }, (_, i) => {
                  const isPastHour =
                    isBeforeToday || (isToday && i < currentHour);
                  return (
                    <option
                      key={i}
                      value={i}
                      disabled={isPastHour}
                      className={isPastHour ? "text-gray-400" : ""}
                    >
                      {i.toString().padStart(2, "0")}.00 -{" "}
                      {((i + 1) % 24).toString().padStart(2, "0")}.00
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Latitude */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Latitude
              </label>
              <input
                type="number"
                step="any"
                value={inputLat}
                onChange={(e) => handleLatChange(e.target.value)}
                placeholder="กรอกละติจูด"
                className={`w-full rounded-lg border px-3 py-2.5 focus:ring-2 focus:outline-none ${
                  isLatError
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {isLatError && (
                <p className="mt-1 text-xs text-red-500">
                  ❌ ค่าต้องอยู่ระหว่าง -90 ถึง 90
                </p>
              )}
            </div>

            {/* Longitude */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Longitude
              </label>
              <input
                type="number"
                step="any"
                value={inputLng}
                onChange={(e) => handleLngChange(e.target.value)}
                placeholder="กรอกลองจิจูด"
                className={`w-full rounded-lg border px-3 py-2.5 focus:ring-2 focus:outline-none ${
                  isLngError
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {isLngError && (
                <p className="mt-1 text-xs text-red-500">
                  ❌ ค่าต้องอยู่ระหว่าง -180 ถึง 180
                </p>
              )}
            </div>

            {/* จังหวัด */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                จังหวัด
              </label>
              <select
                value={selectedProvince}
                onChange={async (e) => {
                  const name = e.target.value;
                  setSelectedProvince(name);
                  if (selectedId) updateMarker(selectedId, { province: name });
                  if (name && mapRef.current) await flyToProvince(name, mapRef);
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">เลือกจังหวัด…</option>
                {TH_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* พื้นที่ */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                ขนาดพื้นที่ (ไร่)
              </label>
              <input
                type="number"
                min="1"
                max="10000"
                value={selectedMarker?.area ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  updateMarker(selectedId, { area: value });
                  const num = Number(value);
                  setIsAreaError(num < 1 || num > 10000);
                }}
                disabled={!selectedId}
                placeholder={selectedMarker ? "" : "เลือกหมุดก่อน"}
                className={`w-full rounded-lg border px-3 py-2.5 focus:ring-2 focus:outline-none disabled:bg-gray-100 ${
                  isAreaError
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {isAreaError && (
                <p className="mt-1 text-xs text-red-500">
                  ❌ กรุณากรอกค่าระหว่าง 1 - 10,000 ไร่ เท่านั้น
                </p>
              )}
            </div>

            {/* Deposition Velocity */}

            {/* ปุ่มควบคุม */}
            <div className="lg:col-span-6 md:col-span-2 flex flex-col sm:flex-row gap-3 mt-4">
              <button
                onClick={() => selectedId && simulate(selectedId, false)}
                disabled={disableSimulateBtn || !selectedId}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-600 px-4 py-2.5 font-medium text-white shadow-md hover:shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                <span>จำลองผลกระทบ</span>
              </button>

              <button
                onClick={clearAll}
                className="flex-1 rounded-lg bg-gray-600 px-4 py-2.5 font-medium text-white shadow-md hover:bg-gray-500 transition"
              >
                ล้างทั้งหมด
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg bg-white shadow-lg z-10 mb-10">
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
            addMarker={addMarker}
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
              {/* แสดง Rectangle เฉพาะ marker ที่ถูกเลือก */}
              {m.id === selectedId && m.area && m.result && (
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
              {/* แสดงวงกลมสำหรับทุก marker ที่มี result */}
              {m.area && m.result && m.result.subCircles && (
                <>
                  {m.result.subCircles.map((circle, index) => (
                    <Circle
                      key={`${m.id}-sub-${index}`}
                      center={circle.center}
                      radius={circle.radius}
                      pathOptions={{
                        color: circle.color,
                        weight: m.id === selectedId ? 2 : 1, // เส้นหนาขึ้นเมื่อถูกเลือก
                        fillOpacity: m.id === selectedId ? 0.1 : 0.05, // โปร่งใสน้อยลงเมื่อถูกเลือก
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
                        weight: m.id === selectedId ? 3 : 1, // เส้นหนาขึ้นเมื่อถูกเลือก
                        fillOpacity: m.id === selectedId ? 0.05 : 0.02,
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

      {/* 🧭 รายการหมุด */}
      {markers.length > 0 && (
        <div className="relative bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mt-6">
          {/* หัวข้อ */}
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            📍 รายการหมุดทั้งหมด
          </h2>

          {/* รายการหมุด */}
          <div className="max-h-72 overflow-auto space-y-2">
            {markers.map((m) => (
              <div
                key={m.id}
                onClick={() => togglePopup(m.id)}
                onMouseDown={() => {
                  setPopupMarkerId(null);
                  setShowPopup(false);
                }}
                className={`flex justify-between items-start p-4 rounded-lg border transition-all duration-200 cursor-pointer ${
                  m.id === selectedId
                    ? "bg-blue-50 border-blue-300 shadow-sm"
                    : "hover:bg-gray-50"
                }`}
              >
                {/* ข้อมูลหมุด */}
                <div>
                  <p className="font-semibold text-gray-900">
                    {m.name || "สถานที่ไม่ระบุ"}
                  </p>

                  <p className="text-sm text-gray-700 mt-1">
                    <span className="font-medium">จังหวัด:</span>{" "}
                    {m.province || "ไม่ระบุ"} |{" "}
                    <span className="font-medium">พื้นที่:</span>{" "}
                    {m.area || "-"} ไร่
                    {m.date && (
                      <>
                        {" | "}
                        <span className="font-medium">วันที่:</span>{" "}
                        {(() => {
                          const d = new Date(m.date);
                          return d.toLocaleDateString("th-TH", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          });
                        })()}
                      </>
                    )}
                    {m.result && (
                      <>
                        {" | "}
                        <span className="font-medium">PM2.5:</span>{" "}
                        <span style={{ color: m.result.level.color }}>
                          {m.result.pm25_max} µg/m³
                        </span>
                        {m.result.maxCircle && (
                          <>
                            {" | "}
                            <span className="font-medium">
                              รัศมีสูงสุด:
                            </span>{" "}
                            {(m.result.maxCircle.radius / 1000).toFixed(2)} กม.
                          </>
                        )}
                      </>
                    )}
                  </p>

                  <p className="text-xs text-gray-500 mt-1">
                    พิกัด: {m.lat.toFixed(6)}, {m.lng.toFixed(6)}
                  </p>
                </div>

                {/* ปุ่มลบหมุด */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeMarker(m.id);
                  }}
                  className="rounded-md bg-red-500 px-3 py-1 text-white hover:bg-red-600 shadow-sm"
                  title="ลบหมุดนี้"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* 🔍 Popup รายละเอียดหมุด */}
          {popupMarkerId && (
            <div
              className={`fixed inset-1 flex items-center justify-end  backdrop-blur-none z-50 transition-opacity duration-300 ${
                showPopup ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                  setShowPopup(false);
                  setTimeout(() => setPopupMarkerId(null), 300);
                }
              }}
            >
              <div
                className={`bg-white rounded-xl p-6 shadow-2xl border border-gray-200 
                  transform transition-transform duration-300 ml-auto mr-2
                  w-full max-w-[350px]  overflow-y-auto max-h-[100vh]
                  ${showPopup ? "scale-100" : "scale-95"}`}
                onMouseDown={(e) => e.stopPropagation()}
              >
                {markers
                  .filter((m) => m.id === popupMarkerId)
                  .map((m) => (
                    <div key={m.id} className="space-y-2 text-gray-800 text-sm">
                      <h3 className="text-lg font-semibold mb-2">
                        📍 {m.name || "ไม่ระบุ"}
                      </h3>

                      <p>จังหวัด: {m.province || "ไม่ระบุ"}</p>
                      <p>
                        พิกัด: {m.lat}, {m.lng}
                      </p>
                      <p>
                        วันที่:{" "}
                        {(() => {
                          const d = m.date || date;
                          if (!d) return "-";
                          const dateObj = new Date(d);
                          // แปลงเป็นวันที่ไทยแบบ วัน/เดือน/ปี พ.ศ.
                          return dateObj.toLocaleDateString("th-TH", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          });
                        })()}
                      </p>
                      <p>
                        เวลา: {(m.hour ?? hour).toString().padStart(2, "0")}.00
                        -{" "}
                        {(((m.hour ?? hour) + 1) % 24)
                          .toString()
                          .padStart(2, "0")}
                        .00
                      </p>
                      <p>พื้นที่: {m.area} ไร่</p>

                      {m.result && (
                        <>
                          <div className="border-t border-gray-200 my-2"></div>
                          <p>🌬 ความเร็วลม: {m.result.U.toFixed(2)} m/s</p>
                          <p>
                            รัศมีฝุ่นใหญ่สุด:{" "}
                            {(m.result.maxCircle.radius / 1000).toFixed(2)} กม.
                          </p>
                          <p>🧭 ทิศลม: {m.result.dir ?? "--"}°</p>
                          <p>☁️ Mixing Height: {m.result.b.toFixed(0)} m</p>
                          <p>💧 Deposition Velocity: {v_d.toFixed(4)} m/s</p>
                          <p>
                            PM2.5 (Box Model):{" "}
                            <span style={{ color: m.result.level.color }}>
                              {m.result.pm25_max} µg/m³ ({m.result.level.level})
                            </span>
                          </p>
                          <p>
                            PM2.5 (Max Circle):{" "}
                            <span style={{ color: m.result.maxCircle.color }}>
                              {m.result.maxCircle.pm25} µg/m³ (
                              {m.result.maxCircle.level})
                            </span>
                          </p>

                          {/* Sub-Circles */}
                          <hr className="my-2 border-gray-200" />
                          <p className="font-medium">🌫 Sub-Circles:</p>
                          {m.result.subCircles.map((circle, i) => (
                            <p key={i} className="text-gray-700">
                              วงที่ {i + 1}:{" "}
                              <span style={{ color: circle.color }}>
                                {circle.pm25} µg/m³ ({circle.level})
                              </span>
                            </p>
                          ))}
                        </>
                      )}

                      {/* ปุ่มยืนยัน / ปิด */}
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => simulate(m.id, true)}
                          disabled={!m.result}
                          className="flex-1 rounded-md bg-green-500 px-4 py-2 text-white font-medium hover:bg-green-600 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                        >
                          ยืนยันผลกระทบ
                        </button>

                        <button
                          onClick={() => {
                            setShowPopup(false);
                            setTimeout(() => setPopupMarkerId(null), 300);
                          }}
                          className="flex-1 rounded-md bg-gray-600 px-4 py-2 text-white font-medium hover:bg-gray-500 transition"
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
      )}
    </div>
  );
}

export default Map;
