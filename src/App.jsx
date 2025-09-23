import { Routes, Route } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import EmployeeList from "./EmployeeList";
import EmployeeForm from "./EmployeeForm";
import "./App.css";
import "./EmployeeList.css";
import "./EmployeeForm.css";

import Swal from "sweetalert2";
// import "sweetalert2/dist/sweetalert2.min.css";

/* สร้างข้อมูลจำลอง */
const makeEmployees = (count = 120) => {
  const first = [
    "สมปอง",
    "สมชาย",
    "สมใจ",
    "กมล",
    "สุชาดา",
    "วริน",
    "วิไล",
    "มนัส",
    "ศิริชัย",
    "ภัทร",
  ];
  const last = [
    "สมหมาย",
    "ใจดี",
    "ทวีทรัพย์",
    "ทองดี",
    "จันทร์เพ็ญ",
    "ศรีสุข",
    "บุญช่วย",
    "พัฒนศักดิ์",
    "นวลจิต",
    "ปัญญา",
  ];
  const depts = [
    "หน้าฟรอน",
    "ฝ่ายไอที",
    "บัญชี",
    "คลังสินค้า",
    "ทรัพยากรบุคคล",
    "วิศวกรรม",
  ];
  const positions = [
    "พนักงานคอมพิวเตอร์",
    "เจ้าหน้าที่",
    "หัวหน้าแผนก",
    "เจ้าหน้าที่ธุรการ",
    "ช่างเทคนิค",
  ];
  const roles = ["Admin", "Driver", "Staff", "Manager"];

  return Array.from({ length: count }, (_, idx) => {
    const i = idx + 1;
    const id = "E" + String(i).padStart(3, "0");
    const phone = `0${(12 + (idx % 88)).toString().padStart(2, "0")}-${(
      300 + idx
    )
      .toString()
      .padStart(3, "0")}-${(1000 + (idx % 9000)).toString().padStart(4, "0")}`;
    return {
      id,
      name: first[idx % first.length],
      surname: last[(idx * 3) % last.length],
      phone,
      dept: depts[idx % depts.length],
      pos: positions[idx % positions.length],
      code: "ABC" + (100 + i),
      role: roles[idx % roles.length],
    };
  });
};

export default function App() {
  const [employees, setEmployees] = useState(() => makeEmployees(120));

  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);
  const popupRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (!open) return;
      const inBtn = btnRef.current?.contains(e.target);
      const inPopup = popupRef.current?.contains(e.target);
      if (!inBtn && !inPopup) setOpen(false);
    }
    function onEsc(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const onLogout = async () => {
    const { isConfirmed } = await Swal.fire({
      title: "ออกจากระบบ?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "ออก",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#ef4444",
    });
    if (!isConfirmed) return;
    await Swal.fire({
      icon: "success",
      title: "ออกจากระบบแล้ว (TesT)",
      timer: 1200,
      showConfirmButton: false,
    });
    setOpen(false);
  };

  return (
    <div>
      {/* Header */}
      <header className="bar">
        <div className="bar-left">Employee ควยหีหมา</div>
        <button
          ref={btnRef}
          className="admin-btn"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          Super Admin▾
        </button>
      </header>

      {/* Overlay + Popup */}
      {open && <div className="overlay" />}
      {open && (
        <div ref={popupRef} className="admin-popup" role="menu">
          <div className="popup-title">Super Admin</div>
          <ul className="popup-list">
            <li tabIndex={0}>จัดรอบเส้นทางการเดินรถ</li>
            <li tabIndex={0}>จัดการรอบการเดินรถ</li>
            <li tabIndex={0}>จัดการงานคนขับ</li>
            <li tabIndex={0}>จัดการข้อมูลพนักงาน</li>
            <li tabIndex={0}>จัดการสิทธิการเข้าถึง</li>
            <li tabIndex={0}>รายงาน</li>
          </ul>
          <div className="popup-divider" />
          <button className="logout-btn" onClick={onLogout}>
            ออกจากระบบ
          </button>
        </div>
      )}

      <main className="container">
        <Routes>
          <Route
            path="/"
            element={
              <EmployeeList employees={employees} setEmployees={setEmployees} />
            }
          />
          <Route
            path="/add"
            element={
              <EmployeeForm employees={employees} setEmployees={setEmployees} />
            }
          />
          <Route
            path="/edit/:id"
            element={
              <EmployeeForm employees={employees} setEmployees={setEmployees} />
            }
          />
        </Routes>
      </main>
    </div>
  );
}
