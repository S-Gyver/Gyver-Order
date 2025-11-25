// ใน js/action-load.js
// ...
async function loadTodayHistory() {
    const reloadBtn = document.querySelector('button[onclick="loadTodayHistory()"] i');
    if(reloadBtn) reloadBtn.className = "bi bi-arrow-clockwise fa-spin"; 

    try {
        const response = await fetch(GOOGLE_SCRIPT_URL);
        const rawText = await response.text();
        const historyData = JSON.parse(rawText);
        
        savedList = []; 

        // 1. วนลูปข้อมูลทั้งหมด (ไม่กรองวันที่ตามที่ตกลงกัน)
        historyData.forEach(item => {
            // แปลงเวลาให้สวยงาม
            let displayTime = item.time;
            if (typeof displayTime === 'string') {
                 displayTime = displayTime.replace(/'/g, '').trim();
                
                if (displayTime.includes('T')) {
                    const d = new Date(displayTime);
                    displayTime = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
                }
            } else {
                displayTime = "-";
            }

            savedList.push({
                tempId: null,
                id: item.id,
                name: item.name,
                variant: "", 
                qty: item.qty,
                image: item.image,
                time: displayTime,
                orderId: item.orderId,
                status: 'saved' 
            });
        });

        renderTable(); 

    } catch (error) {
        console.error("❌ ERROR: Connection Failed or JSON Parse Error:", error);
    } finally {
        if(reloadBtn) reloadBtn.className = "bi bi-arrow-clockwise";
    }
}
// ... (ส่วนอื่นๆ ของไฟล์นี้)