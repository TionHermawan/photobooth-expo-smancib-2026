// --- ELEMEN DOM ---
const video = document.getElementById('video');
const canvas = document.getElementById('canvas-result');
const ctx = canvas.getContext('2d');

const btnCapture = document.getElementById('btn-capture');
const resultOptions = document.getElementById('result-options');
const btnRetake = document.getElementById('btn-retake');
const btnDownload = document.getElementById('btn-download');
const countdownEl = document.getElementById('countdown');
const flashEl = document.getElementById('flash');
const notifEl = document.getElementById('notification');

// --- ASET GAMBAR ---
// Pastikan file ini ada di folder assets/ masing-masing (laptop/assets atau hp/assets)
const assets = {
    logoIkmi: new Image(),
    logoSmancib: new Image()
};
assets.logoIkmi.src = 'assets/logo-ikmi.png'; 
assets.logoSmancib.src = 'assets/logo-smancib.png';

// --- 1. NYALAKAN KAMERA ---
// Gunakan resolusi yang sesuai. 
// Untuk LAPTOP pakai: { width: 1280, height: 720 }
// Untuk HP pakai: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 1280 } }
// Di sini saya pakai contoh resolusi tinggi umum, sesuaikan dengan file asli kamu jika perlu.
navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: "user" } })
    .then(stream => video.srcObject = stream)
    .catch(err => {
        alert("Gagal akses kamera! Pastikan izin browser diberikan.");
        console.error(err);
    });

// --- 2. TOMBOL AMBIL FOTO ---
btnCapture.addEventListener('click', startCountdown);
document.addEventListener('keydown', (e) => {
    if(e.key === 'Enter' && !btnCapture.classList.contains('hidden')) {
        startCountdown();
    }
});

function startCountdown() {
    let timeLeft = 3;
    btnCapture.classList.add('hidden'); 
    countdownEl.classList.remove('hidden');

    const timer = setInterval(() => {
        countdownEl.innerText = timeLeft;
        timeLeft--;
        if (timeLeft < 0) {
            clearInterval(timer);
            countdownEl.classList.add('hidden');
            processPhoto();
        }
    }, 1000);
}

// --- 3. PROSES FOTO ---
function processPhoto() {
    // Efek Flash
    flashEl.classList.add('flash-active');
    setTimeout(() => flashEl.classList.remove('flash-active'), 150);

    // Setup Ukuran Canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const w = canvas.width;
    const h = canvas.height;

    // --- A. GAMBAR VIDEO (DICERMINKAN) ---
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);
    ctx.restore();

    // --- B. TEMPEL WATERMARK (Layout Baru) ---
    drawWatermark(w, h);

    // --- C. GENERATE NAMA FILE UNIK ---
    const now = new Date();
    const timestamp = now.getFullYear() + '-' + 
                      String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                      String(now.getDate()).padStart(2, '0') + '_' + 
                      String(now.getHours()).padStart(2, '0') + '-' + 
                      String(now.getMinutes()).padStart(2, '0') + '-' + 
                      String(now.getSeconds()).padStart(2, '0');
    // Sesuaikan prefix nama file jika mau (misal IKMI_HP_... atau IKMI_LAPTOP_...)
    const fileName = `IKMI_EXPO_${timestamp}.png`;

    // --- D. SIAPKAN HASIL ---
    btnDownload.href = canvas.toDataURL('image/png');
    btnDownload.download = fileName;

    // Tampilkan Canvas, Sembunyikan Video
    video.style.display = 'none';
    canvas.style.display = 'block';
    resultOptions.classList.remove('hidden');
}

// --- FUNGSI MENGGAMBAR WATERMARK (YANG DIPERBAIKI) ---
function drawWatermark(w, h) {
    // Tentukan tinggi bar dan ukuran elemen relatif terhadap lebar kanvas
    // Ini agar tampilannya konsisten baik di resolusi laptop maupun HP
    const barHeight = Math.max(120, h * 0.15); // Minimal 120px atau 15% tinggi
    const logoSize = Math.min(barHeight * 0.8, w * 0.15); // Logo max 80% tinggi bar atau 15% lebar
    const padding = w * 0.03; // Jarak dari pinggir (3% lebar)

    // 1. Background Gelap di Bawah
    ctx.fillStyle = "#050505"; 
    ctx.fillRect(0, h - barHeight, w, barHeight);
    
    // 2. Garis Neon Cyan
    ctx.fillStyle = "#00f3ff"; 
    ctx.fillRect(0, h - barHeight, w, 5);

    // Posisi vertikal tengah untuk logo
    const logoY = h - (barHeight / 2) - (logoSize / 2);

    // 3. Logo SMANCIB (Kiri)
    ctx.drawImage(assets.logoSmancib, padding, logoY, logoSize, logoSize);

    // 4. Logo IKMI (Kanan)
    ctx.drawImage(assets.logoIkmi, w - logoSize - padding, logoY, logoSize, logoSize);

    // 5. Teks (Tengah)
    ctx.textAlign = "center";
    const centerX = w / 2;
    
    // Ukuran font responsif
    const titleFontSize = Math.min(barHeight * 0.35, w * 0.08); 
    const tagFontSize = titleFontSize * 0.6;

    // Teks Utama Besar
    ctx.font = `bold ${titleFontSize}px 'Orbitron', sans-serif`;
    ctx.fillStyle = "#00f3ff"; // Warna Neon
    // Posisi Y diatur agar pas di tengah secara vertikal
    ctx.fillText("STMIK IKMI CIREBON", centerX, h - (barHeight * 0.55));

    // Teks Tagline
    ctx.font = `${tagFontSize}px 'Roboto Mono', monospace`;
    ctx.fillStyle = "white";
    ctx.fillText("EXPO SMANCIB 2026", centerX, h - (barHeight * 0.25));
}

// --- 4. TOMBOL SIMPAN ---
btnDownload.addEventListener('click', () => {
    notifEl.classList.remove('hidden');
    setTimeout(() => { notifEl.classList.add('hidden'); }, 2500);
    setTimeout(() => { btnRetake.click(); }, 3000); 
});

// --- 5. TOMBOL ULANG ---
btnRetake.addEventListener('click', () => {
    canvas.style.display = 'none';
    video.style.display = 'block';
    resultOptions.classList.add('hidden');
    btnCapture.classList.remove('hidden');
});