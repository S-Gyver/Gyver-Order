// =============================================
// ไฟล์: js/index.js (หน้าจอช่าง/Job Board Logic)
// =============================================

var ordersData = []; 
var productCatalogMap = {}; 

// ตั้งเวลาดึงข้อมูลใหม่ทุกๆ 30 วินาที
setInterval(fetchOrders, 30000); 

window.onload = function() {
    fetchCatalog().then(() => {
        fetchOrders();
    }).catch(err => console.error('Error on init:', err));
};

// --- 1. โหลด Catalog สินค้าหลัก (จาก CSV Sheet) ---
async function fetchCatalog() {
    try {
        const response = await fetch(SHEET_CSV_URL); 
        const csvText = await response.text();
        const groupedCatalog = parseAndGroupCSV(csvText); 
        
        Object.values(groupedCatalog).forEach(p => {
            productCatalogMap[p.id] = {
                category: (p.category || "").toLowerCase()
            };
        });
        
    } catch (error) {
        console.error('❌ Error fetching catalog:', error);
    }
}


// =============================================
// 2. ระบบดึงข้อมูล (Fetch Orders) และ Render Flat
// =============================================
async function fetchOrders() {
    try {
        const response = await fetch(GOOGLE_SCRIPT_URL); 
        const rawText = await response.text();
        const rawOrders = JSON.parse(rawText);
        
        // 1. กรองเฉพาะออเดอร์ของวันนี้ (Logic เดิม)
        const now = new Date();
        const currentDay = String(now.getDate()).padStart(2, '0');
        const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
        const todayShort = `${currentDay}/${currentMonth}`; 

        const todayOrders = rawOrders.filter(item => {
            const itemDate = item.date ? String(item.date).trim() : "";
            return itemDate.startsWith(todayShort) || itemDate.includes(todayShort);
        });

        // 🔥 FIX: ใช้ข้อมูล Flat Array โดยตรง (ไม่ต้องจัดกลุ่ม)
        ordersData = todayOrders; 

        // 2. เริ่มแสดงผล (แสดง 'ทั้งหมด' เป็นค่าเริ่มต้น)
        filterAndRenderJobs('all');

    } catch (error) {
        console.error('❌ Error fetching orders:', error);
        
        const container = document.getElementById('jobsContainer') || document.querySelector('.container');
        if (container) container.innerHTML = `<div class="text-center py-5 text-danger"><i class="bi bi-x-circle-fill fs-3"></i><p>ไม่สามารถโหลดรายการงานได้</p></div>`;
    }
}


/**
 * ฟังก์ชันจัดกลุ่มรายการย่อย (ถูกเก็บไว้ แต่ไม่ถูกเรียกใช้ใน Logic นี้แล้ว)
 */
function groupOrdersByParent(flatOrders) {
    // Note: ฟังก์ชันนี้ถูกเก็บไว้ แต่ไม่ถูกเรียกใช้ใน Logic นี้แล้ว
    // ... (logic remains) ...
    const grouped = {};
    flatOrders.forEach(order => {
        const nameMatch = order.name.match(/\[(.*?)\]/);
        const variantName = nameMatch ? nameMatch[1].trim() : "สินค้ามาตรฐาน";
        const mainName = order.name.split('[')[0].trim();
        if (!grouped[order.id]) {
            grouped[order.id] = {id: order.id, mainName: mainName, image: order.image, orderTime: order.time, items: []};
        }
        grouped[order.id].items.push({variant: variantName, qty: order.qty, orderId: order.orderId});
    });
    return Object.values(grouped).reverse();
}

// =============================================
// 3. ระบบควบคุมการกรอง (Filtering)
// =============================================
// ... (Filtering Logic Remains) ...
const navLinks = document.querySelectorAll('.nav-link-custom');
navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if(href && href !== '#' && !href.startsWith('javascript')) return;
        e.preventDefault();
        navLinks.forEach(l => l.classList.remove('active'));
        this.classList.add('active');

        const filterType = this.getAttribute('data-filter');
        filterAndRenderJobs(filterType);
    });
});


function filterAndRenderJobs(filterType) {
    let filteredData = ordersData;

    // ... (filtering logic using productCatalogMap remains) ...

    renderJobCards(filteredData);
}


// =============================================
// 4. ระบบแสดงผล (Render Job Cards) - NEW SIMPLE LAYOUT
// =============================================
function renderJobCards(flatOrders) {
    const infoBar = document.querySelector('.d-flex.justify-content-center.mb-4');
    if(!infoBar) return;

    let container = document.getElementById('jobsContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'jobsContainer';
        infoBar.insertAdjacentElement('afterend', container);
    } 
    container.innerHTML = ''; 

    if (flatOrders.length === 0) {
        container.innerHTML = `<div class="text-center py-5 text-muted"><p class="mt-3">วันนี้ยังไม่มีออเดอร์เข้ามา</p></div>`;
        return;
    }

    // วนลูปสร้าง Card ทีละแถว
    flatOrders.reverse().forEach(order => {
        
        // 1. จัดการชื่อสินค้าและรุ่นย่อยที่รวมมา (e.g., S003 ชั้นวาง [40 Cm])
        const variantMatch = order.name.match(/\[(.*?)\]/);
        const variantName = variantMatch ? variantMatch[1].trim() : "สินค้ามาตรฐาน";
        const mainName = order.name.split('[')[0].trim();
        const displayTime = String(order.time).replace(/'/g, ''); 


        // 2. สร้าง Card หลัก (3 คอลัมน์)
        const cardHTML = `
        <div class="order-card-container fade-in mb-4 shadow-sm" data-id="${order.id}">
            <div class="row g-0 h-100 align-items-stretch"> 
                
                <div class="col-4 d-flex flex-column justify-content-center align-items-center border-dashed-end p-3">
                    <img src="${order.image}" alt="${order.name}" style="max-height: 100%; max-width: 100%;" onclick="openModal('${order.id}', '${order.image}')">
                    <p class="mt-2 fw-bold text-muted">${order.id} Drawing</p>
                </div>

                <div class="col-4 p-3 d-flex flex-column justify-content-center gap-2">
                    <div class="header-box-sketch border-0 p-2">
                        <span class="label-small text-dark fw-bold">ชื่อสินค้า</span>
                        <span class="value-large text-dark fw-bold">${mainName}</span>
                    </div>
                    
                    <div class="detail-box-sketch p-2">
                         <span class="label-small text-muted">แบบ</span> ${variantName}
                    </div>
                </div>

                <div class="col-4 d-flex flex-column justify-content-center align-items-center border-start p-3 bg-light-subtle">
                    
                    <div class="qty-box-large text-center w-75 p-3 rounded-3 mb-3 bg-white border">
                        <div class="qty-number fw-bold" style="font-size: 2.5rem;">${order.qty}</div>
                        <div class="qty-unit small text-muted">ชิ้น</div>
                    </div>
                    
                    <button class="btn-finish-job btn btn-success w-75 fw-bold py-3" onclick="finishJob('${order.id}')">
                        เรียบร้อย
                    </button>
                </div>
            </div>
        </div>
        `;

        container.insertAdjacentHTML('beforeend', cardHTML);
    });
}


// =============================================
// 5. ระบบควบคุม (Modal/Finish Job)
// =============================================

function openModal(id, imageURL) {
    const imageModal = new bootstrap.Modal(document.getElementById('imageModal'));
    document.getElementById('modalProductId').innerText = id;
    document.getElementById('modalImageDisplay').src = imageURL;
    imageModal.show();
}

function finishJob(productId) {
    if(confirm(`ยืนยันจบงานสินค้า ID: ${productId} นี้ใช่หรือไม่?`)) {
        console.log(`Job finished for product ID: ${productId}`);
        const card = document.querySelector(`.order-card-container[data-id="${productId}"]`);
        if (card) {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.remove();
            }, 500); 
        }
    }
}