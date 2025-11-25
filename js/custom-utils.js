// ==========================================
// ไฟล์: js/custom-utils.js (เครื่องมือตัวช่วยใหม่)
// ==========================================

/**
 * แปลง CSV Text ให้เป็น Object ข้อมูลสินค้าแบบจัดกลุ่ม (Grouping)
 * Note: ฟังก์ชันนี้จะถูกเรียกใช้โดย fetchCatalog ใน job-view.js
 */
function parseAndGroupCSV(csvText) {
    const lines = csvText.split(/\r?\n/);
    const grouped = {};
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/["\r]/g, ''));
    
    // Map ตำแหน่งคอลัมน์
    const idx = {
        id: headers.indexOf('id'),
        name: headers.indexOf('name'),
        variant: headers.indexOf('variant'),
        price: headers.indexOf('price'),
        image: headers.indexOf('images') > -1 ? headers.indexOf('images') : headers.indexOf('image'),
        category: headers.indexOf('category') // เพิ่ม index ของ category
    };

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        const getValue = (colIdx) => (colIdx === -1 || colIdx >= cols.length) ? "" : cols[colIdx].replace(/^"|"$/g, '').trim();
        
        const id = getValue(idx.id);
        if(!id) continue; 
        const name = getValue(idx.name);
        const category = getValue(idx.category);
        let variant = getValue(idx.variant);
        if(variant === "1") variant = ""; 
        const price = getValue(idx.price);
        let image = getValue(idx.image).replace(/[\[\]"']/g, '').split(',')[0].trim();
        
        if (!grouped[id]) {
            grouped[id] = { 
                id, name, image, 
                category: category, 
                variants: [] 
            }; 
        }
        grouped[id].variants.push({ name: variant, price, image });
    }
    return Object.values(grouped).reduce((acc, item) => { acc[item.id] = item; return acc; }, {});
}
// Note: Date/Time helpers (getThaiDate, getThaiTime) should also be here if index.js needs them. 
// I will assume they are defined globally or included in this file for simplicity.