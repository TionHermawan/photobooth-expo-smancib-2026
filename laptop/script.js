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

// --- ASET GAMBAR (Pastikan file ada di folder assets/) ---
const assets = {
    logoIkmi: new Image(),
    logoSmancib: new Image()
};
assets.logoIkmi.src = 'assets/logo-ikmi.png'; 
assets.logoSmancib.src = 'assets/logo-smancib.png';

// --- 1. NYALAKAN KAMERA (Resolusi HD Landscape) ---
navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } })
    .then(stream => video.srcObject = stream)
    .catch(err => {
        alert("Gagal akses kamera! Pastikan izin browser diberikan.");
        console.error(err);
    });

// --- 2. TOMBOL AMBIL FOTO ---
btnCapture.addEventListener('click', startCountdown);
// Tambah shortcut tombol ENTER di keyboard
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

// --- 3. PROSES FOTO (PENTING: LOGIKA MIRROR) ---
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
    ctx.save(); // Simpan kondisi normal
    ctx.translate(w, 0); // Geser titik pusat ke kanan
    ctx.scale(-1, 1); // Balik horizontal (mirror)
    ctx.drawImage(video, 0, 0, w, h); // Gambar video dalam kondisi terbalik
    ctx.restore(); // Kembalikan kondisi canvas ke normal (agar teks tidak terbalik)

    // --- B. TEMPEL WATERMARK (NORMAL/TIDAK TERBALIK) ---
    drawWatermark(w, h);

    // --- C. GENERATE NAMA FILE UNIK (Timestamp) ---
    const now = new Date();
    const timestamp = now.getFullYear() + '-' + 
                      String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                      String(now.getDate()).padStart(2, '0') + '_' + 
                      String(now.getHours()).padStart(2, '0') + '-' + 
                      String(now.getMinutes()).padStart(2, '0') + '-' + 
                      String(now.getSeconds()).padStart(2, '0');
    const fileName = `IKMI_EXPO_LAPTOP_${timestamp}.png`;

    // --- D. SIAPKAN HASIL ---
    const imageURL = canvas.toDataURL('image/png');
    btnDownload.href = imageURL;
    btnDownload.download = fileName; // Set nama file otomatis

    // Tampilkan Canvas, Sembunyikan Video
    video.style.display = 'none';
    canvas.style.display = 'block';
    resultOptions.classList.remove('hidden');
}

// --- FUNGSI MENGGAMBAR WATERMARK ---
function drawWatermark(w, h) {
    const barHeight = 130; // Tinggi bar hitam

    // 1. Background Gelap di Bawah
    ctx.fillStyle = "#050505"; 
    ctx.fillRect(0, h - barHeight, w, barHeight);
    
    // 2. Garis Neon Cyan
    ctx.fillStyle = "#00f3ff"; 
    ctx.fillRect(0, h - barHeight, w, 5);

    // 3. Logo Kampus & Sekolah
    const logoSize = 100; 
    const logoY = h - ((barHeight + logoSize) / 2) + 10; // Posisi vertikal tengah bar

    // Logo Kiri (IKMI)
    ctx.drawImage(assets.logoIkmi, 30, logoY, logoSize, logoSize);
    // Logo Kanan (SMANCIB)
    ctx.drawImage(assets.logoSmancib, 150, logoY, logoSize, logoSize);

    // 4. Teks Utama Besar
    ctx.font = "bold 45px 'Orbitron', sans-serif";
    ctx.fillStyle = "#00f3ff"; // Warna Neon
    ctx.textAlign = "left";
    ctx.fillText("STMIK IKMI CIREBON", 270, h - 70);

    // 5. Teks Tagline
    ctx.font = "22px 'Roboto Mono', monospace";
    ctx.fillStyle = "white";
    ctx.fillText("EXPO_CAMPUS_2026 // SMANCIB_EVENT", 270, h - 35);
}

// --- 4. TOMBOL SIMPAN ---
btnDownload.addEventListener('click', () => {
    // Tampilkan Notifikasi
    notifEl.classList.remove('hidden');
    setTimeout(() => { notifEl.classList.add('hidden'); }, 2500);

    // Otomatis kembali ke mode kamera setelah 3 detik (agar antrean cepat)
    setTimeout(() => { btnRetake.click(); }, 3000); 
});

// --- 5. TOMBOL ULANG ---
btnRetake.addEventListener('click', () => {
    canvas.style.display = 'none';
    video.style.display = 'block';
    resultOptions.classList.add('hidden');
    btnCapture.classList.remove('hidden');
});