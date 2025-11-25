// ==========================================
// ACTION: ลบ (Delete)
// ==========================================

// 1. ลบรายการที่รอ Save (สีเหลือง)
function removePending(tempId) {
    pendingList = pendingList.filter(x => x.tempId !== tempId);
    renderTable();
}

// 2. ลบรายการใน Sheet (สีเขียว)
async function deleteFromSheet(orderId) {
    if(!orderId) {
        alert("ไม่พบรหัสออเดอร์ (Order ID) ไม่สามารถลบได้");
        return;
    }

    if(!confirm(`ยืนยันลบออเดอร์นี้ออกจาก Google Sheet?\n(ลบแล้วกู้คืนไม่ได้นะครับ)`)) return;
    
    const modal = new bootstrap.Modal(document.getElementById('loadingModal'));
    modal.show();

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'delete', orderId: orderId })
        });
        
        setTimeout(() => {
            modal.hide();
            loadTodayHistory(); // โหลดใหม่ทันที รายการจะหายไป
        }, 1500);

    } catch (e) {
        modal.hide();
        alert("Error: " + e);
    }
}