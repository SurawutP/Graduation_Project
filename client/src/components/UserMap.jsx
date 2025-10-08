"use client";

import { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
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

const PROVINCE_CENTERS = {
  "Ang Thong": { lat: 14.58330306, lng: 100.4499997 },
  "Bangkok Metropolis": { lat: 13.74999921, lng: 100.5166447 },
  "Buri Ram": { lat: 15.00043968, lng: 103.116641 },
  Chachoengsao: { lat: 13.67900105, lng: 101.0760037 },
  "Chai Nat": { lat: 15.17900402, lng: 100.1259997 },
  Chaiyaphum: { lat: 15.8040082, lng: 102.0386189 },
  Chanthaburi: { lat: 12.61327272, lng: 102.0978918 },
  "Chiang Mai": { lat: 18.7999752, lng: 98.98004594 },
  "Chiang Rai": { lat: 19.91187115, lng: 99.82645422 },
  "Chon Buri": { lat: 13.15902753, lng: 100.9286608 },
  Chumphon: { lat: 10.51267743, lng: 99.18721676 },
  Kalasin: { lat: 16.42799707, lng: 103.5090007 },
  "Kamphaeng Phet": { lat: 16.47299704, lng: 99.52900267 },
  Kanchanaburi: { lat: 14.01742474, lng: 99.52202836 },
  "Khon Kaen": { lat: 16.42004295, lng: 102.8300435 },
  Krabi: { lat: 8.052003097, lng: 98.91199867 },
  Lampang: { lat: 18.29155662, lng: 99.48125565 },
  Lamphun: { lat: 18.50300114, lng: 99.07399856 },
  Loei: { lat: 17.49188967, lng: 101.7315059 },
  "Lop Buri": { lat: 14.80401756, lng: 100.6186023 },
  "Mae Hong Son": { lat: 19.30100405, lng: 97.96899665 },
  "Maha Sarakham": { lat: 16.18399803, lng: 103.2980045 },
  "Nakhon Nayok": { lat: 14.20000203, lng: 101.2159987 },
  "Nakhon Pathom": { lat: 13.81799707, lng: 100.0639986 },
  "Nakhon Phanom": { lat: 17.39447959, lng: 104.76946 },
  "Nakhon Ratchasima": { lat: 15.58402163, lng: 102.4185957 },
  "Nakhon Sawan": { lat: 15.70003522, lng: 100.0700052 },
  "Nakhon Si Thammarat": { lat: 8.153958353, lng: 99.72863074 },
  Nan: { lat: 18.78684938, lng: 100.7714611 },
  Narathiwat: { lat: 6.431841246, lng: 101.8214229 },
  "Nong Khai": { lat: 17.87326174, lng: 102.747878 },
  Nonthaburi: { lat: 13.83368919, lng: 100.4833134 },
  "Pathum Thani": { lat: 14.01711468, lng: 100.5333361 },
  Pattani: { lat: 6.864003023, lng: 101.2500006 },
  Phangnga: { lat: 8.451000086, lng: 98.53399857 },
  Phatthalung: { lat: 7.61499898, lng: 100.0809996 },
  Phayao: { lat: 19.17070192, lng: 99.90830969 },
  Phetchabun: { lat: 16.41899707, lng: 101.1590017 },
  Phetchaburi: { lat: 13.11329388, lng: 99.9411759 },
  Phichit: { lat: 16.43900405, lng: 100.3490017 },
  Phitsanulok: { lat: 16.8283126, lng: 100.2728869 },
  "Phra Nakhon Si Ayutthaya": { lat: 14.35879925, lng: 100.5684244 },
  Phrae: { lat: 18.15329632, lng: 100.1629195 },
  Phuket: { lat: 7.876533426, lng: 98.3815295 },
  "Prachin Buri": { lat: 14.0572156, lng: 101.3767989 },
  "Prachuap Khiri Khan": { lat: 11.80299605, lng: 99.80000169 },
  Ranong: { lat: 9.962001095, lng: 98.63800257 },
  Ratchaburi: { lat: 13.54189821, lng: 99.82154496 },
  Rayong: { lat: 12.67184796, lng: 101.2814559 },
  "Roi Et": { lat: 16.050996, lng: 103.6549986 },
  "Sa Kaeo": { lat: 13.68235476, lng: 102.4969372 },
  "Sakon Nakhon": { lat: 17.16790428, lng: 104.1478959 },
  "Samut Prakan": { lat: 13.60690716, lng: 100.6114709 },
  "Samut Sakhon": { lat: 13.536, lng: 100.2740046 },
  "Samut Songkhram": { lat: 13.41299699, lng: 100.0009986 },
  Saraburi: { lat: 14.53036501, lng: 100.8799816 },
  Satun: { lat: 6.616701099, lng: 100.0666986 },
  "Si Sa Ket": { lat: 15.12025148, lng: 104.3298486 },
  "Sing Buri": { lat: 14.886999, lng: 100.4010036 },
  Songkhla: { lat: 6.996432107, lng: 100.4714278 },
  "Songkhla (songkhla Lake)": { lat: 7.209959126, lng: 100.5600012 },
  Sukhothai: { lat: 17.01186729, lng: 99.7515234 },
  "Suphan Buri": { lat: 14.47100105, lng: 100.1289966 },
  "Surat Thani": { lat: 9.1500991, lng: 99.34012732 },
  Surin: { lat: 14.88682904, lng: 103.4914502 },
  Tak: { lat: 16.71617474, lng: 98.57076859 },
  Trang: { lat: 7.563400084, lng: 99.60801794 },
  Trat: { lat: 12.23700309, lng: 102.5090016 },
  "Ubon Ratchathani": { lat: 15.24995933, lng: 104.8300248 },
  "Udon Thani": { lat: 17.4047632, lng: 102.7893225 },
  "Uthai Thani": { lat: 15.38186342, lng: 100.026442 },
  Uttaradit: { lat: 17.63162274, lng: 100.0971871 },
  Yala: { lat: 6.550490335, lng: 101.2850732 },
  Yasothon: { lat: 15.78799812, lng: 104.1509977 },
};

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
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 500);
  }, [map]);
  return null;
}

function MapClickHandler({ setSelectedMarkerId }) {
  useMapEvents({
    mousedown: () => {
      setSelectedMarkerId(null);
    },
  });
  return null;
}

// Reverse geocode province from lat/lng
// async function getProvinceFromLatLng(lat, lng) {
//   try {
//     const res = await axios.get("https://nominatim.openstreetmap.org/reverse", {
//       params: { format: "json", lat, lon: lng, zoom: 10, addressdetails: 1 },
//       headers: {
//         "User-Agent": "PM25-Sim/1.0 (contact@example.com)",
//         "Accept-Language": "th,en;q=0.8",
//       },
//     });
//     const js = res.data;
//     const possibleProvinces = [
//       js?.address?.state,
//       js?.address?.province,
//       js?.address?.county,
//       js?.address?.region,
//       js?.address?.administrative_area_level_1,
//     ].filter(Boolean);
//     return possibleProvinces[0] || "";
//   } catch (err) {
//     console.error("Error fetching province:", err);
//     return "";
//   }
// }

// Function to find matching province name from TH_PROVINCES
// function findMatchingProvince(provinceFromApi) {
//   if (!provinceFromApi) return "";

//   if (TH_PROVINCES.includes(provinceFromApi)) {
//     return provinceFromApi;
//   }

//   const matches = TH_PROVINCES.filter((province) => {
//     const cleanApi = provinceFromApi
//       .replace(/จังหวัด|changwat|province|จ\./gi, "")
//       .trim();
//     const cleanProvince = province
//       .replace(/จังหวัด|changwat|province|จ\./gi, "")
//       .trim();

//     const isMatch =
//       cleanProvince.includes(cleanApi) ||
//       cleanApi.includes(cleanProvince) ||
//       cleanProvince.toLowerCase().includes(cleanApi.toLowerCase()) ||
//       cleanApi.toLowerCase().includes(cleanProvince.toLowerCase());

//     return isMatch;
//   });

//   return matches.length > 0 ? matches[0] : "";
// }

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

// Calculate radii for 5 sub-circles and max circle based on wind speed (U in m/s)
function calculateSubCircleRadii(U) {
  const maxDistanceMeters = Math.min(U * 3600, 20000);
  const subCircleRadius = maxDistanceMeters / 5;
  const subCircleRadii = Array(5).fill(subCircleRadius);
  return { subCircles: subCircleRadii, maxRadius: maxDistanceMeters };
}

// Calculate PM2.5 using decay rate k = v_d / (U * b)
function calculateDecayPM25(pm25_max, distance, b, U, v_d) {
  const k = v_d / b; // 1/m
  const pm25 = pm25_max * Math.exp(-k * distance);
  return Number.parseFloat(pm25).toFixed(2);
}

// Determine PM2.5 level and color
function getPMLevel(pmValue) {
  if (pmValue > 0 && pmValue <= 15.0)
    return { level: "ดีมาก", color: "#03b0f5" };
  else if (pmValue > 15.1 && pmValue <= 25.0)
    return { level: "ดี", color: "#66CC00" };
  else if (pmValue > 25.1 && pmValue <= 37.5)
    return { level: "ปานกลาง", color: "#FFCE00" };
  else if (pmValue > 37.6 && pmValue <= 75.0)
    return { level: "เริ่มมีผลต่อสุขภาพ", color: "#FF6600" };
  else return { level: "มีผลต่อสุขภาพ", color: "#FF0000" };
}

// Format measure_time to Thai time
function formatThaiTime(utcDateString) {
  if (!utcDateString || utcDateString === "ไม่ระบุ") return "ไม่ระบุ";
  try {
    const utcDate = new Date(utcDateString);
    const thailandDate = new Date(
      utcDate.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
    );
    return thailandDate.toLocaleString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch (e) {
    console.warn("Invalid measure_time format:", utcDateString, e.message);
    return "ไม่ระบุ";
  }
}

// Fetch daily weather forecast
async function fetchDailyWeather(lat, lng, setWeatherData) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=Asia%2FBangkok&forecast_days=7`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch weather data");
    const data = await response.json();
    setWeatherData(data.daily);
  } catch (error) {
    console.error("Weather fetch error:", error);
    toast.error("ไม่สามารถดึงข้อมูลสภาพอากาศได้");
  }
}

// Legend component
function Legend() {}

// Weather Widget component
function WeatherWidget({ weatherData }) {
  if (!weatherData) return null;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 mt-5 border-2 border-slate-200">
      <h3 className="font-bold text-base mb-5 text-slate-900">
        สภาพอากาศรายวัน
      </h3>
      <div className="space-y-3">
        {weatherData.time.slice(0, 5).map((time, index) => (
          <div
            key={index}
            className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
          >
            <span className="text-sm font-semibold text-slate-700">{time}</span>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-slate-600">
                {weatherData.temperature_2m_min[index]}° -{" "}
                {weatherData.temperature_2m_max[index]}°
              </span>
              <span className="font-semibold text-blue-600">
                {weatherData.wind_speed_10m_max[index]} km/h
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Simulate dispersion calculation
async function simulateDispersion(marker) {
  if (!marker.area || Number.parseFloat(marker.area) <= 0) {
    return null;
  }

  const areaRai = Number.parseFloat(marker.area);
  const v_d = 0.32; // Deposition velocity (m/s) as in Map.jsx

  // Get current weather data
  const now = new Date();
  const thailandTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
  );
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
    const acres = areaRai * 0.39525691699605;
    const P = (4e7 * acres) / (24 * 3600); // mg/s
    const A = acres * 4046.85642;
    const W = Math.sqrt(A) * (Math.SQRT2 / 2);
    const C0mg = P / (U * W * b); // mg/m³

    if (isNaN(C0mg) || !isFinite(C0mg)) {
      throw new Error("การคำนวณ Box Model ไม่ถูกต้อง");
    }

    const C0ug = C0mg * 1000; // µg/m³
    const pm10_min = Number.parseFloat(0.6 * C0ug).toFixed(1);
    const pm10_max = Number.parseFloat(0.75 * C0ug).toFixed(1);
    const pm25_min = Number.parseFloat(0.36 * pm10_min).toFixed(1);
    const pm25_max = Number.parseFloat(0.65 * pm10_max).toFixed(1);
    const level = getPMLevel(Number.parseFloat(pm25_max));

    // Calculate dispersion circles
    const { subCircles: subCircleRadii, maxRadius } =
      calculateSubCircleRadii(U);
    const subCircleCenters = calculateSubCircleCenters(
      marker.lat,
      marker.lng,
      subCircleRadii,
      dir
    );
    const maxDistance = maxRadius - subCircleRadii[0];
    const midpoints = [0.1, 0.3, 0.5, 0.7, 0.9];
    const subCircles = subCircleRadii.map((radius, index) => {
      const distance = maxDistance * midpoints[index];
      const pm25 = calculateDecayPM25(pm25_max, distance, b, U, v_d);
      const circleLevel = getPMLevel(Number.parseFloat(pm25));
      return {
        radius,
        center: subCircleCenters[index],
        pm25,
        color: circleLevel.color,
        level: circleLevel.level,
      };
    });

    const pm25_maxCircle = calculateDecayPM25(pm25_max, maxRadius, b, U, v_d);
    const maxCircle = {
      radius: maxRadius,
      center: [marker.lat, marker.lng],
      pm25: pm25_maxCircle,
      color: getPMLevel(Number.parseFloat(pm25_maxCircle)).color,
      level: getPMLevel(Number.parseFloat(pm25_maxCircle)).level,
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
      isCalculated: false,
    };
  } catch (error) {
    console.error("Simulation error:", error);
    toast.error(`เกิดข้อผิดพลาด: ${error.message}`);
    return null;
  }
}

function UserMap() {
  // const navigate = useNavigate();
  const DEFAULT_CENTER = [13.736717, 100.523186];
  const DEFAULT_ZOOM = 8;

  const [markers, setMarkers] = useState([]);
  const [selectedMarkerId, setSelectedMarkerId] = useState(null);
  const [selectedProvince, setSelectedProvince] = useState("");
  const [showAll, setShowAll] = useState(true);
  const [weatherData, setWeatherData] = useState(null);
  const [currentLatLng, setCurrentLatLng] = useState(DEFAULT_CENTER);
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
            const v_d = 0.32; // Deposition velocity (m/s) as in Map.jsx

            if (item.box_model && item.dispersion_area && item.open_meteo) {
              const U = item.open_meteo.avg_wind_speed || 0;
              const dir = item.open_meteo.wind_direction || 0;
              const b = item.open_meteo.mixing_height || 0;

              // Calculate sub-circles to match Map.jsx
              let subCircles = [];
              if (item.dispersion_area.dust_radius > 0) {
                const subCircleRadius = item.dispersion_area.dust_radius / 5;
                const subCircleRadii = Array(5).fill(subCircleRadius);
                const subCircleCenters = calculateSubCircleCenters(
                  item.lat,
                  item.lng,
                  subCircleRadii,
                  dir
                );

                const maxDistance =
                  item.dispersion_area.dust_radius - subCircleRadius;
                const midpoints = [0.1, 0.3, 0.5, 0.7, 0.9];
                subCircles = subCircleRadii.map((radius, index) => {
                  const distance = maxDistance * midpoints[index];
                  const pm25 = calculateDecayPM25(
                    item.box_model.pm25_max,
                    distance,
                    b,
                    U,
                    v_d
                  );
                  const circleLevel = getPMLevel(Number.parseFloat(pm25));
                  return {
                    radius,
                    center: subCircleCenters[index],
                    pm25,
                    color: circleLevel.color,
                    level: circleLevel.level,
                  };
                });
              }

              const pm25_maxCircle = calculateDecayPM25(
                item.box_model.pm25_max,
                item.dispersion_area.max_distance || 0,
                b,
                U,
                v_d
              );

              result = {
                U: U,
                b: b,
                dir: dir,
                pm10_min: item.box_model.pm10_min || "0.0",
                pm10_max: item.box_model.pm10_max || "0.0",
                pm25_min: item.box_model.pm25_min || "0.0",
                pm25_max: item.box_model.pm25_max || "0.0",
                level: getPMLevel(Number.parseFloat(item.box_model.pm25_max)),
                subCircles: subCircles,
                maxCircle: {
                  radius: item.dispersion_area.max_distance || 0,
                  center: [item.lat, item.lng],
                  pm25: pm25_maxCircle,
                  color: getPMLevel(Number.parseFloat(pm25_maxCircle)).color,
                  level: getPMLevel(Number.parseFloat(pm25_maxCircle)).level,
                },
                isCalculated: true,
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

  // Get current location and load last position
  useEffect(() => {
    const lastPosition = localStorage.getItem("lastPosition");
    if (lastPosition) {
      const { lat, lng } = JSON.parse(lastPosition);
      setCurrentLatLng([lat, lng]);
      if (mapRef.current) {
        mapRef.current.flyTo([lat, lng], 13, { duration: 1 });
      }
      fetchDailyWeather(lat, lng, setWeatherData);
    } else {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCurrentLatLng([lat, lng]);
          if (mapRef.current) {
            mapRef.current.flyTo([lat, lng], 13, { duration: 1 });
          }
          localStorage.setItem("lastPosition", JSON.stringify({ lat, lng }));
          fetchDailyWeather(lat, lng, setWeatherData);
        },
        (err) => {
          console.error("Geolocation error:", err);
          toast.error("ไม่สามารถดึงตำแหน่งปัจจุบันได้");
          fetchDailyWeather(
            DEFAULT_CENTER[0],
            DEFAULT_CENTER[1],
            setWeatherData
          );
        }
      );
    }
  }, []);

  // Add warning overlay
  useEffect(() => {
    if (mapRef.current) {
      const textbox = L.control({ position: "topright" });
      textbox.onAdd = function () {
        this._div = L.DomUtil.create(
          "div",
          "info bg-white p-2 rounded shadow text-red-600 font-bold"
        );
        this._div.innerHTML = "โปรดหลีกเลี่ยงพื้นที่สีแดง";
        return this._div;
      };
      textbox.addTo(mapRef.current);

      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize();
        }
      }, 100);
    }
  }, []);

  // Update weather when province changes
  useEffect(() => {
    if (selectedProvince && PROVINCE_CENTERS[selectedProvince]) {
      const { lat, lng } = PROVINCE_CENTERS[selectedProvince];
      fetchDailyWeather(lat, lng, setWeatherData);
    }
  }, [selectedProvince]);

  const handleProvinceChange = (e) => {
    const province = e.target.value;
    setSelectedProvince(province);
    if (province) {
      setShowAll(false); // Uncheck showAll when a province is selected
      flyToProvince(province, mapRef);
      localStorage.setItem("lastProvince", province);
    } else {
      setShowAll(true); // Check showAll when "ทุกจังหวัด" is selected
    }
  };

  const toggleShowAll = () => {
    setShowAll(!showAll);
    if (!showAll) {
      setSelectedProvince("");
    }
  };

  const getCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCurrentLatLng([lat, lng]);
        if (mapRef.current) {
          mapRef.current.flyTo([lat, lng], 13, { duration: 1 });
        }
        localStorage.setItem("lastPosition", JSON.stringify({ lat, lng }));
        fetchDailyWeather(lat, lng, setWeatherData);
      },
      (err) => {
        console.error("Geolocation error:", err);
        toast.error("ไม่สามารถดึงตำแหน่งปัจจุบันได้");
      }
    );
  };

  const totalStations = markers.length;
  const avgPM25 =
    markers.length > 0
      ? (
          markers.reduce(
            (sum, m) =>
              sum +
              (m.result?.pm25_max ? Number.parseFloat(m.result.pm25_max) : 0),
            0
          ) / markers.filter((m) => m.result?.pm25_max).length
        ).toFixed(1)
      : "0.0";
  const highestPM25 =
    markers.length > 0
      ? Math.max(
          ...markers.map((m) =>
            m.result?.pm25_max ? Number.parseFloat(m.result.pm25_max) : 0
          )
        ).toFixed(1)
      : "0.0";
  const unhealthyCount = markers.filter(
    (m) => m.result?.pm25_max && Number.parseFloat(m.result.pm25_max) > 37.5
  ).length;

  const markersToShow = showAll
    ? markers
    : selectedProvince
    ? markers.filter((m) => m.province === selectedProvince)
    : markers;

  const provinceCount = selectedProvince
    ? markers.filter((m) => m.province === selectedProvince).length
    : markers.length;

  const toggleCircles = async (id) => {
    const selectedMarker = markers.find((m) => m.id === id);
    if (!selectedMarker) return;

    if (selectedMarkerId === id) {
      setSelectedMarkerId(null);
    } else {
      setSelectedMarkerId(id);

      // Use stored data if available
      if (selectedMarker.result && selectedMarker.result.isCalculated) {
        console.log("Using stored data for marker:", id);
      } else {
        // Calculate new data if no stored data
        const newResult = await simulateDispersion(selectedMarker);
        if (newResult) {
          setMarkers((prev) =>
            prev.map((m) =>
              m.id === id
                ? { ...m, result: { ...newResult, isCalculated: false } }
                : m
            )
          );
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
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-white shadow-lg border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Air Quality</h1>
            <p className="text-xs text-slate-600">PM2.5 Monitoring Dashboard</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <select
                value={selectedProvince}
                onChange={handleProvinceChange}
                className="px-3 py-2 bg-white border-2 border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all hover:border-slate-300"
              >
                <option value="">ทุกจังหวัด</option>
                {TH_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              {selectedProvince && (
                <div className="px-3 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                  <p className="text-xs text-slate-700">
                    <span className="font-bold text-blue-700">
                      {provinceCount}
                    </span>{" "}
                    จุดใน {selectedProvince}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border-2 border-slate-200">
              <input
                type="checkbox"
                checked={showAll}
                onChange={toggleShowAll}
                className="w-4 h-4 rounded border-2 border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500/20"
              />
              <span className="text-xs font-medium text-slate-700">
                แสดงทั้งหมด
              </span>
            </div>

            <button
              onClick={getCurrentLocation}
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:shadow-lg hover:shadow-blue-500/30 hover:scale-[1.02] transition-all"
            >
              📍 ตำแหน่งปัจจุบัน
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-lg p-3 border border-blue-200/50 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2">
              <div className="text-xl">📊</div>
              <div>
                <div className="text-xl font-bold text-slate-900">
                  {totalStations}
                </div>
                <div className="text-xs text-slate-600">สถานีทั้งหมด</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-lg p-3 border border-orange-200/50 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2">
              <div className="text-xl">⚠️</div>
              <div>
                <div className="text-xl font-bold text-slate-900">
                  {unhealthyCount}
                </div>
                <div className="text-xs text-slate-600">เกินมาตรฐาน</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-lg p-3 border border-green-200/50 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2">
              <div className="text-xl">📈</div>
              <div>
                <div className="text-xl font-bold text-slate-900">
                  {avgPM25}
                </div>
                <div className="text-xs text-slate-600">ค่าเฉลี่ย PM2.5</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100/50 rounded-lg p-3 border border-red-200/50 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2">
              <div className="text-xl">🔴</div>
              <div>
                <div className="text-xl font-bold text-slate-900">
                  {highestPM25}
                </div>
                <div className="text-xs text-slate-600">สูงสุด PM2.5</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 relative p-4">
          <div className="h-full rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-200">
            <MapContainer
              center={currentLatLng}
              zoom={DEFAULT_ZOOM}
              style={{ height: "100%", width: "100%" }}
              ref={mapRef}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="© OpenStreetMap contributors"
              />
              <MapClickHandler setSelectedMarkerId={setSelectedMarkerId} />
              <MapController />
              {markersToShow.map((m) => (
                <div key={m.id}>
                  <Marker
                    position={[m.lat, m.lng]}
                    icon={markerIcon}
                    eventHandlers={{
                      click: () => {
                        console.log("Marker clicked:", m.id);
                        toggleCircles(m.id);
                      },
                    }}
                  />
                  {m.id === selectedMarkerId && m.area && m.result && (
                    <Rectangle
                      bounds={calculateRectangleBounds(
                        m.lat,
                        m.lng,
                        Number.parseFloat(m.area)
                      )}
                      pathOptions={{
                        color: m.result.level.color || "blue",
                        weight: 2,
                        fillOpacity: 0.2,
                      }}
                    />
                  )}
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
          <Legend />
        </div>

        {markers.length > 0 && (
          <div className="w-[380px] bg-white shadow-xl border-l border-slate-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                รายการพื้นที่ตรวจสอบ
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                {markersToShow.length} จุดเผา
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {markersToShow.map((m) => (
                <div
                  key={m.id}
                  className={`cursor-pointer rounded-xl border-2 transition-all duration-200 ${
                    m.id === selectedMarkerId
                      ? "bg-blue-50 border-blue-300 shadow-md shadow-blue-500/10"
                      : "bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300 hover:shadow-md"
                  }`}
                  onClick={() => toggleCircles(m.id)}
                >
                  <div className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-sm text-slate-900">
                            {m.name || "สถานที่ไม่ระบุ"}
                          </h3>
                          {m.result && !m.result.isCalculated && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">
                              คำนวณใหม่
                            </span>
                          )}
                          {m.result && m.result.isCalculated && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
                              จากฐานข้อมูล
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 space-y-1">
                          <div className="font-medium">
                            {m.province || "ไม่ระบุ"} • {m.area || "-"} ไร่
                          </div>
                          {m.result && (
                            <div className="flex items-center gap-2">
                              <span className="text-slate-500">PM2.5:</span>
                              <span
                                className="font-bold text-base"
                                style={{ color: m.result.level.color }}
                              >
                                {m.result.pm25_max} µg/m³
                              </span>
                              {m.result.maxCircle && (
                                <span className="text-xs text-slate-500">
                                  • รัศมี{" "}
                                  {(m.result.maxCircle.radius / 1000).toFixed(
                                    2
                                  )}{" "}
                                  กม.
                                </span>
                              )}
                            </div>
                          )}
                          <div className="text-xs text-slate-500">
                            {formatThaiTime(m.measure_time)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserMap;
