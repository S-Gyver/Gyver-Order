// ==========================================
// ACTION: ปิดยอดวัน (Close Day)
// ==========================================

async function closeDay() {
    // 1. เช็คว่ามีรายการให้ย้ายไหม (ดูจากตาราง savedList ที่โหลดมา)
    if (savedList.length === 0) {
        alert("ไม่มีรายการที่บันทึกแล้วในวันนี้");
        return;
    }

    if (!confirm(`⚠️ ยืนยัน "ปิดยอดวัน" ?\n\nระบบจะย้ายข้อมูลทั้งหมดที่อยู่ใน "วันนี้" ไปเก็บใน "ชีต3" และล้างรายการในวันนี้ทิ้ง`)) {
        return;
    }

    const modal = new bootstrap.Modal(document.getElementById('loadingModal'));
    modal.show();

    try {
        // ส่งคำสั่ง 'close_day' ไปที่ Google Apps Script
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'close_day' })
        });

        // 3. รอสักพักให้ Script ทำงานเสร็จ
        setTimeout(() => {
            modal.hide();
            alert("✅ ปิดยอดวันเรียบร้อย! ข้อมูลถูกย้ายไป Sheet 3 แล้ว");
            
            // 4. รีโหลดหน้าจอ (ตารางควรจะว่างเปล่า)
            loadTodayHistory(); 
        }, 2000); // ให้เวลา Script ย้ายของหน่อย

    } catch (e) {
        modal.hide();
        alert("❌ Error: ไม่สามารถส่งคำสั่งปิดยอดได้ (กรุณาเช็คการ Deploy Script)");
    }
}