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
import { Check, Trash2 } from "lucide-react";
import axios from "axios";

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
    console.log("Full API response:", js); // Debug log
    console.log("Address details:", js?.address); // Debug log

    // Try multiple address fields
    const possibleProvinces = [
      js?.address?.state,
      js?.address?.province,
      js?.address?.county,
      js?.address?.region,
      js?.address?.administrative_area_level_1,
    ].filter(Boolean);

    console.log("Possible provinces from API:", possibleProvinces); // Debug log

    return possibleProvinces[0] || "";
  } catch (err) {
    console.error("Error fetching province:", err);
    return "";
  }
}

// Function to find matching province name from TH_PROVINCES
function findMatchingProvince(provinceFromApi) {
  console.log("Trying to match province:", provinceFromApi); // Debug log

  if (!provinceFromApi) return "";

  // Direct match
  if (TH_PROVINCES.includes(provinceFromApi)) {
    console.log("Direct match found:", provinceFromApi);
    return provinceFromApi;
  }

  // Try to find partial matches or variations
  const matches = TH_PROVINCES.filter((province) => {
    // Remove common suffixes/prefixes for better matching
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

  console.log("All matches found:", matches); // Debug log
  const result = matches.length > 0 ? matches[0] : "";
  console.log("Final matched province:", result); // Debug log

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
    alert(`เลื่อนไปยังจังหวัดไม่สำเร็จ: ${e.message}`);
  }
}

// Convert rai to square meters and calculate rectangle bounds
function calculateRectangleBounds(lat, lng, areaRai) {
  const areaM2 = areaRai * 1600; // 1 rai = 1600 m²
  const sideLength = Math.sqrt(areaM2); // Assume square, side length in meters
  const metersPerDegree = 111139; // Approx. meters per degree of latitude/longitude
  const halfSideLat = sideLength / 2 / metersPerDegree; // Half side in degrees
  const halfSideLng = halfSideLat / Math.cos((lat * Math.PI) / 180); // Adjust for longitude
  const bounds = [
    [lat - halfSideLat, lng - halfSideLng], // Southwest corner
    [lat + halfSideLat, lng + halfSideLng], // Northeast corner
  ];
  return bounds;
}

// Calculate radii for 5 sub-circles and max circle based on wind speed (U in m/s)
function calculateSubCircleRadii(U) {
  const maxDistanceMeters = Math.min(U * 3600, 20000); // Cap at 20 km
  const subCircleRadius = maxDistanceMeters / 5; // Equal radius for all sub-circles
  const subCircleRadii = Array(5).fill(subCircleRadius); // All 5 sub-circles have the same radius
  return { subCircles: subCircleRadii, maxRadius: maxDistanceMeters };
}

// Calculate new centers for sub-circles based on wind direction
function calculateSubCircleCenters(lat, lng, radii, windDirection) {
  const metersPerDegree = 111139; // Approx. meters per degree
  const subCircleRadius = radii[0]; // Radius of each sub-circle
  const maxRadius = subCircleRadius * 5; // maxRadius is 5 times the sub-circle radius
  const centers = [];
  const rad = (windDirection * Math.PI) / 180; // Convert wind direction to radians
  const fractions = [0.2, 0.4, 0.6, 0.8, 1.0]; // Position centers at 20%, 40%, 60%, 80%, 100% of adjusted maxRadius
  const maxDistance = maxRadius - subCircleRadius; // Adjust max distance to keep sub-circles within maxCircle
  for (const fraction of fractions) {
    const distance = maxDistance * fraction; // Distance from marker for each center
    const deltaLat = (distance * Math.cos(rad)) / metersPerDegree;
    const deltaLng =
      (distance * Math.sin(rad)) /
      (metersPerDegree * Math.cos((lat * Math.PI) / 180));
    centers.push([lat + deltaLat, lng + deltaLng]);
  }
  return centers;
}

// Calculate PM2.5 for sub-circles using linear interpolation with minimum value for the 5th circle
function calculateSubCirclePM25(pm25_max, numCircles) {
  const pm25_values = [];
  for (let i = 0; i < numCircles; i++) {
    const fraction = 1 - (i + 1) / (numCircles + 0.5); // Adjust fraction to avoid 0 at the 5th circle
    const pm25 = parseFloat(pm25_max * fraction).toFixed(2);
    pm25_values.push(pm25 < 0.01 ? 0.01 : pm25); // Minimum value of 0.01 for the 5th circle
  }
  return pm25_values;
}

// Determine PM2.5 level and color
function getPMLevel(pmValue) {
  if (pmValue <= 12) return { level: "ดีมาก", color: "#00E400" };
  if (pmValue <= 35) return { level: "ดี", color: "#66CC00" };
  if (pmValue <= 55) return { level: "ปานกลาง", color: "#FFCE00" };
  if (pmValue <= 150) return { level: "มีผลกระทบต่อสุขภาพ", color: "#FF6600" };
  return { level: "อันตราย", color: "#ff0000ff" };
}

// -----------------------------
// Component
// -----------------------------
function Map() {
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
  const [markers, setMarkers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [popupMarkerId, setPopupMarkerId] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState("");
  const [inputLat, setInputLat] = useState("");
  const [inputLng, setInputLng] = useState("");
  const [isLatError, setIsLatError] = useState(false);
  const [isLngError, setIsLngError] = useState(false);
  const mapRef = useRef();
  const [isAreaError, setIsAreaError] = useState(false);

  // Load initial markers
  useEffect(() => {
    fetch("http://localhost:3001/api/pm25")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch PM2.5 data");
        return res.json();
      })
      .then((data) => {
        setMarkers(
          data.map((item) => ({
            id: item.id,
            lat: item.lat,
            lng: item.lng,
            name: item.location_name || "สถานที่ไม่ระบุ",
            area: "",
            result: null,
          }))
        );
      })
      .catch((err) => {
        console.error(err);
        alert("ไม่สามารถดึงข้อมูล PM2.5 ได้: " + err.message);
      });
  }, []);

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
  const disableSimulateBtn = isBeforeToday || (isToday && hour < currentHour);

  const maxDate = new Date(thailandNow);
  maxDate.setDate(thailandNow.getDate() + 7);
  const maxDateStr = maxDate.toISOString().slice(0, 10);

  const addMarker = async (latlng) => {
    console.log("Adding marker at:", latlng); // Debug log

    const name = await getPlaceName(latlng.lat, latlng.lng);
    const provinceFromApi = await getProvinceFromLatLng(latlng.lat, latlng.lng);

    console.log("Province from API:", provinceFromApi); // Debug log

    const matchedProvince = findMatchingProvince(provinceFromApi);

    console.log("Matched province:", matchedProvince); // Debug log

    const newMarker = {
      id: `temp-${Date.now()}`,
      lat: Number(latlng.lat.toFixed(6)),
      lng: Number(latlng.lng.toFixed(6)),
      name,
      province: matchedProvince,
      area: "",
      result: null,
    };

    console.log("New marker created:", newMarker); // Debug log

    setMarkers((prev) => {
      const updated = [...prev, newMarker];
      console.log("Updated markers list:", updated); // Debug log
      return updated;
    });

    setSelectedId(newMarker.id);

    // Update the input fields with the new marker's coordinates
    setInputLat(newMarker.lat.toString());
    setInputLng(newMarker.lng.toString());

    // Auto-update the province dropdown to show the matched province
    if (matchedProvince) {
      console.log("Setting selected province to:", matchedProvince); // Debug log
      setSelectedProvince(matchedProvince);
    } else {
      console.log("No province matched, clearing selection"); // Debug log
      setSelectedProvince("");
    }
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

    // Auto-update the province dropdown
    if (matchedProvince) {
      setSelectedProvince(matchedProvince);
    } else {
      setSelectedProvince("");
    }

    // Fly to the new marker
    if (mapRef.current) {
      mapRef.current.flyTo([lat, lng], 13, { duration: 1 });
    }
  };

  const handleLatChange = async (value) => {
    setInputLat(value);
    const lat = parseFloat(value);
    
    // Validate latitude range
    if (isNaN(lat) || lat < -90 || lat > 90) {
      setIsLatError(true);
    } else {
      setIsLatError(false);
      
      // If we have both valid coordinates, create or update marker
      if (!isNaN(lat) && inputLng && !isNaN(parseFloat(inputLng))) {
        const lng = parseFloat(inputLng);
        if (lng >= -180 && lng <= 180) {
          if (selectedId) {
            // Update existing marker
            await updateMarker(selectedId, { lat, lng });
          } else {
            // Create new marker
            await addMarkerFromInput(lat, lng);
          }
        }
      }
    }
  };

  const handleLngChange = async (value) => {
    setInputLng(value);
    const lng = parseFloat(value);
    
    // Validate longitude range
    if (isNaN(lng) || lng < -180 || lng > 180) {
      setIsLngError(true);
    } else {
      setIsLngError(false);
      
      // If we have both valid coordinates, create or update marker
      if (!isNaN(lng) && inputLat && !isNaN(parseFloat(inputLat))) {
        const lat = parseFloat(inputLat);
        if (lat >= -90 && lat <= 90) {
          if (selectedId) {
            // Update existing marker
            await updateMarker(selectedId, { lat, lng });
          } else {
            // Create new marker
            await addMarkerFromInput(lat, lng);
          }
        }
      }
    }
  };
  const removeMarker = async (id) => {
    try {
      const response = await axios.delete(
        `http://localhost:3001/api/delete-area/${id}`
      );
      if (response.status === 200) {
        setMarkers((prev) => prev.filter((m) => m.id !== id));
        if (selectedId === id) {
          setSelectedId(null);
          setInputLat("");
          setInputLng("");
        }
        if (popupMarkerId === id) {
          setPopupMarkerId(null);
          setShowPopup(false);
        }
        alert("ลบข้อมูลสำเร็จ");
      } else {
        throw new Error("การลบล้มเหลวจากเซิร์ฟเวอร์");
      }
    } catch (error) {
      console.error("Error deleting marker:", error);
      alert(
        "ไม่สามารถลบข้อมูลได้: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  const updateMarker = async (id, updates) => {
    // First update the marker immediately for responsive UI
    setMarkers((prev) =>
      prev.map((m) =>
        String(m.id) === String(id) ? { ...m, ...updates, result: null } : m
      )
    );

    // If updating coordinates, also update the location name and province
    if (updates.lat !== undefined && updates.lng !== undefined) {
      try {
        console.log("Updating location info for coordinates:", updates.lat, updates.lng);
        
        const name = await getPlaceName(updates.lat, updates.lng);
        const provinceFromApi = await getProvinceFromLatLng(updates.lat, updates.lng);
        const matchedProvince = findMatchingProvince(provinceFromApi);
        
        console.log("Found location info:", { name, provinceFromApi, matchedProvince });
        
        setMarkers((prev) =>
          prev.map((m) =>
            String(m.id) === String(id) 
              ? { ...m, name, province: matchedProvince }
              : m
          )
        );

        // Update province dropdown if this is the selected marker
        if (String(id) === String(selectedId)) {
          console.log("Updating selected province to:", matchedProvince);
          setSelectedProvince(matchedProvince || "");
        }

        // Also update the map position
        if (mapRef.current) {
          mapRef.current.flyTo([updates.lat, updates.lng], 13, { duration: 1 });
        }
      } catch (error) {
        console.error("Error updating marker location info:", error);
      }
    }
  };

  const simulate = async () => {
    console.log("Starting simulation with:", { selectedId, date, hour });
    if (disableSimulateBtn) {
      console.log("Simulation disabled: Past date/time selected", {
        date,
        hour,
        currentHour,
      });
      return alert("ไม่สามารถจำลองเวลาที่ผ่านมาได้");
    }

    const marker = markers.find((m) => String(m.id) === String(selectedId));
    if (!marker) {
      console.log("No marker found:", { selectedId, markers });
      return alert("กรุณาเลือกหมุด");
    }
    if (marker.lat == null || marker.lng == null) {
      console.log("Invalid marker coordinates:", marker);
      return alert("ตำแหน่งไม่ถูกต้อง");
    }

    const areaRai = parseFloat(marker.area);
    if (isNaN(areaRai) || areaRai <= 0 || areaRai > 10000) {
      console.log("Invalid areaRai:", { area: marker.area, areaRai });
      return alert("กรุณากรอกขนาดพื้นที่ระหว่าง 1-10,000 ไร่");
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${marker.lat}&longitude=${marker.lng}&hourly=wind_speed_10m,wind_direction_10m,boundary_layer_height&timezone=Asia%2FBangkok&start_date=${date}&end_date=${date}&wind_speed_unit=ms`;
    console.log("Fetching weather data from:", url);

    try {
      const response = await fetch(url);
      if (!response.ok) {
        console.error("Fetch failed:", {
          status: response.status,
          statusText: response.statusText,
        });
        throw new Error(`ไม่สามารถดึงข้อมูลสภาพอากาศ: ${response.statusText}`);
      }
      const js = await response.json();
      console.log("Weather data:", js);

      const idx = js.hourly?.time?.findIndex(
        (t) => t === `${date}T${hour.toString().padStart(2, "0")}:00`
      );
      if (idx === -1) {
        console.log("Hour not found:", {
          time: js.hourly?.time,
          selectedTime: `${date}T${hour.toString().padStart(2, "0")}:00`,
        });
        throw new Error("ไม่พบข้อมูลชั่วโมงที่เลือก");
      }

      const U = js.hourly.wind_speed_10m?.[idx];
      const b = js.hourly.boundary_layer_height?.[idx];
      const dir = js.hourly.wind_direction_10m?.[idx];
      console.log("Weather values:", { U, b, dir });
      if ([U, b, dir].some((v) => v === undefined || v === null)) {
        throw new Error("ข้อมูลสภาพอากาศไม่ครบถ้วน");
      }
      if (U === 0 || b === 0) {
        console.log("Invalid weather data:", { U, b });
        throw new Error("ความเร็วลมหรือ mixing height เป็นศูนย์");
      }

      // Box Model for Rectangle
      const acres = areaRai * 0.39525691699605;
      const P = (4e7 * acres) / (24 * 3600); // mg/s
      const Q = P; // mg/s
      const A = acres * 4046.85642;
      const W = Math.sqrt(A) * (Math.SQRT2 / 2);
      const C0mg = P / (U * W * b); // mg/m³
      if (isNaN(C0mg) || !isFinite(C0mg)) {
        console.log("Invalid Box Model calculation:", { P, U, W, b });
        throw new Error("การคำนวณ Box Model ไม่ถูกต้อง");
      }
      const C0ug = C0mg * 1000; // µg/m³
      console.log("Box model results:", { acres, P, Q, A, W, C0mg, C0ug });

      const pm10_min = parseFloat(0.6 * C0ug).toFixed(1);
      const pm10_max = parseFloat(0.75 * C0ug).toFixed(1);
      const pm25_min = parseFloat(0.36 * pm10_min).toFixed(1);
      const pm25_max = parseFloat(0.65 * pm10_max).toFixed(1);
      const level = getPMLevel(parseFloat(pm25_max));
      console.log("PM values:", {
        pm10_min,
        pm10_max,
        pm25_min,
        pm25_max,
        level,
      });

      // Calculate 5 sub-circles and max circle
      const { subCircles: subCircleRadii, maxRadius } =
        calculateSubCircleRadii(U);
      const subCircleCenters = calculateSubCircleCenters(
        marker.lat,
        marker.lng,
        subCircleRadii,
        dir
      );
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
      console.log("Sub-circles:", subCircles);

      // Max circle (centered at marker, PM2.5 = 0)
      const maxCircle = {
        radius: maxRadius,
        center: [marker.lat, marker.lng],
        pm25: "0.00",
        color: getPMLevel(0).color,
        level: getPMLevel(0).level,
      };
      console.log("Max circle:", maxCircle);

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
      };

      // Persist
      try {
        const response = await axios.post(
          "http://localhost:3001/api/save-data",
          {
            area: {
              lat: marker.lat,
              lng: marker.lng,
              location_name: marker.name,
              area_rai: areaRai,
              measure_time: `${hour.toString().padStart(2, "0")}:00:00`,
              created_at: new Date()
                .toISOString()
                .slice(0, 19)
                .replace("T", " "),
            },
            box_model: {
              officer_id: 1,
              pm25_min: newResult.pm25_min,
              pm25_max: newResult.pm25_max,
              created_at: new Date()
                .toISOString()
                .slice(0, 19)
                .replace("T", " "),
            },
            dispersion_area: {
              box_model_id: null,
              max_distance: maxRadius,
              dust_radius: maxRadius,
              red_zone: subCircles[0]?.pm25,
              green_zone: maxCircle.pm25,
              orange_zone: subCircles[Math.floor(subCircles.length / 2)]?.pm25,
              created_at: new Date()
                .toISOString()
                .slice(0, 19)
                .replace("T", " "),
            },
            open_meteo: {
              officer_id: 1,
              record_datetime: `${date} ${hour
                .toString()
                .padStart(2, "0")}:00:00`,
              avg_wind_speed: newResult.U,
              wind_direction: newResult.dir,
              mixing_height: newResult.b,
              created_at: new Date()
                .toISOString()
                .slice(0, 19)
                .replace("T", " "),
            },
          }
        );
        console.log("Backend response:", response.data);

        const newMarker = {
          ...marker,
          id: response.data.area_id,
          result: newResult,
        };
        setMarkers((prev) =>
          prev.map((m) => (m.id === marker.id ? newMarker : m))
        );
        
        // Update selectedId to the new ID from backend
        setSelectedId(response.data.area_id);
        
        alert("บันทึกข้อมูลสำเร็จ");
      } catch (backendErr) {
        console.error(
          "Backend error:",
          backendErr.response?.data || backendErr.message
        );
        throw new Error(
          `ไม่สามารถบันทึกข้อมูลไป backend: ${backendErr.message}`
        );
      }
    } catch (err) {
      console.error("Simulation error:", err);
      alert(`เกิดข้อผิดพลาด: ${err.message}`);
    }
  };

  const clearAll = () => {
    setMarkers([]);
    setSelectedId(null);
    setPopupMarkerId(null);
    setShowPopup(false);
    setSelectedProvince("");
    setInputLat("");
    setInputLng("");
    if (mapRef.current)
      mapRef.current.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 1 });
  };

  const togglePopup = (id) => {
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

      // Update input fields with marker coordinates
      setInputLat(selectedMarker.lat.toString());
      setInputLng(selectedMarker.lng.toString());

      // Update province dropdown when marker is selected
      if (selectedMarker.province) {
        setSelectedProvince(selectedMarker.province);
      }

      if (mapRef.current)
        mapRef.current.flyTo([selectedMarker.lat, selectedMarker.lng], 13, {
          duration: 1,
        });
    }
  };

  const selectedMarker = markers.find(
    (m) => String(m.id) === String(selectedId)
  );

  return (
    <div className="container mx-auto space-y-6 p-4 relative">
      {/* ส่วนให้กรอกข้อมูล */}
      <div className="mx-auto w-full max-w-7xl rounded-3xl border border-zinc-200 bg-zinc-50 p-10 shadow-xl duration-300">
        <h2 className="mb-4 text-xl font-bold text-zinc-800">
          ตั้งค่าการจำลอง
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              วันที่
            </label>
            <input
              type="date"
              value={date}
              min={thailandNow.toISOString().slice(0, 10)}
              max={maxDateStr}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 focus:ring-2 focus:ring-zinc-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              ชั่วโมง
            </label>
            <select
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 focus:ring-2 focus:ring-zinc-600 focus:outline-none"
            >
              {Array.from({ length: 24 }, (_, i) => {
                const isPastHour =
                  isBeforeToday || (isToday && i < currentHour);
                return (
                  <option
                    key={i}
                    value={i}
                    disabled={isPastHour}
                    className={isPastHour ? "text-zinc-400" : ""}
                  >
                    {i.toString().padStart(2, "0")}.00-
                    {((i + 1) % 24).toString().padStart(2, "0")}.00
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Latitude
            </label>
            <input
              type="number"
              step="any"
              value={inputLat}
              onChange={(e) => handleLatChange(e.target.value)}
              placeholder="กรอกละติจูด"
              className={`w-full rounded-md border px-3 py-2 focus:ring-2 focus:outline-none
                ${isLatError 
                  ? "border-red-500 focus:ring-red-500" 
                  : "border-zinc-300 focus:ring-zinc-600"
                }
              `}
            />
            {isLatError && (
              <p className="mt-1 text-xs text-red-500">
                ❌ ค่าต้องอยู่ระหว่าง -90 ถึง 90
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
              Longitude
            </label>
            <input
              type="number"
              step="any"
              value={inputLng}
              onChange={(e) => handleLngChange(e.target.value)}
              placeholder="กรอกลองจิจูด"
              className={`w-full rounded-md border px-3 py-2 focus:ring-2 focus:outline-none
                ${isLngError 
                  ? "border-red-500 focus:ring-red-500" 
                  : "border-zinc-300 focus:ring-zinc-600"
                }
              `}
            />
            {isLngError && (
              <p className="mt-1 text-xs text-red-500">
                ❌ ค่าต้องอยู่ระหว่าง -180 ถึง 180
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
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
              className="w-full rounded-md border border-zinc-300 px-3 py-2 focus:ring-2 focus:ring-zinc-600 focus:outline-none"
            >
              <option value="">เลือกจังหวัด…</option>
              {TH_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">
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

                // ตรวจสอบ error
                const num = Number(value);
                if (num < 1 || num > 10000) {
                  setIsAreaError(true);
                } else {
                  setIsAreaError(false);
                }
              }}
              disabled={!selectedId}
              placeholder={selectedMarker ? "" : "เลือกหมุดก่อน"}
              className={`w-full rounded-md border px-3 py-2 focus:ring-2 focus:outline-none disabled:bg-zinc-100
        ${
          isAreaError
            ? "border-red-500 focus:ring-red-500"
            : "border-zinc-300 focus:ring-zinc-600"
        }
    `}
            />
            {isAreaError && (
              <p className="mt-1 text-sm text-red-500">
                ❌ กรุณากรอกค่าระหว่าง 1 - 10,000 ไร่ เท่านั้น
              </p>
            )}
          </div>
          <div className="lg:col-span-6 md:col-span-2 flex gap-2">
            <button
              onClick={simulate}
              disabled={disableSimulateBtn || !selectedId}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-zinc-800 px-3 py-2 font-medium text-white shadow-sm transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
            >
              <Check className="h-4 w-4" />
              <span>จำลองผลกระทบ</span>
            </button>
            <button
              onClick={clearAll}
              className="flex-1 rounded-lg bg-zinc-600 px-3 py-2 font-medium text-white shadow-sm transition hover:bg-zinc-500"
            >
              ล้างทั้งหมด
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg bg-white shadow-lg z-10">
        <MapContainer
          center={[13.736717, 100.523186]}
          zoom={8}
          style={{ height: "500px" }}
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
                    console.log("Marker clicked:", m.id); // Debug log
                    togglePopup(m.id);
                  },
                }}
              />
              {m.id === selectedId && m.area && (
                <Rectangle
                  bounds={calculateRectangleBounds(
                    m.lat,
                    m.lng,
                    parseFloat(m.area)
                  )}
                  pathOptions={{
                    color: m.result?.level?.color || "blue",
                    weight: 2,
                    fillOpacity: 0.2,
                  }}
                />
              )}
              {m.id === selectedId &&
                m.area &&
                m.result &&
                m.result.subCircles && (
                  <>
                    {m.result.subCircles.map((circle, index) => (
                      <Circle
                        key={index}
                        center={circle.center}
                        radius={circle.radius}
                        pathOptions={{
                          color: circle.color,
                          weight: 1,
                          fillOpacity: 0.1,
                        }}
                      />
                    ))}
                    {m.result.maxCircle && (
                      <Circle
                        center={m.result.maxCircle.center}
                        radius={m.result.maxCircle.radius}
                        pathOptions={{
                          color: m.result.maxCircle.color,
                          weight: 2,
                          fillOpacity: 0.05,
                        }}
                      />
                    )}
                  </>
                )}
            </div>
          ))}
        </MapContainer>
      </div>
      
      {/* รายการหมุด */}
      {markers.length > 0 && (
        <div className="relative rounded-lg bg-white p-6 shadow-lg z-20">
          <h2 className="mb-4 text-xl font-bold">รายการหมุด</h2>
          <div className="max-h-64 space-y-2 overflow-auto">
            {markers.map((m) => (
              <div
                key={m.id}
                className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${
                  m.id === selectedId ? "bg-green-50" : "hover:bg-gray-50"
                }`}
                onClick={() => togglePopup(m.id)}
                onMouseDown={() => {
                  setPopupMarkerId(null);
                  setShowPopup(false);
                }}
              >
                <div>
                  <div className="font-medium">
                    {m.name || "สถานที่ไม่ระบุ"}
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
                    พิกัด: {m.lat.toFixed(6)}, {m.lng.toFixed(6)}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeMarker(m.id);
                  }}
                  className="rounded-md bg-red-500 px-3 py-1 text-white hover:bg-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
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
                        <div>
                          <span className="font-semibold">📍ชื่อสถานที่:</span>{" "}
                          {m.name || "ไม่ระบุ"}
                        </div>
                        <div>
                          <span className="font-semibold">จังหวัด:</span>{" "}
                          {m.province || "ไม่ระบุ"}
                        </div>
                        <div>
                          <span className="font-semibold">พิกัด:</span> {m.lat},{" "}
                          {m.lng}
                        </div>
                        <div>
                          <span className="font-semibold">วันที่:</span> {date}
                        </div>
                        <div>
                          <span className="font-semibold">เวลา:</span>{" "}
                          {hour.toString().padStart(2, "0")}.00-
                          {((hour + 1) % 24).toString().padStart(2, "0")}.00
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
                                🌫 Sub-Circles:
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
                      </div>
                    ))}
                  <button
                    onClick={() => {
                      setShowPopup(false);
                      setTimeout(() => setPopupMarkerId(null), 300);
                    }}
                    className="mt-4 w-full rounded-md bg-zinc-600 px-4 py-2 text-white hover:bg-zinc-700"
                  >
                    ปิด
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Map;