import { useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Activity,
  Search,
  Filter,
  X,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import Navbar from "../components/navbar"; // ✅ เรียก Navbar จาก components

function History({ onLogout }) {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterProvince, setFilterProvince] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    fetch("http://localhost:3001/api/pm25")
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching history:", err);
        setIsLoading(false);
      });
  }, []);

  const provinces = [
    ...new Set(data.map((item) => item.province).filter(Boolean)),
  ].sort();

  const filteredData = data.filter((item) => {
    const matchesSearch =
      !searchTerm ||
      item.location_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.province?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProvince = !filterProvince || item.province === filterProvince;
    return matchesSearch && matchesProvince;
  });

  const getPM25Badge = (pm25) => {
    if (pm25 > 0 && pm25 <= 15.0)
      return { color: "#03b0f5", bg: "#E0F4FF", border: "#03b0f5" };
    else if (pm25 > 15.1 && pm25 <= 25.0)
      return { color: "#66CC00", bg: "#F0FFE0", border: "#66CC00" };
    else if (pm25 > 25.1 && pm25 <= 37.5)
      return { color: "#FFCE00", bg: "#FFF9E0", border: "#FFCE00" };
    else if (pm25 > 37.6 && pm25 <= 75.0)
      return { color: "#FF6600", bg: "#FFF0E0", border: "#FF6600" };
    else return { color: "#FF0000", bg: "#FFE0E0", border: "#FF0000" };
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* ✅ ใช้ Navbar จาก components */}
      <Navbar onLogout={onLogout} />

      {/* Main Content */}
      <div className="pt-24 max-w-7xl mx-auto px-4 md:px-6 pb-8">
        {/* Search and Filter */}
        <div className="mb-8">
          <div className="bg-white shadow-xl rounded-2xl p-6 border border-gray-100">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="ค้นหาสถานที่หรือจังหวัด..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-700 placeholder-gray-400"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
              <div className="relative md:w-72">
                <Filter
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <select
                  value={filterProvince}
                  onChange={(e) => setFilterProvince(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none text-gray-700 font-medium"
                >
                  <option value="">ทุกจังหวัด</option>
                  {provinces.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              title: "จำนวนทั้งหมด",
              value: filteredData.length,
              unit: "รายการ",
            },
            {
              title: "พื้นที่รวม",
              value: filteredData
                .reduce(
                  (sum, item) => sum + (parseFloat(item.area_rai) || 0),
                  0
                )
                .toFixed(2),
              unit: "ไร่",
            },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-white border-2 border-gray-100 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02]"
            >
              <div className="text-center">
                <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-2">
                  {stat.title}
                </p>
                <p className="text-5xl font-bold text-gray-800">{stat.value}</p>
                <p className="text-gray-400 text-sm font-medium mt-2">
                  {stat.unit}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  {[
                    { label: "สถานที่", icon: <MapPin size={16} /> },
                    { label: "จังหวัด", icon: null },
                    { label: "วันที่", icon: <Calendar size={16} /> },
                    { label: "เวลา", icon: <Clock size={16} /> },
                    { label: "พื้นที่", icon: null },
                    { label: "PM2.5", icon: <Activity size={16} /> },
                  ].map((header) => (
                    <th
                      key={header.label}
                      className="px-6 py-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider"
                    >
                      <div className="flex items-center gap-2">
                        {header.icon && (
                          <span className="text-blue-500">{header.icon}</span>
                        )}
                        {header.label}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-6 py-16 text-center text-gray-500"
                    >
                      <div className="flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                        <p className="text-xl font-semibold text-gray-700">
                          กำลังโหลดข้อมูล...
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                          โปรดรอสักครู่
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-6 py-16 text-center text-gray-500"
                    >
                      <div className="flex flex-col items-center justify-center">
                        <div className="bg-gray-100 p-6 rounded-full mb-4">
                          <Activity size={64} className="text-gray-400" />
                        </div>
                        <p className="text-xl font-semibold text-gray-700">
                          ไม่พบข้อมูล
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                          ลองปรับการค้นหาหรือตัวกรองของคุณ
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-blue-50/50 transition-colors duration-150"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="bg-blue-100 p-2 rounded-lg">
                            <MapPin size={18} className="text-blue-600" />
                          </div>
                          <span
                            className="font-semibold text-gray-800 truncate max-w-xs"
                            title={item.location_name || "-"}
                          >
                            {item.location_name || "-"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-gray-700 font-medium">
                          {item.province || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-gray-700 font-medium">
                          {formatDate(item.measure_time?.split(" ")[0])}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <span className="font-mono font-semibold text-gray-800 bg-gray-100 px-3 py-1 rounded-lg">
                          {item.measure_time?.split(" ")[1] || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-gray-800 font-bold text-lg">
                          {item.area_rai || "-"}{" "}
                          <span className="text-gray-400 text-sm font-normal">
                            ไร่
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        {item.pm25_max ? (
                          <span
                            className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold border-2 shadow-sm"
                            style={{
                              color: getPM25Badge(item.pm25_max).color,
                              backgroundColor: getPM25Badge(item.pm25_max).bg,
                              borderColor: getPM25Badge(item.pm25_max).border,
                            }}
                          >
                            {item.pm25_max} µg/m³
                          </span>
                        ) : (
                          <span className="text-gray-400 font-medium">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default History;
