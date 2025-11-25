// ==========================================
// ACTION: บันทึก (Save All)
// ==========================================

async function saveAllToSheet() {
    const itemsToSave = pendingList.filter(item => item.status === 'pending');

    if (itemsToSave.length === 0) {
        alert("ไม่มีรายการใหม่ให้บันทึก");
        return;
    }

    if(!confirm(`ยืนยันบันทึก ${itemsToSave.length} รายการ?`)) return;

    const modal = new bootstrap.Modal(document.getElementById('loadingModal'));
    modal.show();

    let successTempIds = [];

    for (let i = 0; i < itemsToSave.length; i++) {
        let item = itemsToSave[i];
        
        // สร้าง orderId ที่ไม่ซ้ำกัน
        item.orderId = 'OD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        item.savedTime = getThaiTime(); // อัปเดตเวลาตอนบันทึก

        try {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item)
            });

            // อัปเดตสถานะ Local และย้ายไปกอง Saved
            item.status = 'saved'; 
            savedList.unshift(item); // ยัดใส่ Saved List
            successTempIds.push(item.tempId); // สำหรับเอาออกจาก Pending

            await new Promise(r => setTimeout(r, 500));

        } catch (e) { 
            console.error(e); 
        }
    }

    // ลบรายการที่เสร็จแล้วออกจาก pendingList
    pendingList = pendingList.filter(item => !successTempIds.includes(item.tempId));

    modal.hide();
    renderTable(); 
    loadTodayHistory(); // โหลดประวัติซ้ำอีกทีเพื่อความมั่นใจในการซิงค์
}