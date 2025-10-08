import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Calendar,
  Clock,
  MapPin,
  Activity,
  LogOut,
  Map,
  Search,
  Filter,
  X,
} from "lucide-react";

function History({ onLogout }) {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterProvince, setFilterProvince] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Added for loading state

  useEffect(() => {
    setIsLoading(true);
    axios
      .get("http://localhost:3001/api/pm25")
      .then((res) => {
        setData(res.data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching history:", err);
        setIsLoading(false);
      });
  }, []);

  const provinces = [
    ...new Set(data.map((item) => item.province).filter(Boolean)),
  ].sort(); // Sorted provinces for better UX

  const filteredData = data.filter((item) => {
    const matchesSearch =
      !searchTerm ||
      item.location_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.province?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProvince = !filterProvince || item.province === filterProvince;
    return matchesSearch && matchesProvince;
  });

  const getPM25Badge = (pm25) => {
    if (pm25 > 0 && pm25 <= 15.0) return { level: "ดีมาก", color: "#03b0f5" };
    else if (pm25 > 15.1 && pm25 <= 25.0)
      return { level: "ดี", color: "#66CC00" };
    else if (pm25 > 25.1 && pm25 <= 37.5)
      return { level: "ปานกลาง", color: "#FFCE00" };
    else if (pm25 > 37.6 && pm25 <= 75.0)
      return { level: "เริ่มมีผลต่อสุขภาพ", color: "#FF6600" };
    else return { level: "มีผลต่อสุขภาพ", color: "#FF0000" };
  };

  // Format date to Thai locale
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
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-blue-500 p-3 rounded-xl">
                <Activity className="text-white" size={32} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                  ประวัติการจุดเผา
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                  ดูข้อมูลการเผาและค่า PM2.5 แบบเรียลไทม์
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => (window.location.href = "/map")}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                aria-label="ไปที่หน้าแผนที่"
              >
                <span>แผนที่</span>
              </button>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                aria-label="ออกจากระบบ"
              >
                <LogOut size={18} />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="ค้นหาสถานที่หรือจังหวัด..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                aria-label="ค้นหาข้อมูล"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="ล้างการค้นหา"
                >
                  <X size={20} />
                </button>
              )}
            </div>
            <div className="relative md:w-64">
              <Filter
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <select
                value={filterProvince}
                onChange={(e) => setFilterProvince(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors appearance-none"
                aria-label="เลือกจังหวัด"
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
      <div className="max-w-7xl mx-auto mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            title: "จำนวนทั้งหมด",
            value: filteredData.length,
            unit: "รายการ",
            icon: <Activity size={40} className="text-blue-500" />,
          },
          {
            title: "พื้นที่รวม",
            value: filteredData
              .reduce((sum, item) => sum + (parseFloat(item.area_rai) || 0), 0)
              .toFixed(2),
            unit: "ไร่",
            icon: <MapPin size={40} className="text-blue-500" />,
          },
          // {
          //   title: "PM2.5 เฉลี่ย",
          //   value: (
          //     filteredData.reduce(
          //       (sum, item) => sum + (parseFloat(item.pm25_max) || 0),
          //       0
          //     ) / (filteredData.filter((item) => item.pm25_max).length || 1)
          //   ).toFixed(1),
          //   unit: "µg/m³",
          //   icon: <Activity size={40} className="text-blue-500" />,
          // },
        ].map((stat, index) => (
          <div
            key={index}
            className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {stat.value}
                </p>
                <p className="text-gray-400 text-xs mt-1">{stat.unit}</p>
              </div>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-100 sticky top-0 z-10">
                <tr>
                  {[
                    "ID",
                    "สถานที่",
                    "จังหวัด",
                    "วันที่",
                    "เวลา",
                    "พื้นที่",
                    "PM2.5",
                  ].map((header) => (
                    <th
                      key={header}
                      className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500 mx-auto"></div>
                      <p className="text-lg mt-3">กำลังโหลดข้อมูล...</p>
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      <Activity
                        size={48}
                        className="mx-auto mb-3 text-gray-400"
                      />
                      <p className="text-lg">ไม่พบข้อมูล</p>
                      <p className="text-sm mt-2">
                        ลองปรับการค้นหาหรือตัวกรองของคุณ
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item, index) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-gray-50 transition-colors ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 text-blue-600 text-sm font-bold border border-blue-200">
                          {item.id}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <MapPin size={18} className="text-gray-400" />
                          <span
                            className="font-semibold text-gray-800 truncate max-w-xs"
                            title={item.location_name || "-"}
                          >
                            {item.location_name || "-"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-800 font-medium">
                        {item.province || "-"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-gray-800">
                          <Calendar size={18} className="text-gray-400" />
                          <span className="font-medium">
                            {formatDate(item.measure_time?.split(" ")[0])}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-gray-800">
                          <Clock size={18} className="text-gray-400" />
                          <span className="font-medium">
                            {item.measure_time?.split(" ")[1] || "-"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-800 font-semibold">
                          {item.area_rai || "-"}{" "}
                          <span className="text-gray-400 text-sm font-normal">
                            ไร่
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {item.pm25_max ? (
                          <span
                            className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-bold border-2 ${getPM25Badge(
                              item.pm25_max
                            )}`}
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
