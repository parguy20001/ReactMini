import { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import styles from "./WorkRoute.module.css";

// helper รวมชื่อคลาส
const cx = (...cs) => cs.filter(Boolean).join(" ");

// ไอคอนหมุดแผนที่
const Pin = ({ active, done }) => (
  <svg
    viewBox="0 0 56 56"
    className={cx(styles.pin, active && styles.active, done && styles.done)}
  >
    <circle className={styles["pin-bg"]} cx="28" cy="28" r="28" />
    <path
      className={styles["pin-body"]}
      d="M28 14c-5.5 0-10 4.5-10 10 0 7.5 10 18 10 18s10-10.5 10-18c0-5.5-4.5-10-10-10zm0 14a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"
    />
  </svg>
);

// ฟอร์แมตเวลา
const fmtTime = (d) => {
  if (!d) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}.${mm} น.`;
};

export default function Work() {
  // เมนู Driver
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (!menuOpen) return;
      const inBtn = menuBtnRef.current?.contains(e.target);
      const inMenu = menuRef.current?.contains(e.target);
      if (!inBtn && !inMenu) setMenuOpen(false);
    };
    const onEsc = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [menuOpen]);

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
      title: "ออกจากระบบแล้ว",
      timer: 1200,
      showConfirmButton: false,
    });
    setMenuOpen(false);
  };

  // เส้นทาง/ไทม์ไลน์
  const initial = Array.from({ length: 6 }, (_, i) => ({
    name: `จุดที่ ${i + 1}`,
    time: null,
    done: false,
  }));

  const [stops, setStops] = useState(initial);
  const [startedAt, setStartedAt] = useState(null);
  const [current, setCurrent] = useState(-1);

  const nextIndex = current + 1;
  const canFinish = startedAt && current === stops.length - 1;

  const handleStart = async () => {
    if (startedAt) return;
    const now = new Date();

    await Swal.fire({
      icon: "success",
      title: "ระบบได้บันทึกเวลาเริ่มงานแล้ว",
      confirmButtonText: "ยืนยัน",
    });

    setStartedAt(now);
    setStops((prev) =>
      prev.map((s, i) => (i === 0 ? { ...s, time: now, done: true } : s))
    );
    setCurrent(0);
  };

  const handleCheck = async (idx) => {
    if (idx !== nextIndex) return;
    const now = new Date();

    await Swal.fire({
      icon: "success",
      title: `ระบบได้บันทึกการเช็คอินที่ ${idx + 1} เรียบร้อยแล้ว`,
      confirmButtonText: "ยืนยัน",
    });

    setStops((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, time: now, done: true } : s))
    );
    setCurrent(idx);
  };

  const handleFinish = async () => {
    if (!canFinish) return;
    const { isConfirmed } = await Swal.fire({
      title: "ยืนยันการจบงานหรือไม่",
      text: "หมายเหตุ คุณต้องการยืนยันการจบงานใช่หรือไม่?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#22c55e",
      cancelButtonColor: "#ef4444",
    });
    if (!isConfirmed) return;

    await Swal.fire({
      icon: "success",
      title: "จบงานแล้ว",
      timer: 1200,
      showConfirmButton: false,
    });
  };

  return (
    <div className={styles["work-shell"]}>
      {/* Top bar + Driver Menu */}
      <header className={styles.topbar}>
        <div className={styles.brand}>Work</div>
        <button
          ref={menuBtnRef}
          className={styles["driver-btn"]}
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          Driver Menu ▾
        </button>
      </header>

      {menuOpen && <div className={styles.overlay} />}
      {menuOpen && (
        <div ref={menuRef} className={styles["menu-popup"]} role="menu">
          <div className={styles["menu-title"]}>Driver Menu</div>
          <ul className={styles["menu-list"]}>
            <li tabIndex={0}>โปรไฟล์</li>
            <li tabIndex={0}>ตารางงาน</li>
            <li tabIndex={0}>QR Code</li>
          </ul>
          <div className={styles["menu-divider"]} />
          <button className={styles["menu-logout"]} onClick={onLogout}>
            ออกจากระบบ
          </button>
        </div>
      )}

      <main className={styles.content}>
        <div className={styles["page-head"]}>
          {/* ปุ่มย้อนกลับอยู่ตรงนี้ */}
          <button className={styles["back-btn"]}>‹</button>
          <h2 className={styles.title}>เส้นทาง</h2>
          <div className={styles.grow} />
          {startedAt && (
            <div className={styles["start-time"]}>
              เริ่มงาน เวลา <b>{fmtTime(startedAt)}</b>
            </div>
          )}
          <button
            className={cx(
              styles["pill-btn"],
              styles.green,
              startedAt && styles.disabled
            )}
            disabled={!!startedAt}
            onClick={handleStart}
          >
            เริ่มงาน
          </button>
          <button
            className={cx(
              styles["pill-btn"],
              styles.red,
              !canFinish && styles.disabled
            )}
            disabled={!canFinish}
            onClick={handleFinish}
          >
            จบงาน
          </button>
        </div>

        <div
          className={styles["stops-row"]}
          style={{ ["--n"]: Math.min(stops.length, 6) }}
        >
          {stops.map((s, i) => {
            const active = i === nextIndex && startedAt && !s.done;
            const showCheck = startedAt && !s.done && i === nextIndex;
            return (
              <div key={i} className={styles["stop-col"]}>
                {showCheck ? (
                  <button
                    className={styles["mini-check"]}
                    onClick={() => handleCheck(i)}
                  >
                    Check
                  </button>
                ) : (
                  <div className={styles["mini-space"]} />
                )}
                <Pin active={active} done={s.done} />
                <div className={styles["stop-label"]}>{s.name}</div>
              </div>
            );
          })}
        </div>

        <div className={styles["info-grid"]}>
          <section className={styles.card}>
            <div className={styles["info-title"]}>ข้อมูลคนขับ</div>
            <ul className={styles["info-list"]}>
              <li>ชื่อคนขับรถ : Mr. Mixture Katisod</li>
              <li>เลขทะเบียนรถ : ฮข 9999</li>
              <li>ประเภท : ประเภทที่ 1</li>
              <li>จำนวนที่นั่ง : 12</li>
              <li>วันที่ : 01/01/2568</li>
              <li>รอบที่ : 1</li>
            </ul>
          </section>

          <section className={styles.card}>
            <div className={styles["info-title"]}>สถานะการเดินทาง</div>
            <ul className={styles.timeline}>
              {stops.map((s, i) => (
                <li key={i}>
                  <div
                    className={cx(
                      styles["t-time"],
                      !s.time && "pend" && styles["t-time"], // คงสไตล์เดิม
                      i === current && styles.hl
                    )}
                  >
                    {s.time ? fmtTime(s.time) : "ยังไม่ถึงจุด"}
                  </div>
                  <div className={styles["dot-col"]}>
                    <span
                      className={cx(styles.dot, i <= current && styles.green)}
                    />
                    <span className={styles.vert} />
                  </div>
                  <div className={styles.desc}>
                    {i === 0
                      ? "เริ่มต้นออกเดินทางจากจุดต้นทาง ณ จุดที่ 1"
                      : i === stops.length - 1
                      ? "ถึงจุดที่สุดท้าย สิ้นสุดภารกิจ"
                      : `ถึงจุดที่ ${i + 1} และเริ่มเดินทางจากจุดที่ ${
                          i + 1
                        } ไปยัง จุดที่ ${i + 2}`}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
