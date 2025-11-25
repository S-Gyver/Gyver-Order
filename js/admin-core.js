// ==========================================
// CORE: ตัวแปรกลาง และ การแสดงผลตาราง
// ==========================================

// ประกาศตัวแปร Global
var productsMap = {}; 
var selectedProduct = null; 
var pendingList = []; 
var savedList = []; 

// --- 1. ฟังก์ชันรวมสำหรับเริ่มระบบ ---
function initApp() {
    console.log("🚀 App Initializing...");
    
    // 1. โหลดสินค้า (CSV)
    fetch(SHEET_CSV_URL)
        .then(res => res.text())
        .then(csv => {
            productsMap = parseAndGroupCSV(csv); 
            console.log("✅ Products Loaded:", Object.keys(productsMap).length + " items");
        })
        .catch(err => console.error("❌ Error loading CSV:", err));

    // 2. โหลดประวัติวันนี้ (เรียกฟังก์ชันทันที)
    // ฟังก์ชันนี้จะถูกเรียกใช้แน่นอน เพราะไฟล์ action-load.js ถูกโหลดก่อน
    loadTodayHistory(); 
}

// 3. ผูกฟังก์ชันเข้ากับ Event (วิธีนี้ปลอดภัยกว่า window.onload = ...)
window.addEventListener('load', initApp);


// ==========================================
// CORE: ตัวแปรกลาง และ การแสดงผลตาราง
// ==========================================
// Note: productsMap, pendingList, savedList are defined above this block.

// ... (window.onload และประกาศตัวแปรด้านบนคงเดิม) ...

// --- ฟังก์ชันวาดตาราง (รวม 2 ลิสต์) ---
function renderTable() {
    const tbody = document.getElementById('orderTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';

    const currentPending = pendingList || [];
    const currentSaved = savedList || [];
    const allItems = [...currentPending.slice().reverse(), ...currentSaved];

    if (allItems.length === 0) {
        document.getElementById('emptyState').style.display = 'block';
        return;
    }
    document.getElementById('emptyState').style.display = 'none';

    allItems.forEach(item => {
        // --- ประกาศตัวแปรทั้งหมดภายใน Loop (แก้ไขจุดที่เกิด Error) ---
        let badge = '', btnAction = '', rowClass = '';
        let qtyDisplay = '';
        let modelDisplay = ''; // ประกาศ modelDisplay ตรงนี้

        // 1. Logic สำหรับ Model Display
        if (item.status === 'pending') {
            modelDisplay = item.variant || 'สินค้ามาตรฐาน'; 
        } else {
            const nameMatch = item.name.match(/\[(.*?)\]/); 
            modelDisplay = nameMatch ? nameMatch[1].trim() : 'สินค้ามาตรฐาน'; 
        }

        // 2. สร้างปุ่มและสถานะ
        if (item.status === 'pending') {
            rowClass = 'table-warning';
            badge = `<span class="badge bg-warning text-dark"><i class="bi bi-hourglass-split"></i> รอ</span>`;
            btnAction = `<button class="btn btn-sm btn-outline-danger" onclick="removePending(${item.tempId})"><i class="bi bi-x-lg"></i></button>`;
            qtyDisplay = `<input type="number" class="form-control form-control-sm text-center fw-bold shadow-sm" style="width: 70px; margin: 0 auto;" value="${item.qty}" min="1" onchange="updatePendingQty(${item.tempId}, this.value)">`;
        } else {
            rowClass = 'table-success';
            badge = `<span class="badge bg-success"><i class="bi bi-check-circle"></i> บันทึกแล้ว</span>`;
            btnAction = `<button class="btn btn-sm btn-danger" onclick="deleteFromSheet('${item.orderId}')" title="ลบออกจาก Sheet"><i class="bi bi-trash"></i></button>`;
            qtyDisplay = `<span class="fs-5 fw-bold text-secondary">${item.qty}</span>`;
        }

        // --- 3. สร้าง Row HTML ---
        const tr = document.createElement('tr');
        tr.className = rowClass;
        tr.innerHTML = `
            <td class="small text-muted align-middle">${item.time}</td>
            <td><img src="${item.image}" class="table-img" onerror="this.src='https://placehold.co/50'"></td>
            <td class="fw-bold text-primary small align-middle">${item.id}</td>
            
            <td class="align-middle fw-bold text-dark">
                ${modelDisplay}
            </td>
            
            <td class="text-center align-middle">${qtyDisplay}</td>
            <td class="text-center align-middle">${badge}</td>
            <td class="text-center align-middle">${btnAction}</td>
        `;
        tbody.appendChild(tr);
    });
}
// ... (ฟังก์ชัน updatePendingQty และส่วนอื่นๆ ต่อท้าย) ...