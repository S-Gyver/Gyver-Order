// ==========================================
// 2. ฟังก์ชันตัวช่วย (Utilities)
// ==========================================

function parseAndGroupCSV(csvText) {
    const lines = csvText.split(/\r?\n/);
    const grouped = {};
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/["\r]/g, ''));
    
    const idx = {
        id: headers.indexOf('id'),
        name: headers.indexOf('name'),
        variant: headers.indexOf('variant'),
        price: headers.indexOf('price'),
        image: headers.indexOf('images') > -1 ? headers.indexOf('images') : headers.indexOf('image')
    };

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        const getValue = (colIdx) => (colIdx === -1 || colIdx >= cols.length) ? "" : cols[colIdx].replace(/^"|"$/g, '').trim();
        
        const id = getValue(idx.id);
        if(!id) continue; 

        const name = getValue(idx.name);
        let variant = getValue(idx.variant); if(variant === "1") variant = ""; 
        const price = getValue(idx.price);
        let image = getValue(idx.image).replace(/[\[\]"']/g, '').split(',')[0].trim();
        
        if (!grouped[id]) { grouped[id] = { id, name, image, variants: [] }; }
        grouped[id].variants.push({ name: variant, price, image });
    }
    return Object.values(grouped).reduce((acc, item) => { acc[item.id] = item; return acc; }, {});
}

function getThaiDate() {
    return new Date().toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function getThaiTime() {
    return new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute:'2-digit' });
}