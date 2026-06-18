// --- VERİ ÇEKME VE BAŞLANGIÇ AYARLARI ---
let bakiye = localStorage.getItem("proBakiye");
let islemGecmisi = JSON.parse(localStorage.getItem("proGecmis"));

if (bakiye === null) {
    bakiye = 3450.50;
    islemGecmisi = [
        { aciklama: "Alışveriş", tutar: 2800, tip: "eksi", tarih: new Date().toLocaleString("tr-TR") },
        { aciklama: "Harçlık", tutar: 5000, tip: "arti", tarih: new Date().toLocaleString("tr-TR") }
    ];
    verileriKaydet();
} else {
    bakiye = parseFloat(bakiye);
}

function verileriKaydet() {
    localStorage.setItem("proBakiye", bakiye);
    localStorage.setItem("proGecmis", JSON.stringify(islemGecmisi));
}

function islemEkle(aciklama, tutar, tip) {
    let tarih = new Date().toLocaleString("tr-TR");
    islemGecmisi.unshift({ aciklama: aciklama, tutar: tutar, tip: tip, tarih: tarih });
    verileriKaydet();
    if(document.getElementById("finansGrafik")) grafikGuncelle();
}

function ekraniGuncelle() {
    let bakiyeEl = document.getElementById("ekran-bakiye");
    let gelirEl = document.getElementById("toplam-gelir");
    let giderEl = document.getElementById("toplam-gider");

    if (bakiyeEl) bakiyeEl.innerText = bakiye.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + " ₺";

    if (gelirEl && giderEl) {
        let toplamGelir = 0; let toplamGider = 0;
        islemGecmisi.forEach(i => { if (i.tip === "arti") toplamGelir += i.tutar; else toplamGider += i.tutar; });
        gelirEl.innerText = "+ " + toplamGelir.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + " ₺";
        giderEl.innerText = "- " + toplamGider.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + " ₺";
    }

    let hedefMiktar = 40000;
    let hedefDurumEl = document.getElementById("hedef-durum");
    let hedefYuzdeEl = document.getElementById("hedef-yuzde");
    let hedefDolguEl = document.getElementById("hedef-dolgu");

    if (hedefDurumEl && hedefYuzdeEl && hedefDolguEl) {
        let hesaplananBakiye = bakiye > 0 ? bakiye : 0;
        let yuzde = (hesaplananBakiye / hedefMiktar) * 100;
        if (yuzde > 100) yuzde = 100;
        hedefDurumEl.innerText = hesaplananBakiye.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + " ₺ / " + hedefMiktar.toLocaleString('tr-TR') + " ₺";
        hedefYuzdeEl.innerText = "%" + Math.floor(yuzde);
        hedefDolguEl.style.width = yuzde + "%";
    }
}

function kartCevir() {
    let kart = document.getElementById("benim-kartim");
    if(kart) kart.classList.toggle("dondur");
}

function rastgeleCvvUret() {
    let cvv = Math.floor(100 + Math.random() * 900);
    let cvvEl = document.getElementById("cvv-kodu");
    if (cvvEl) cvvEl.innerText = cvv;
}

function temaKontrol() {
    if (localStorage.getItem("tema") === "karanlik") document.body.classList.add("dark-mode");
}

function temaDegistir() {
    document.body.classList.toggle("dark-mode");
    let mod = document.body.classList.contains("dark-mode") ? "karanlik" : "aydinlik";
    localStorage.setItem("tema", mod);
    bildirimGoster(mod === "karanlik" ? "Karanlık Mod Aktif" : "Aydınlık Mod Aktif", "basarili");
    if(document.getElementById("finansGrafik")) grafikGuncelle();
}

// ŞİFRE KONTROLLERİ BÜTÜNÜYLE KALDIRILDI
function kilitKontrol() {
    let pinEkrani = document.getElementById("pin-ekrani");
    if (pinEkrani) pinEkrani.style.display = "none";
}

let aktifGrafik = null;
function grafikGuncelle() {
    let ctx = document.getElementById('finansGrafik');
    if (!ctx) return; 
    let toplamGelir = 0; let toplamGider = 0;
    islemGecmisi.forEach(i => { if(i.tip==='arti') toplamGelir+=i.tutar; else toplamGider+=i.tutar; });
    let yaziRengi = document.body.classList.contains("dark-mode") ? "#f9fafb" : "#1f2937";
    if (aktifGrafik) aktifGrafik.destroy(); 
    aktifGrafik = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: ['Toplam Gelir', 'Toplam Gider'], datasets: [{ data: [toplamGelir, toplamGider], backgroundColor: ['#10b981', '#f43f5e'], borderWidth: 0, hoverOffset: 4 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: yaziRengi, font: { family: 'Inter', size: 14 } } } } }
    });
}

function dekontIndir(index) {
    let islem = islemGecmisi[index];
    let dekontDiv = document.createElement("div");
    dekontDiv.style.padding = "40px"; dekontDiv.style.fontFamily = "Arial, sans-serif";
    dekontDiv.innerHTML = `<h1 style="color: #0ea5e9; text-align: center; border-bottom: 2px solid #eee; padding-bottom: 10px;">PayNex Dekont</h1><br><p><strong>Tarih:</strong> ${islem.tarih}</p><p><strong>Açıklama:</strong> ${islem.aciklama}</p><p><strong>Tutar:</strong> ${islem.tutar.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</p><p><strong>İşlem Türü:</strong> ${islem.tip === 'arti' ? 'Hesaba Giriş' : 'Hesaptan Çıkış'}</p>`;
    bildirimGoster("Dekont hazırlanıyor...");
    html2pdf().from(dekontDiv).save(`Dekont_${islem.tarih.replace(/[: \/]/g, '_')}.pdf`).then(() => { bildirimGoster("Dekont indirildi!", "basarili"); });
}

function bildirimGoster(mesaj, tip = "basarili") {
    let alan = document.getElementById("bildirim-alani");
    if (!alan) { alan = document.createElement("div"); alan.id = "bildirim-alani"; document.body.appendChild(alan); }
    let toast = document.createElement("div"); toast.className = `toast ${tip}`;
    let ikon = tip === "basarili" ? '<i class="fas fa-check-circle"></i>' : '<i class="fas fa-exclamation-circle"></i>';
    toast.innerHTML = `${ikon} <span>${mesaj}</span>`;
    alan.appendChild(toast);
    setTimeout(() => toast.classList.add("goster"), 10);
    setTimeout(() => { toast.classList.remove("goster"); setTimeout(() => toast.remove(), 400); }, 3000);
}

document.addEventListener("DOMContentLoaded", () => {
    temaKontrol(); ekraniGuncelle(); kilitKontrol(); grafikGuncelle(); rastgeleCvvUret();
});