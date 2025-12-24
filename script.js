let db = JSON.parse(localStorage.getItem('distinctive_db')) || [];

function colorizeText() {
    const text = document.getElementById('inputText').value;
    const style = document.getElementById('coloringStyle').value;
    const checker = document.getElementById('checkerToggle').value;
    const cDefault = document.getElementById('charColor').value;
    const mColor = document.getElementById('mad').value;
    const fontSize = document.getElementById('fontSizeRange').value;
    const fontFamily = document.getElementById('fontFamily').value;
    
    document.getElementById('sizeVal').innerText = fontSize;

    const colors = {
        '\u064E': document.getElementById('fatha').value, // فتحة
        '\u064F': document.getElementById('damma').value, // ضمة
        '\u0650': document.getElementById('kasra').value, // كسرة
        '\u0652': document.getElementById('sukun').value, // سكون
        '\u064B': document.getElementById('tanwinF').value, // تنوين فتح
        '\u064C': document.getElementById('tanwinD').value, // تنوين ضم
        '\u064D': document.getElementById('tanwinK').value  // تنوين كسر
    };

    let html = "";
    let hasWarning = false;
    const chars = Array.from(text);

    for (let i = 0; i < chars.length; i++) {
        let char = chars[i];
        let next = chars[i+1];
        
        // تجاهل الشدة مؤقتاً لدمجها مع الحركة
        if (char === '\u0651') continue;

        const isLetter = /^[\u0621-\u064A]$/.test(char);
        const hasVowel = colors[next] || next === '\u0651';
        const isMad = ['ا','و','ي','ى'].includes(char);

        if (next && colors[next]) {
            // حالة حرف مشكل
            let col = colors[next];
            if (style === 'full') {
                html += `<span style="color:${col}">${char}${next}</span>`;
            } else {
                html += `<span style="color:${cDefault}">${char}</span><span style="color:${col}">${next}</span>`;
            }
            i++;
        } else if (isMad) {
            html += `<span style="color:${mColor}">${char}</span>`;
        } else if (isLetter && !hasVowel && char !== ' ' && checker === 'on') {
            html += `<span class="unvoweled" style="color:${cDefault}">${char}</span>`;
            hasWarning = true;
        } else {
            html += `<span style="color:${cDefault}">${char}</span>`;
        }
    }

    const resultArea = document.getElementById('result');
    resultArea.innerHTML = html;
    resultArea.style.fontSize = fontSize + 'px';
    resultArea.style.fontFamily = fontFamily;
    
    document.getElementById('warningMsg').style.display = hasWarning ? 'block' : 'none';
}

async function copyToWord() {
    const res = document.getElementById('result');
    const blob = new Blob([`<div dir="rtl" style="text-align:right; font-family:serif;">${res.innerHTML}</div>`], { type: 'text/html' });
    const data = [new ClipboardItem({ 'text/html': blob })];
    await navigator.clipboard.write(data);
    alert("✅ تم النسخ الملون بنجاح!");
}

function saveToApp() {
    const txt = document.getElementById('inputText').value;
    if(!txt) return;
    db.push({ text: txt, date: new Date().toLocaleString() });
    localStorage.setItem('distinctive_db', JSON.stringify(db));
    renderArchive();
    alert("💾 تم الحفظ في الأرشيف");
}

function renderArchive() {
    const list = document.getElementById('archiveList');
    list.innerHTML = db.map((item, idx) => `
        <div class="archive-item">
            <span><b>${item.date}</b>: ${item.text.substring(0,25)}...</span>
            <div>
                <button onclick="loadText(${idx})" class="btn" style="background:var(--main); padding:5px 10px; font-size:0.7rem; flex:none;">فتح</button>
                <button onclick="deleteItem(${idx})" class="btn" style="background:red; padding:5px 10px; font-size:0.7rem; flex:none;">حذف</button>
            </div>
        </div>
    `).reverse().join('');
}

function loadText(idx) {
    document.getElementById('inputText').value = db[idx].text;
    colorizeText();
}

function deleteItem(idx) {
    db.splice(idx, 1);
    localStorage.setItem('distinctive_db', JSON.stringify(db));
    renderArchive();
}

async function processImage() {
    const file = document.getElementById('imageInput').files[0];
    if(!file) return;
    const status = document.getElementById('ocrStatus');
    status.style.display = 'block';
    const worker = await Tesseract.createWorker('ara');
    const ret = await worker.recognize(file);
    document.getElementById('inputText').value = ret.data.text;
    await worker.terminate();
    status.style.display = 'none';
    colorizeText();
}

// تشغيل الأرشيف عند فتح الصفحة
renderArchive();