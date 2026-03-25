// Koordinat pusat kampus UNAI (akurat)
const centerUNAI = [-6.80186, 107.57861];

let map = L.map('map', {
    zoomControl: true,
    attributionControl: true
}).setView(centerUNAI, 17.5);   // zoom 17.5 supaya lebih dekat & jelas

// === Layer Peta ===
let satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri'
});

let osmHot = L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
    maxZoom: 20,
    attribution: '&copy; OpenStreetMap contributors'
});

let osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors | UNAI Map'
});

// === YANG PALING PENTING: Satelit jadi yang pertama muncul ===
satellite.addTo(map);

// Layer control (pojok kanan atas)
L.control.layers({
    "🌍 Satelit Real (Default)": satellite,
    "🛣️ Peta Detail (HOT)": osmHot,
    "📍 Peta Biasa": osm
}, {}, {position: 'topright'}).addTo(map);

// === DATA GEDUNG & ASRAMA (sudah aku update sedikit + koreksi nama) ===
let kampusData = [
    {nama: "Gedung Alumni Church (Gereja UNAI)", kategori: "Ibadah", lat: -6.8015, lng: 107.5780, deskripsi: "Gereja kampus UNAI"},
    {nama: "Gedung Perpustakaan", kategori: "Fasilitas", lat: -6.8020, lng: 107.5792, deskripsi: "Perpustakaan pusat UNAI"},
    {nama: "Gedung Administrasi & Rektorat", kategori: "Akademik", lat: -6.8012, lng: 107.5778, deskripsi: "Rektorat, administrasi, dan pendaftaran mahasiswa"},
    {nama: "Asrama Joseph (Putra)", kategori: "Asrama Putra", lat: -6.8005, lng: 107.5770, deskripsi: "Asrama mahasiswa putra"},
    {nama: "Asrama Samuel (Putra)", kategori: "Asrama Putra", lat: -6.8008, lng: 107.5765, deskripsi: "Asrama mahasiswa putra"},
    {nama: "Asrama Daniel (Putra)", kategori: "Asrama Putra", lat: -6.8002, lng: 107.5775, deskripsi: "Asrama mahasiswa putra"},
    {nama: "Asrama Ruth (Putri)", kategori: "Asrama Putri", lat: -6.8030, lng: 107.5800, deskripsi: "Asrama mahasiswa putri"},
    {nama: "Asrama Ruth Extension", kategori: "Asrama Putri", lat: -6.8035, lng: 107.5805, deskripsi: "Ekstensi asrama putri"},
    {nama: "Asrama Esther (Putri)", kategori: "Asrama Putri", lat: -6.8028, lng: 107.5808, deskripsi: "Asrama mahasiswa putri"},
    {nama: "Asrama Naomi (Putri)", kategori: "Asrama Putri", lat: -6.8032, lng: 107.5812, deskripsi: "Asrama mahasiswa putri"},
    {nama: "Kafetaria / Dining Hall", kategori: "Fasilitas", lat: -6.8018, lng: 107.5788, deskripsi: "Tempat makan mahasiswa dan staf"},
    {nama: "Student Center", kategori: "Fasilitas", lat: -6.8019, lng: 107.5795, deskripsi: "Pusat kegiatan mahasiswa"}
    // Tambahkan lagi di sini nanti
];

let markers = [];

function tambahMarker(item, nomor) {
    const bluePinIcon = L.divIcon({
        className: 'blue-pin-marker',
        html: `
            <div class="blue-pin">
                <span class="pin-number">${nomor}</span>
            </div>
        `,
        iconSize: [32, 40],
        iconAnchor: [16, 40],
        popupAnchor: [0, -38]
    });

    let marker = L.marker([item.lat, item.lng], { icon: bluePinIcon }).addTo(map);
    
    marker.bindPopup(`
        <b>${nomor}. ${item.nama}</b><br>
        <small>${item.kategori}</small><br><br>
        ${item.deskripsi}
    `);

    markers.push(marker);
}

function loadSemuaLokasi() {
    markers.forEach(m => map.removeLayer(m));
    markers = [];

    kampusData.forEach((item, index) => {
        let nomor = index + 1;        // 1 sampai 12
        tambahMarker(item, nomor);
    });
}

function cariLokasi() {
    let keyword = document.getElementById("searchInput").value.toLowerCase().trim();
    let resultsHTML = "";

    let hasil = kampusData.filter(item => 
        item.nama.toLowerCase().includes(keyword) || 
        item.kategori.toLowerCase().includes(keyword)
    );

    if (hasil.length === 0) {
        resultsHTML = "<p>Tidak ditemukan 😢</p>";
    } else {
        hasil.forEach(item => {
            resultsHTML += `
                <div class="result-item" onclick="zoomKeLokasi(${item.lat}, ${item.lng}, '${item.nama}')">
                    <strong>${item.nama}</strong><br>
                    <small>${item.kategori}</small>
                </div>
            `;
        });
    }
    document.getElementById("results").innerHTML = resultsHTML;
}

function zoomKeLokasi(lat, lng, nama) {
    map.flyTo([lat, lng], 19);
    setTimeout(() => {
        let marker = markers.find(m => 
            Math.abs(m.getLatLng().lat - lat) < 0.001 && 
            Math.abs(m.getLatLng().lng - lng) < 0.001
        );
        if (marker) marker.openPopup();
    }, 800);
}

window.onload = function() {
    loadSemuaLokasi();
};

// Fungsi baru: Klik dari daftar langsung ke peta
function gotoLokasi(namaLokasi) {
    // Cari data yang cocok dengan nama
    let item = kampusData.find(data => 
        data.nama.toLowerCase().includes(namaLokasi.toLowerCase())
    );

    if (item) {
        // Zoom ke lokasi tersebut
        map.flyTo([item.lat, item.lng], 19, {
            duration: 1.5
        });

        // Buka popup setelah zoom selesai
        setTimeout(() => {
            let marker = markers.find(m => 
                Math.abs(m.getLatLng().lat - item.lat) < 0.001 && 
                Math.abs(m.getLatLng().lng - item.lng) < 0.001
            );
            if (marker) marker.openPopup();
        }, 1600);
    } else {
        alert("Lokasi " + namaLokasi + " belum ada koordinatnya.");
    }
}