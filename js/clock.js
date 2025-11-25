// =============================================
// ไฟล์: js/clock.js (สำหรับอัปเดตนาฬิกา/วันที่)
// =============================================

function updateDateTime() {
    const now = new Date();
    const dateOptions = { year: 'numeric', month: '2-digit', day: '2-digit', calendar: 'buddhist' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: false };
    
    const dateEl = document.getElementById('currentDate');
    const timeEl = document.getElementById('currentTime');
    
    if(dateEl) dateEl.innerText = now.toLocaleDateString('th-TH', dateOptions);
    
    // 🔥 แก้ไข: ลบ .replace(':', '.') ออก เพื่อให้โชว์ 20:51 แทน 20.51
    if(timeEl) timeEl.innerText = now.toLocaleTimeString('th-TH', timeOptions); 
}

setInterval(updateDateTime, 1000);
updateDateTime();