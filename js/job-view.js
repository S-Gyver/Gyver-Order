// =============================================
// js/job-view.js
// แสดงการ์ดงานช่างทั้งหมด (ไม่กรองวันที่)
// ต้องมี GOOGLE_SCRIPT_URL ใน config.js
// =============================================

let ordersData = [];

// เก็บสถานะ popup ยืนยันจบงาน
let pendingProductId = null;
let confirmJobModalInstance = null;

// รอ DOM พร้อมก่อนค่อยเริ่ม
window.addEventListener("DOMContentLoaded", () => {
    // 1) โหลดงานช่าง
    fetchOrders();
    setInterval(fetchOrders, 30000); // รีโหลดทุก 30 วิ (ถ้าไม่อยากให้รีก็ลบบรรทัดนี้ได้)

    // 2) เตรียม modal ยืนยันจบงาน
    const modalEl = document.getElementById("confirmJobModal");
    if (modalEl) {
        confirmJobModalInstance = new bootstrap.Modal(modalEl);

        const btnYes = document.getElementById("btnConfirmJobYes");
        if (btnYes) {
            btnYes.addEventListener("click", () => {
                if (pendingProductId) {
                    runFinishJob(pendingProductId); // ยิงไป Apps Script จริง ๆ
                    pendingProductId = null;
                }
                confirmJobModalInstance.hide();
            });
        }
    }
});

// ดึงข้อมูลจาก Apps Script (ชีต2) — ไม่กรองวันที่
async function fetchOrders() {
    try {
        const res = await fetch(GOOGLE_SCRIPT_URL);
        const raw = await res.text();
        const rawOrders = JSON.parse(raw);

        // ❗ ใช้ทุกแถวเลย ไม่กรอง
        ordersData = groupOrdersByParent(rawOrders);

        console.log("Job Board Ready. Displaying", ordersData.length, "cards.");
        renderJobCards(ordersData);

    } catch (err) {
        console.error("❌ Error fetching orders for job board:", err);
        const box = document.getElementById("jobsContainer");
        if (box) {
            box.innerHTML = `
                <div class="text-center py-4 text-danger">
                    ไม่สามารถโหลดรายการงานช่างได้
                </div>`;
        }
    }
}

// รวมหลายแถวของสินค้าเดียวกันเป็น 1 การ์ด
function groupOrdersByParent(flatOrders) {
    const grouped = {};

    flatOrders.forEach(order => {
        const name = order.name || "";
        const match = name.match(/\[(.*?)\]/);
        const variantName = match ? match[1].trim() : "สินค้ามาตรฐาน";
        const mainName = name.split("[")[0].trim() || order.id;

        if (!grouped[order.id]) {
            grouped[order.id] = {
                id: order.id,
                mainName: mainName,
                image: order.image,
                orderTime: order.time,
                items: []
            };
        }

        grouped[order.id].items.push({
            variant: variantName,
            qty: Number(order.qty) || 0,
            orderId: order.orderId
        });
    });

    return Object.values(grouped).reverse(); // รายการล่าสุดไว้บน
}

// แสดงการ์ดแบบ S003 Drawing ลงใน #jobsContainer
function renderJobCards(groupedOrders) {
    const container = document.getElementById("jobsContainer");
    if (!container) {
        console.warn("jobsContainer not found in DOM.");
        return;
    }

    container.innerHTML = "";

    if (!groupedOrders || groupedOrders.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4 text-muted">
                ยังไม่มีงานให้ช่างทำ
            </div>`;
        return;
    }

    groupedOrders.forEach(job => {
        let subItemsHTML = "";
        const displayTime = (job.orderTime || "").toString().replace(/'/g, "");

        job.items.forEach(item => {
            subItemsHTML += `
                <div class="d-flex align-items-center mb-2">
                    <div class="detail-box-sketch flex-grow-1 me-2 px-3">
                        <span class="small text-muted me-2">แบบ</span> ${item.variant}
                    </div>
                    <div class="qty-box-small text-center fw-bold text-dark me-3">
                        ${item.qty}
                    </div>
                </div>
            `;
        });

        const cardHTML = `
        <div class="order-card-container mb-3" data-id="${job.id}">
            <div class="row g-0 h-100">

                <!-- ซ้าย: รูป / Drawing -->
                <div class="col-4 col-lg-3 d-flex flex-column justify-content-center align-items-center border-dashed-end p-3">
                    <div class="drawing-box">
                        ${
                            job.image
                                ? `<img src="${job.image}" alt="${job.mainName}" class="img-fluid">`
                                : `<span class="drawing-placeholder">${job.id} Drawing</span>`
                        }
                    </div>
                </div>

                <!-- กลาง: ชื่อสินค้า + แบบย่อย -->
                <div class="col-5 col-lg-5 p-3 d-flex flex-column justify-content-center">
                    <div class="header-box-sketch mb-3 p-2">
                        <span class="label-small text-muted">ชื่อสินค้า</span>
                        <span class="value-large fw-bold ms-2">${job.id}</span>
                    </div>

                    <div class="list-container">
                        ${subItemsHTML}
                    </div>
                </div>

                <!-- ขวา: ปุ่มเรียบร้อย -->
                <div class="col-3 col-lg-4 job-right-col border-start p-3 bg-light-subtle">
                    <button class="btn btn-success btn-finish-big w-100 fw-bold"
                            onclick="finishJob('${job.id}')">
                        เรียบร้อย
                    </button>
                </div>

            </div>
        </div>
        `;

        container.insertAdjacentHTML("beforeend", cardHTML);
    });
}

// =============================================
// 5. ระบบควบคุม (จบงาน/ย้ายชีต)
// =============================================

// เรียกจากปุ่ม "เรียบร้อย" ในการ์ด → แค่เปิด popup
function finishJob(productId) {
    pendingProductId = productId;

    const textEl = document.getElementById("confirmJobText");
if (textEl) {
    textEl.innerHTML = `
        ยืนยันจบงานสินค้า 
        <span style="font-size: 2.8rem; font-weight:700; color:#333;">${productId}</span>
        นี้ใช่หรือไม่?
    `;
}


    if (confirmJobModalInstance) {
        confirmJobModalInstance.show();
    } else {
        // เผื่อ modal ใช้ไม่ได้ จะ fallback เป็น confirm ปกติ
        if (confirm(`ยืนยันจบงานสินค้า ID: ${productId} นี้ใช่หรือไม่?`)) {
            runFinishJob(productId);
        }
    }
}

// ฟังก์ชันที่ยิงไป Apps Script + ลบการ์ดออกจากหน้า
async function runFinishJob(productId) {
    console.log("Sending finish_job to script:", {
        action: "finish_job",
        id: productId
    });

    try {
        const res = await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            // ไม่ต้องใส่ headers เพื่อเลี่ยง CORS
            body: JSON.stringify({
                action: "finish_job",
                id: productId
            })
        });

        const rawText = await res.text();
        console.log("raw response from script:", rawText);

        let result = {};
        try {
            result = JSON.parse(rawText);
        } catch (e) {
            console.error("JSON parse error:", e);
            alert("ไม่สามารถอ่านผลลัพธ์จากเซิร์ฟเวอร์ได้");
            return;
        }

        console.log("finish_job result:", result);

        if (result.status === "success") {
            const card = document.querySelector(
                `.order-card-container[data-id="${productId}"]`
            );
            if (card) {
                card.style.opacity = "0";
                card.style.transform = "translateY(10px)";
                setTimeout(() => card.remove(), 300);
            }
        } else if (result.status === "empty") {
            alert("ไม่มีข้อมูลในชีต2 ให้ย้าย");
        } else if (result.status === "not_found") {
            alert("ไม่พบข้อมูลสินค้านี้ในชีต2");
        } else {
            alert("ไม่สามารถย้ายงานไปชีต3 ได้ (status: " + result.status + ")");
        }
    } catch (err) {
        console.error("Error calling finish_job:", err);
        alert("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    }
}
