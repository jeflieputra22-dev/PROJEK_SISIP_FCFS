// ===== DATA BAWAAN: [AT, BT] untuk setiap proses =====
const KASUS = [
  {n:"1. FCFS", a:"FCFS", c:"Penjadwalan proses pada komputer laboratorium.", d:[[0,6],[0,3],[0,8],[0,4]]},
  {n:"2. SJF", a:"SJF", c:"Penjadwalan pekerjaan pada komputer administrasi.", d:[[0,7],[0,2],[0,5],[0,3]]},
  {n:"3. FCFS + CPU Idle", a:"FCFS", c:"Penjadwalan proses pada komputer pelayanan administrasi.", d:[[0,4],[5,3],[9,2],[14,6]]},
  {n:"4. SJF + CPU Idle", a:"SJF", c:"Penjadwalan pekerjaan pada sistem pengolahan data.", d:[[0,8],[3,2],[11,5],[16,3]]}
];
const MATERI = [
  ["CPU Scheduling","Mekanisme sistem operasi untuk memilih proses di antrean yang akan memakai CPU."],
  ["Non-Preemptive","Proses yang sedang berjalan tidak boleh dihentikan sampai selesai."],
  ["FCFS","First Come First Served: proses dijalankan sesuai urutan kedatangan."],
  ["SJF","Shortest Job First: dari proses yang sudah tiba, dipilih burst time terkecil."],
  ["CPU Idle","CPU menganggur karena belum ada proses yang tiba."],
  ["Arrival Time (AT)","Waktu proses tiba di antrean."],
  ["Burst Time (BT)","Lama waktu CPU yang dibutuhkan proses."],
  ["Completion Time (CT)","Waktu proses selesai dieksekusi."],
  ["Turnaround Time (TAT)","Total waktu proses berada di sistem. TAT = CT − AT."],
  ["Waiting Time (WT)","Lama proses menunggu. WT = TAT − BT."]
];
const WARNA = ["#4f5bd5","#0b7f6a","#c2410c","#8a4fc8","#be3768","#1d6fb8","#5b7a12","#96650a"];
const $ = id => document.getElementById(id);
let data = [], terakhir = null;

// Membulatkan angka agar tidak muncul 0.30000000004
const f = x => +x.toFixed(2);
// Mengamankan teks dari pengguna sebelum dimasukkan ke HTML
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

// ===== NAVIGASI =====
function show(page){
  document.querySelectorAll("section").forEach(s => s.classList.toggle("on", s.id === page));
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.page === page));
  if(page === "banding") bandingkan();
}
document.querySelectorAll("nav button").forEach(b => b.onclick = () => show(b.dataset.page));

// ===== INPUT DATA =====
function muat(){
  const k = KASUS[$("kasus").value];
  $("algo").value = k.a;
  $("cerita").textContent = "Studi kasus: " + k.c;
  data = k.d.map(([at,bt], i) => ({nama:"P"+(i+1), at, bt}));
  gambarInput(); bersih();
}
function gambarInput(){
  $("input").innerHTML = data.map((p,i) => `<tr>
    <td><input value="${esc(p.nama)}" aria-label="Nama" oninput="ubah(${i},'nama',this.value)"></td>
    <td><input type="number" min="0" step="any" value="${p.at}" aria-label="AT" oninput="ubah(${i},'at',this.value)"></td>
    <td><input type="number" min="0" step="any" value="${p.bt}" aria-label="BT" oninput="ubah(${i},'bt',this.value)"></td>
    <td><button onclick="hapus(${i})">Hapus</button></td></tr>`).join("");
}
// Hasil lama dihapus setiap data berubah supaya tidak menyesatkan
function bersih(){ $("hasil").innerHTML = ""; $("err").textContent = ""; terakhir = null; }
function ubah(i,key,v){ data[i][key] = key === "nama" ? v : (v === "" ? NaN : Number(v)); bersih(); }
function hapus(i){ data.splice(i,1); gambarInput(); bersih(); }
function tambah(){
  let n = 1; while(data.some(p => p.nama === "P"+n)) n++;
  data.push({nama:"P"+n, at:0, bt:1}); gambarInput(); bersih();
}
function validasi(){
  if(!data.length) return "Tambahkan minimal satu proses.";
  const nama = data.map(p => p.nama.trim());
  if(nama.includes("") || new Set(nama).size !== nama.length) return "Nama proses wajib diisi dan tidak boleh sama.";
  if(data.some(p => !Number.isFinite(p.at) || p.at < 0)) return "AT harus berupa angka 0 atau lebih.";
  if(data.some(p => !Number.isFinite(p.bt) || p.bt <= 0)) return "BT harus berupa angka lebih besar dari 0.";
  return "";
}

// ===== ALGORITMA (Non-Preemptive) =====
function hitung(algo){
  const sisa = data.map((p,i) => ({...p, i, warna:WARNA[i % WARNA.length]}));
  const blok = [], langkah = [], hasil = [];
  let t = 0, busy = 0, idle = 0;
  while(sisa.length){
    // Proses yang sudah tiba pada waktu t
    const siap = sisa.filter(p => p.at <= t);
    if(!siap.length){
      // Tidak ada proses siap: CPU idle sampai kedatangan berikutnya
      const next = Math.min(...sisa.map(p => p.at));
      blok.push({nama:"IDLE", mulai:t, akhir:next, warna:"#7a8699"});
      langkah.push(`Waktu ${f(t)}–${f(next)}: CPU idle karena belum ada proses yang tiba. Proses berikutnya baru datang pada waktu ${f(next)}.`);
      idle += next - t; t = next; continue;
    }
    // FCFS: AT terkecil. SJF: BT terkecil. Jika sama: AT, lalu urutan input
    siap.sort((a,b) => (algo === "SJF" ? a.bt - b.bt : 0) || a.at - b.at || a.i - b.i);
    const p = siap[0];
    const antre = siap.map(x => `${esc(x.nama)} (AT ${x.at}, BT ${x.bt})`).join(", ");
    const alasan = algo === "SJF" ? "BT terpendek di antara proses yang sudah tiba" : "kedatangan paling awal";
    const mulai = t; t += p.bt; busy += p.bt;
    langkah.push(`Waktu ${f(mulai)}: antrean berisi ${antre}. <b>${esc(p.nama)}</b> dipilih karena ${alasan} (jika seri, dilihat AT lalu urutan input). Selesai pada waktu ${f(t)}.`);
    blok.push({nama:p.nama, mulai, akhir:t, warna:p.warna});
    hasil.push({...p, ct:t, tat:t - p.at, wt:t - p.at - p.bt});
    sisa.splice(sisa.indexOf(p), 1);
  }
  const rata = k => hasil.reduce((s,p) => s + p[k], 0) / hasil.length;
  return {algo, blok, langkah, urutan:hasil.map(p => p.nama), hasil:[...hasil].sort((a,b) => a.i - b.i),
    avgTat:rata("tat"), avgWt:rata("wt"), busy, idle, util:busy / t * 100};
}

// ===== TAMPILAN HASIL =====
// Lebar blok sebanding dengan durasinya
const gantt = r => `<div class="scroll"><div class="gantt">${r.blok.map(b => `<div class="blk" style="flex:${b.akhir-b.mulai} 0 0">
  <div style="background:${b.warna}">${esc(b.nama)}</div><small><span>${f(b.mulai)}</span><span>${f(b.akhir)}</span></small></div>`).join("")}</div></div>`;
const kartu = (judul, isi) => `<div class="card"><h2>${judul}</h2>${isi}</div>`;
const tertinggi = (r,k) => {
  const max = Math.max(...r.hasil.map(p => p[k]));
  return r.hasil.filter(p => p[k] === max).map(p => esc(p.nama)).join(", ") + ` (${f(max)})`;
};
// Kesimpulan diambil hanya dari angka hasil perhitungan
function simpulan(a,b){
  const cek = (k,label) => Math.abs(a[k]-b[k]) < 1e-9 ? `${label} sama (${f(a[k])}).`
    : `${label}: ${a[k] < b[k] ? "FCFS" : "SJF"} lebih rendah (FCFS ${f(a[k])}, SJF ${f(b[k])}).`;
  return `<ul><li>${cek("avgWt","Rata-rata WT")}</li><li>${cek("avgTat","Rata-rata TAT")}</li>
    <li>CPU Utilization: FCFS ${f(a.util)}%, SJF ${f(b.util)}%.</li></ul>`;
}
function jalankan(){
  const e = validasi(); bersih();
  if(e){ $("err").textContent = e; return; }
  const r = terakhir = hitung($("algo").value);
  $("hasil").innerHTML =
    kartu("Gantt Chart " + r.algo, gantt(r)) +
    kartu("Langkah simulasi", `<ol>${r.langkah.map(x => `<li>${x}</li>`).join("")}</ol>`) +
    kartu("Tabel hasil", `<div class="scroll"><table><tr><th>Proses</th><th>AT</th><th>BT</th><th>CT</th><th>TAT</th><th>WT</th></tr>
      ${r.hasil.map(p => `<tr><td>${esc(p.nama)}</td><td>${p.at}</td><td>${p.bt}</td><td>${f(p.ct)}</td><td>${f(p.tat)}</td><td>${f(p.wt)}</td></tr>`).join("")}</table></div>`) +
    `<div class="grid">${[["Rata-rata TAT",f(r.avgTat)],["Rata-rata WT",f(r.avgWt)],["CPU Busy",f(r.busy)],["CPU Idle",f(r.idle)],["CPU Utilization",f(r.util)+"%"]]
      .map(([l,v]) => `<div class="card">${l}<strong>${v}</strong></div>`).join("")}</div>` +
    kartu("Analisis hasil", `<p>Urutan eksekusi: ${r.urutan.map(esc).join(" → ")}.<br>WT tertinggi: ${tertinggi(r,"wt")}.<br>TAT tertinggi: ${tertinggi(r,"tat")}.<br>Total CPU Idle: ${f(r.idle)} satuan waktu. Utilization dihitung dari waktu 0.</p>
      <b>Perbandingan pada data yang sama</b>${simpulan(hitung("FCFS"), hitung("SJF"))}`) +
    `<div class="row noprint"><button onclick="unduh()">Unduh CSV</button><button onclick="window.print()">Cetak laporan</button></div>`;
  $("hasil").scrollIntoView(); // gulir otomatis ke hasil
}
function bandingkan(){
  const e = validasi();
  if(e){ $("isiBanding").innerHTML = `<p class="err">${e}</p>`; return; }
  const a = hitung("FCFS"), b = hitung("SJF");
  const baris = (l,k,u="") => `<tr><td>${l}</td><td>${f(a[k])}${u}</td><td>${f(b[k])}${u}</td></tr>`;
  const beda = a.avgWt - b.avgWt;
  const juara = Math.abs(beda) < 1e-9 ? "Rata-rata WT keduanya sama, jadi tidak ada yang lebih unggul pada metrik ini."
    : `Berdasarkan rata-rata WT, ${beda > 0 ? "SJF" : "FCFS"} lebih baik untuk data ini.`;
  $("isiBanding").innerHTML =
    kartu("Metrik", `<table><tr><th>Metrik</th><th>FCFS</th><th>SJF</th></tr>${baris("Average WT","avgWt")}${baris("Average TAT","avgTat")}${baris("CPU Utilization","util","%")}</table>`) +
    kartu("Gantt Chart FCFS", gantt(a)) + kartu("Gantt Chart SJF", gantt(b)) +
    kartu("Kesimpulan", `<b>${juara}</b>${simpulan(a,b)}`);
}
// ===== UNDUH CSV =====
function unduh(){
  const r = terakhir;
  // Tanda kutip dan awalan ' mencegah CSV rusak atau terbaca sebagai rumus
  const teks = s => `"${(/^[=+\-@]/.test(s) ? "'" : "") + s.replace(/"/g,'""')}"`;
  const rows = [["Algoritma",r.algo],["Proses","AT","BT","CT","TAT","WT"],
    ...r.hasil.map(p => [teks(p.nama),p.at,p.bt,f(p.ct),f(p.tat),f(p.wt)]),
    ["Rata-rata TAT",f(r.avgTat)],["Rata-rata WT",f(r.avgWt)],["CPU Busy",f(r.busy)],["CPU Idle",f(r.idle)],["CPU Utilization (%)",f(r.util)]];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(x => x.join(",")).join("\n")], {type:"text/csv"}));
  a.download = "hasil-simulasi.csv"; a.click();
}

// ===== INISIALISASI =====
$("isiMateri").innerHTML = MATERI.map(([j,i]) => kartu(j,i)).join("");
$("kasus").innerHTML = KASUS.map((k,i) => `<option value="${i}">Simulasi ${k.n}</option>`).join("");
muat();
