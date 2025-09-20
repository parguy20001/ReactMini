import { Link } from "react-router-dom";
import { useMemo, useState, useEffect } from "react";
import Swal from "sweetalert2";
// import "sweetalert2/dist/sweetalert2.min.css"; // ถ้าอยากใช้ธีมของมัน

export default function EmployeeList({ employees, setEmployees }) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8; // ปรับจำนวนแถวต่อหน้าได้

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return employees;
    return employees.filter((e) =>
      [e.id, e.name, e.surname, e.phone, e.dept, e.pos, e.code, e.role]
        .join(" ")
        .toLowerCase()
        .includes(t)
    );
  }, [q, employees]);

  useEffect(() => {
    setPage(1);
  }, [q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const currentRows = filtered.slice(start, start + PAGE_SIZE);

  let pageNums = [];
  if (totalPages <= 5) {
    pageNums = Array.from({ length: totalPages }, (_, i) => i + 1);
  } else {
    let s = Math.max(1, page - 1);
    let e = Math.min(totalPages, s + 2);
    if (e - s < 2) s = Math.max(1, e - 2);
    for (let i = s; i <= e; i++) pageNums.push(i);
  }

  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 1400,
    timerProgressBar: true,
  });

  const remove = async (id) => {
    const { isConfirmed } = await Swal.fire({
      title: `ลบพนักงาน ${id}?`,
      text: "ลบแล้วกู้คืนไม่ได้",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "ลบ",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#e11d48",
    });
    if (!isConfirmed) return;

    const next = employees.filter((e) => e.id !== id);
    setEmployees(next);
    await Toast.fire({ icon: "success", title: "ลบข้อมูลแล้ว" });

    const newTotal = Math.max(1, Math.ceil((filtered.length - 1) / PAGE_SIZE));
    if (page > newTotal) setPage(newTotal);
  };

  return (
    <section>
      {/* ค้นหา + ปุ่มเพิ่ม */}
      <div className="topline">
        <input
          className="searchbox"
          placeholder="ค้นหาพนักงาน………"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Link
          to="/add"
          className="addbtn"
          onClick={() => Toast.fire({ icon: "info", title: "ไปหน้าเพิ่ม…" })} // จะแสดงข้อความขวาบนตอนเรากดไปหน้านั้น แก้ตรงนี้
        >
          เพิ่มข้อมูลผู้ใช้
        </Link>
      </div>

      <h3 className="title">จัดการข้อมูล</h3>

      {/* ตาราง */}
      <div className="tablewrap">
        <table className="gridtable">
          <thead>
            <tr>
              <th>รหัส</th>
              <th>ชื่อ</th>
              <th>นามสกุล</th>
              <th>เบอร์โทร</th>
              <th>แผนก</th>
              <th>ตำแหน่ง</th>
              <th>รหัสผ่าน</th>
              <th>สิทธิการเข้าถึง</th>
              <th>จัดการข้อมูล</th>
            </tr>
          </thead>
          <tbody>
            {currentRows.map((e) => (
              <tr key={e.id}>
                <td>{e.id}</td>
                <td>{e.name}</td>
                <td>{e.surname}</td>
                <td>{e.phone}</td>
                <td>{e.dept}</td>
                <td>{e.pos}</td>
                <td>{e.code}</td>
                <td>{e.role}</td>
                <td className="actions">
                  <Link
                    className="btn blue"
                    to={`/edit/${e.id}`}
                    onClick={
                      () => Toast.fire({ icon: "info", title: "ไปหน้าแก้ไข…" }) // จะแสดงข้อความขวาบนตอนเรากดไปหน้านั้น แก้ตรงนี้
                    }
                  >
                    แก้ไขข้อมูล
                  </Link>
                  <button className="btn red" onClick={() => remove(e.id)}>
                    ลบข้อมูล
                  </button>
                </td>
              </tr>
            ))}
            {currentRows.length === 0 && (
              <tr>
                <td colSpan="9" className="empty">
                  ไม่พบข้อมูล
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* เพจจิ้ง */}
      <div className="pager">
        <button
          className="link"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          ◀ Previous
        </button>

        {pageNums.map((n) => (
          <button
            key={n}
            className={`page ${n === page ? "active" : ""}`}
            onClick={() => setPage(n)}
          >
            {n}
          </button>
        ))}

        <button
          className="link"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
        >
          Next ▶
        </button>
      </div>
    </section>
  );
}
