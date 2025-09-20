import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

export default function EmployeeForm({ employees, setEmployees }) {
  const nav = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    id: "",
    name: "",
    surname: "",
    phone: "",
    dept: "",
    pos: "",
    code: "",
    role: "",
  });

  useEffect(() => {
    if (isEdit) {
      const e = employees.find((x) => x.id === id);
      if (e) setForm(e);
    }
  }, [isEdit, id, employees]);

  // Toast สั้น ๆ
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 1400,
    timerProgressBar: true,
  });

  const submit = async (e) => {
    e.preventDefault();

    // ตรวจฟอร์มขั้นต่ำ
    if (!form.id.trim() || !form.name.trim()) {
      await Swal.fire({ icon: "error", title: "กรอก รหัส/ชื่อ ให้ครบ" });
      return;
    }
    if (!isEdit && employees.some((x) => x.id === form.id)) {
      await Swal.fire({ icon: "error", title: `รหัส ${form.id} ถูกใช้แล้ว` });
      return;
    }

    // ยืนยันเพิ่ม/บันทึก
    const { isConfirmed } = await Swal.fire({
      title: isEdit ? "บันทึกการแก้ไข?" : "เพิ่มพนักงานใหม่?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: isEdit ? "บันทึก" : "เพิ่ม",
      cancelButtonText: "ยกเลิก",
    });
    if (!isConfirmed) return;

    // ทำงานจริง
    if (isEdit) {
      setEmployees(employees.map((x) => (x.id === id ? form : x)));
    } else {
      setEmployees([...employees, form]);
    }

    await Toast.fire({
      icon: "success",
      title: isEdit ? "บันทึกแล้ว" : "เพิ่มแล้ว",
    });
    nav("/");
  };

  const onCancel = async () => {
    const { isConfirmed } = await Swal.fire({
      title: "ยกเลิกการทำรายการ?",
      text: "ข้อมูลที่แก้ไข/กรอกไว้จะไม่ถูกบันทึก",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "ยกเลิกและกลับ",
      cancelButtonText: "อยู่หน้านี้ต่อ",
      confirmButtonColor: "#ef4444",
    });
    if (isConfirmed) nav("/");
  };

  return (
    <section className="card">
      <h3>{isEdit ? "แก้ไขพนักงาน" : "เพิ่มพนักงาน"}</h3>
      <form onSubmit={submit} className="formgrid">
        {[
          ["id", "รหัส", !!isEdit],
          ["name", "ชื่อ", false],
          ["surname", "นามสกุล", false],
          ["phone", "เบอร์โทร", false],
          ["dept", "แผนก", false],
          ["pos", "ตำแหน่ง", false],
          ["code", "รหัสผ่าน", false],
          ["role", "สิทธิการเข้าถึง", false],
        ].map(([k, label, disable]) => (
          <label key={k} className="field">
            <span>{label}</span>
            <input
              value={form[k] || ""}
              onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
              placeholder={`ใส่${label}`}
              disabled={disable}
            />
          </label>
        ))}
        <div className="formactions">
          {/* กดแล้วจะวิ่งเข้า onSubmit ข้างบน ซึ่งมี SweetAlert แล้ว */}
          <button className="btn green" type="submit">
            {isEdit ? "บันทึก" : "เพิ่ม"}
          </button>
          <button className="btn" type="button" onClick={onCancel}>
            ยกเลิก
          </button>
        </div>
      </form>
    </section>
  );
}
