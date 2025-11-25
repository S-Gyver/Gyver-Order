// ==========================================
// ACTION: ค้นหาและเพิ่ม (Add to Queue)
// ==========================================

// ตัวแปร Global (มาจาก admin-core.js)
// var productsMap = {}; 
// var selectedProduct = null;
// var pendingList = []; 


// --- 1. ฟังก์ชันค้นหา (Search Product) ---
function searchProduct() {
    let id = document.getElementById('inputId').value.trim().toUpperCase();
    if (!id.startsWith('S') && !isNaN(id) && id !== "") id = 'S' + id;

    // --- ประกาศตัวแปรทั้งหมด พร้อม Null Check (หา Element) ---
    const preview = document.getElementById('previewBox');
    const notFound = document.getElementById('notFound');
    const quickAddBtn = document.getElementById('quickAddBtn'); // ตัวแปรที่เกิดปัญหา
    // ----------------------------------------------------

    if (productsMap[id]) {
        selectedProduct = productsMap[id];
        
        // แสดงรูปภาพ
        const imgEl = document.getElementById('pImg');
        const firstImg = selectedProduct.variants[0]?.image || selectedProduct.image;
        imgEl.src = firstImg;
        imgEl.onerror = function() { this.src = 'https://placehold.co/300x300?text=No+Image'; };

        document.getElementById('pName').innerText = selectedProduct.name;
        document.getElementById('pIdDisplay').innerText = 'ID: ' + selectedProduct.id;
        
        // สร้างรายการตัวเลือก
        const variantList = document.getElementById('variantList');
        variantList.innerHTML = ''; 

        if (selectedProduct.variants.length > 0 && selectedProduct.variants[0].name !== "") {
            selectedProduct.variants.forEach((v, index) => {
                const isChecked = index === 0 ? 'checked' : '';
                variantList.innerHTML += `<label class="list-group-item list-group-item-action d-flex justify-content-between align-items-center small px-2" style="cursor:pointer" onclick="updateVariantImage('${v.image}')"><div><input class="form-check-input me-2" type="radio" name="variantGroup" value="${v.name}" ${isChecked}> ${v.name}</div><span class="badge bg-light text-dark border">฿${v.price}</span></label>`;
            });
        } else {
            variantList.innerHTML = `<label class="list-group-item list-group-item-action active px-2 text-center"><input class="form-check-input me-2" type="radio" name="variantGroup" value="" checked style="display:none;">สินค้ามาตรฐาน</label>`;
        }

        // --- FIX: ใช้ Null Check ก่อนสั่งแสดงผล ---
        if (preview) preview.style.display = 'block';
        if (notFound) notFound.style.display = 'none';
        if (quickAddBtn) quickAddBtn.style.display = 'block'; 
        // ------------------------------------
        
        document.getElementById('inputQty').value = 1;

    } else {
        // --- ถ้าไม่เจอสินค้า ---
        if (preview) preview.style.display = 'none';
        if (notFound) notFound.style.display = 'block';
        if (quickAddBtn) quickAddBtn.style.display = 'none'; // FIX: ใช้ Null Check
        
        selectedProduct = null;
    }
}

// --- 2. ฟังก์ชันใหม่: เปลี่ยนรูปเมื่อกดเลือกแบบ ---
function updateVariantImage(imagePath) {
    const imgEl = document.getElementById('pImg');
    if (imgEl) {
        imgEl.src = imagePath;
        // Note: ไม่ต้องใส่ onerror ซ้ำ เพราะถูก set ไว้ใน searchProduct แล้ว
    }
}


// --- 3. ฟังก์ชันเพิ่มลงรายการ (Add to Queue) ---
function addToQueue() {
    if(!selectedProduct) return;

    const selectedRadio = document.querySelector('input[name="variantGroup"]:checked');
    if(!selectedRadio) { alert("กรุณาเลือกแบบสินค้า"); return; }

    const variantName = selectedRadio.value;
    const inputQty = parseInt(document.getElementById('inputQty').value) || 1;

    if (inputQty <= 0) {
        alert("จำนวนต้องมากกว่า 0");
        return;
    }

    let targetVariant = selectedProduct.variants.find(v => v.name === variantName);
    if (!targetVariant) targetVariant = { image: selectedProduct.image, price: selectedProduct.price || 0 };

    // --- 1. เช็คว่ามีสินค้านี้รออยู่ในตะกร้าแล้วหรือยัง? ---
    const existingItemIndex = pendingList.findIndex(item => 
        item.id === selectedProduct.id && item.variant === variantName
    );

    if (existingItemIndex > -1) {
        pendingList[existingItemIndex].qty = parseInt(pendingList[existingItemIndex].qty) + inputQty;
    } else {
        const newItem = {
            tempId: Date.now(),
            id: selectedProduct.id,
            name: selectedProduct.name,
            variant: variantName,
            qty: inputQty,
            image: targetVariant.image,
            price: targetVariant.price,
            time: getThaiTime(),
            status: 'pending'
        };
        pendingList.push(newItem);
    }

    renderTable();

    // 7. เคลียร์หน้าจอฝั่งซ้าย เตรียมคีย์ตัวต่อไป
    document.getElementById('inputId').value = '';
    document.getElementById('previewBox').style.display = 'none';
    
    // 🔥🔥🔥 FIX: รีเซ็ตช่องจำนวนกลับไปที่ 1 🔥🔥🔥
    document.getElementById('inputQty').value = 1; 
    
    document.getElementById('inputId').focus(); 
}
// Note: updatePendingQty function is defined in admin-core.js, so it's not needed here.