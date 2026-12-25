# GameSearch (Fitur Pencarian Game)

## Perbandingan Linear Search (Iteratif) dan Binary Search (Rekursif) pada Dashboard Internal Publisher Game

Tugas Besar Analisis Kompleksitas Algoritma (CAK2BAB2) · Semester Ganjil 2026/2027

---

## Daftar Isi
1. [Anggota Kelompok](#1-anggota-kelompok)
2. [Deskripsi Studi Kasus](#2-deskripsi-studi-kasus)
3. [Deskripsi Algoritma dan Relevansinya](#3-deskripsi-algoritma-dan-relevansinya)
4. [Cara Menjalankan Aplikasi](#4-cara-menjalankan-aplikasi)
5. [Screenshot Aplikasi](#5-screenshot-aplikasi)
6. [Metode Pengujian](#6-metode-pengujian)
7. [Hasil Pengujian dan Grafik Running Time](#7-hasil-pengujian-dan-grafik-running-time)
8. [Tabel Kelas Kompleksitas](#8-tabel-kelas-kompleksitas)
9. [Analisis Perbandingan](#9-analisis-perbandingan)
10. [Mini ADR](#10-mini-architecture-decision-record-adr)
11. [Kesimpulan](#11-kesimpulan)
12. [Referensi](#12-referensi)

---

## 1. Anggota Kelompok

| NIM | Nama Lengkap |
|---|---|
| 103022500073 | Fikri Al Idris |
| 103022530034 | Ghani Dhianova |

Program Studi: SE · Kelas: SE-49-04 · Nomor soal Bank Referensi: **13**

---

## 2. Deskripsi Studi Kasus

**Fitur Pencarian Game (Dashboard Internal Publisher Game).**

> *"Sebagai analis bisnis publisher game, saya ingin mencari game berdasarkan Name dari 16.598 game, sehingga saya bisa memverifikasi data penjualan sebuah judul game dengan cepat."*
>
> *(Catatan: 16.598 adalah jumlah baris data penjualan, bukan jumlah judul. Jumlah judul unik adalah 11.493, lihat penjelasan di bawah.)*

Seorang analis bisnis di publisher game perlu memeriksa data penjualan sebuah judul dengan cepat. **GameSearch** menyediakan pencarian berdasarkan nama game dengan dua algoritma yang dapat dipilih pengguna, lalu menampilkan hasil, jumlah perbandingan, dan waktu eksekusi.

### Dataset

| Item | Keterangan |
|---|---|
| Sumber | Video Game Sales, Kaggle (`gregorut/videogamesales`) |
| File | `src/vgsales.csv` |
| Jumlah baris | 16.598 |
| Judul yang muncul lebih dari satu kali | 2.775 |
| Nama judul unik | 11.493 |
| Kunci pencarian | `Name` |
| Kolom yang ditampilkan | `Name`, `Platform`, `Genre`, `Publisher`, `Global_Sales` |

### Penanganan nama game duplikat

Dataset memiliki 16.598 baris, tetapi satu judul dapat muncul beberapa kali karena dicatat per platform: 2.775 judul muncul lebih dari satu kali, sehingga jumlah nama judul unik adalah 11.493 (selisih 5.105 baris).

Agar kedua algoritma menggunakan kumpulan record dan kunci pencarian yang sama, serta hasilnya dapat dibandingkan secara adil, aplikasi memakai satu record untuk setiap judul (nama dibandingkan dalam huruf kecil). Dataset asli terurut menurun menurut `Global_Sales`, sehingga kemunculan pertama setiap judul adalah record dengan penjualan global tertinggi. Hal ini sudah diperiksa pada seluruh 2.775 judul duplikat.

Alur data:

1. Dataset asli terurut menurun menurut `Global_Sales`.
2. Aplikasi mengambil kemunculan pertama setiap judul, menghasilkan 11.493 nama judul unik.
3. Linear Search memakai data unik tersebut tanpa mengubah urutannya.
4. Binary Search terlebih dahulu mengurutkan data menurut `Name` dengan Merge Sort.

Konsekuensinya, platform lain dan game berbeda yang berjudul sama (mis. *Need for Speed: Most Wanted* versi 2005 dan 2012) tidak ditampilkan secara terpisah. Pengembangan lanjutan dapat menampilkan semua record untuk satu judul.

### Persiapan data uji

Data uji berasal dari dataset asli. Untuk ukuran *n*, diambil *n* judul unik secara sistematis (interval `11.493 / n`). Ukuran terbesar yang diuji adalah 11.493 (seluruh judul unik), sehingga bootstrap atau duplikasi data tidak diperlukan.

---

## 3. Deskripsi Algoritma dan Relevansinya

### 3.1 Linear Search (Iteratif)

Memeriksa elemen satu per satu dari indeks pertama sampai nama ditemukan atau data habis.

```text
LinearSearch(A, target):
    for i = 0 .. n-1:
        if A[i].Name == target: return i
    return tidak ditemukan
```

### 3.2 Binary Search (Rekursif)

Membandingkan target dengan elemen tengah data yang **sudah terurut** menurut `Name`, lalu melanjutkan ke setengah kiri atau kanan secara rekursif.

```text
BinarySearch(A, target, lo, hi):
    if lo > hi: return tidak ditemukan
    mid = (lo + hi) / 2
    if A[mid].Name == target: return mid
    if target < A[mid].Name: return BinarySearch(A, target, lo, mid-1)
    return BinarySearch(A, target, mid+1, hi)
```

### 3.3 Merge Sort (pendukung Binary Search)

Fungsi sort bawaan dilarang, sehingga data diurutkan dengan **Merge Sort** buatan sendiri (rekursif, membandingkan `Name` huruf kecil). Waktu pengurutan diukur **terpisah** dari waktu pencarian.

### 3.4 Relevansi dengan studi kasus

- Pencarian di dashboard publisher berbasis **satu kunci**, yaitu nama judul, sehingga pencarian berurutan dan pencarian biner sama-sama bisa dipakai.
- Linear Search tidak butuh persiapan, cocok untuk pencarian sesekali atau data yang sering berubah.
- Daftar game relatif **statis**, sedangkan analis mencari berulang kali. Data cukup diurutkan satu kali, lalu setiap pencarian berikutnya hanya butuh O(log n). Itu menjadikan Binary Search relevan.
- Keduanya dibandingkan agar terlihat kapan biaya pengurutan di depan sudah tertutup oleh penghematan waktu per pencarian (lihat bagian 9 dan ADR).

### 3.5 Strategy Pattern

Kedua algoritma diakses lewat kontrak yang sama (`SearchStrategy`): `prepare(data)` dan `search(data, target)`. Pengguna memilih algoritma lewat dropdown tanpa mengubah kode pemanggil.

| Strategi | `prepare` | `search` |
|---|---|---|
| `LinearSearchStrategy` | mengembalikan data apa adanya | Linear Search iteratif |
| `BinarySearchStrategy` | Merge Sort menurut `Name` | Binary Search rekursif |

Setiap pencarian mengembalikan `found`, `data`, dan `steps` (jumlah perbandingan), lalu ditampilkan di antarmuka.

---

## 4. Cara Menjalankan Aplikasi

**Kebutuhan:** browser modern (Edge/Chrome/Firefox) dan **koneksi internet**, karena Chart.js (versi 4.4.1) dan font dimuat dari CDN.

**Struktur folder:**

```text
Fikri_Ghani_SE-49-04_GameSearch/
├── README.md
├── ADR.md
├── src/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── vgsales.csv
└── screenshots/
```

**Opsi A, Live Server (VS Code):**
1. Buka folder proyek di Visual Studio Code.
2. Pasang ekstensi **Live Server**.
3. Klik kanan `src/index.html`, lalu pilih **Open with Live Server**.

**Opsi B, Python:**
```bash
cd src
python -m http.server 8000
```
Lalu buka `http://localhost:8000`.

> Aplikasi harus dijalankan lewat server lokal, bukan dengan membuka `index.html` langsung, karena `vgsales.csv` dimuat dengan `fetch`.

Saat halaman terbuka, status di bagian atas menampilkan jumlah data dan hasil uji kebenaran otomatis (kedua algoritma harus menemukan record yang sama untuk semua judul, dan sama-sama gagal untuk nama yang tidak ada).

---

## 5. Screenshot Aplikasi

**Tampilan utama**

![Tampilan utama](screenshots/01_Tampilan_Utama.png)

Cuplikan bagian atas halaman: header dengan status dataset, bagian pencarian, dan bagian benchmark (tabel masih kosong sebelum pengujian dijalankan). Di bawahnya terdapat bagian grafik dan tabel kompleksitas teoretis. Status di header menampilkan 16.598 baris, 11.493 nama unik, dan hasil uji kebenaran (lulus).

**Pencarian dengan Linear Search**

![Linear Search](screenshots/02_Linear_Search.png)

Pencarian "Wii Sports" pada 1.000 data dengan Linear Search. Game berada di indeks pertama sehingga ditemukan dengan 1 perbandingan, dan sorting time bernilai 0 karena Linear Search tidak memerlukan pengurutan.

**Pencarian dengan Binary Search**

![Binary Search](screenshots/03_Binary_Search.png)

Pencarian yang sama dengan Binary Search. Game ditemukan dengan 6 perbandingan setelah data diurutkan menurut nama (pada gambar, sorting time sekitar 0,205 ms dan searching time 0,000065 ms). Sorting time ditampilkan terpisah dari searching time, dan Total Time adalah jumlah keduanya pada pencarian pertama. Pada pencarian berikutnya untuk data yang sama, data terurut diambil dari cache sehingga sorting tidak dihitung lagi.

**Pencarian tidak ditemukan**

![Tidak ditemukan](screenshots/04_Tidak_Ditemukan.png)

Nama yang tidak ada di dataset menghasilkan status "Tidak ditemukan". Pada gambar (n = 100), Linear Search memeriksa seluruh data sehingga memerlukan 100 perbandingan. Pada kasus yang sama, Binary Search berhenti setelah paling banyak sekitar log₂ n perbandingan (lihat bagian 9.1).

**Tabel hasil benchmark**

![Benchmark](screenshots/05_Tabel_Benchmark.png)

Cuplikan 24 baris pertama (n = 100 sampai 500) dari tabel hasil benchmark. Seluruh tabel memuat 54 hasil (9 ukuran data × 3 skenario × 2 algoritma) dengan kolom jumlah perbandingan, waktu sorting, waktu searching, total, dan titik impas (hanya pada baris Binary Search skenario Average Case). Seluruh hasil disajikan pada bagian 7. Tabel ini dan ketiga grafik di bawahnya berasal dari satu kali pengujian yang sama.

**Grafik Best Case**

![Grafik Best Case](screenshots/06_Grafik_Best_Case.png)

Grafik waktu pencarian pada Best Case. Kedua algoritma hanya memerlukan 1 perbandingan di semua ukuran data, sehingga kompleksitasnya O(1) dan waktunya sangat kecil. Sumbu Y dalam milidetik (ms), sehingga 1,5E-5 ms setara 15 nanodetik.

**Grafik Average Case**

![Grafik Average Case](screenshots/07_Grafik_Average_Case.png)

Grafik waktu pencarian pada Average Case. Waktu Linear Search meningkat seiring bertambahnya ukuran data sesuai O(n), sedangkan Binary Search hanya naik sedikit sesuai O(log n). Garis putus-putus menunjukkan bentuk pertumbuhan menurut teori. Sumbu Y dalam milidetik (ms). Pada n = 11.493, Linear Search sekitar 0,0103 ms (10,3 µs) dan Binary Search sekitar 0,0004 ms (0,37 µs).

**Grafik Worst Case**

![Grafik Worst Case](screenshots/08_Grafik_Worst_Case.png)

Grafik waktu pencarian pada Worst Case. Linear Search memeriksa seluruh data sehingga waktunya paling besar, sedangkan Binary Search tetap rendah karena ruang pencarian dibagi dua pada setiap langkah. Pada n = 11.493, Linear Search sekitar 0,0188 ms (18,8 µs) dan Binary Search sekitar 0,0002 ms (0,21 µs). Waktu Binary Search pada skenario ini kemungkinan lebih optimistis daripada kondisi nyata (lihat 9.3, poin 2).

---

## 6. Metode Pengujian

| Parameter | Nilai |
|---|---|
| Ukuran data (n) | 100, 200, 300, 500, 700, 1.000, 5.000, 10.000, 11.493 |
| Skenario | Best, Average, Worst |
| Jumlah hasil | 9 × 3 × 2 = 54 |
| Timer | `performance.now()` |
| Yang diukur | Hanya eksekusi pencarian dan eksekusi sorting. Pemuatan data dan render tampilan tidak diukur. |
| Teknik pengukuran | Pencarian (dan sorting) dijalankan berulang dalam satu batch sampai total waktu ≥ 20 ms, lalu dibagi jumlah ulangan. Diulang 5 putaran, hasil = **median**. Sebelumnya dilakukan pemanasan (warm-up). |
| Perlakuan Linear dan Binary | Diukur dengan fungsi pengukuran yang sama. |
| Lingkungan | Browser Microsoft Edge. Prosesor Intel Core Ultra 7 155H (3,80 GHz), RAM 16 GB, Windows 11 |

Operasi pencarian hanya memakan puluhan hingga ratusan nanodetik, jauh di bawah resolusi timer browser. Karena itu pencarian dijalankan dalam batch dan hasilnya dibagi jumlah pencarian.

**Definisi perbandingan.** Satu perbandingan dihitung sebagai satu pemeriksaan elemen terhadap nama yang dicari (hasilnya sama, lebih kecil, atau lebih besar). Definisi ini berlaku sama untuk Linear Search dan Binary Search, sehingga pada Worst Case Binary Search bernilai ⌊log₂ n⌋ + 1.

**Sumber data hasil.** Tabel pada bagian 7 dan grafik pada bagian 5 dan 7 berasal dari satu kali pengujian (tombol "Jalankan Semua Pengujian") pada komputer di atas. Pengujian dijalankan beberapa kali dan angka waktunya berbeda antar-jalankan (lihat 9.3, poin 5), sedangkan jumlah perbandingan selalu sama.

### Definisi skenario dan alasannya

| Skenario | Linear Search | Binary Search | Alasan |
|---|---|---|---|
| **Best** | Target di indeks pertama (1 perbandingan) | Target tepat di elemen tengah, yang diperiksa pertama (1 perbandingan) | Kondisi dengan jumlah perbandingan paling sedikit pada masing-masing algoritma. |
| **Average** | 500 target yang tersebar merata dari seluruh data, sama untuk kedua algoritma | Sama | Mewakili pencarian judul yang ada di posisi acak. Kedua algoritma memakai target yang sama sehingga adil. |
| **Worst** | Target di indeks terakhir (n perbandingan) | Target yang membutuhkan perbandingan terbanyak (hingga 100 target bernilai maksimum, dirotasi) | Kondisi dengan jumlah perbandingan paling banyak. Beberapa target dirotasi agar pengukuran tidak bergantung pada satu jalur pencarian yang sama. |

Jumlah perbandingan rata-rata pada Average Case dihitung dari **seluruh** nama pada sampel, sedangkan waktunya diukur dari 500 target.

---

## 7. Hasil Pengujian dan Grafik Running Time

Waktu pada tabel adalah median waktu **satu** pencarian, dalam mikrodetik (µs; 1 ms = 1.000 µs). Sumbu Y pada grafik memakai milidetik (ms), sehingga 0,010 ms pada grafik sama dengan 10 µs pada tabel. Jumlah perbandingan identik pada setiap pengulangan pengujian, sedangkan waktu berbeda antar-jalankan karena faktor lingkungan (lihat 9.3, poin 5).

### 7.1 Average Case

| n | Perbandingan Linear | Perbandingan Binary | Waktu Linear (µs) | Waktu Binary (µs) | Linear ÷ Binary |
|---:|---:|---:|---:|---:|---:|
| 100 | 50,50 | 5,80 | 0,129 | 0,078 | 1,6× |
| 200 | 100,50 | 6,76 | 0,202 | 0,093 | 2,2× |
| 300 | 150,50 | 7,33 | 0,299 | 0,099 | 3,0× |
| 500 | 250,50 | 8,00 | 0,553 | 0,124 | 4,5× |
| 700 | 350,50 | 8,55 | 0,744 | 0,149 | 5,0× |
| 1.000 | 500,50 | 8,99 | 1,109 | 0,166 | 6,7× |
| 5.000 | 2.500,50 | 11,36 | 5,225 | 0,280 | 18,6× |
| 10.000 | 5.000,50 | 12,36 | 9,450 | 0,439 | 21,5× |
| 11.493 | 5.747,00 | 12,58 | 10,250 | 0,370 | 27,7× |

![Grafik Average Case](screenshots/07_Grafik_Average_Case.png)

Garis Linear Search naik hampir lurus mengikuti n, sedangkan Binary Search hampir mendatar. Pada n = 100 keduanya hampir setara (Linear 1,6× lebih lambat), tetapi pada n = 11.493 Linear Search 27,7× lebih lambat. Garis putus-putus adalah kurva teori O(n) dan O(log n) yang diskalakan ke hasil ukur pada n terbesar (bukan waktu absolut).

### 7.2 Worst Case

| n | Perbandingan Linear | Perbandingan Binary | Waktu Linear (µs) | Waktu Binary (µs) | Linear ÷ Binary |
|---:|---:|---:|---:|---:|---:|
| 100 | 100,00 | 7,00 | 0,159 | 0,098 | 1,6× |
| 200 | 200,00 | 8,00 | 0,398 | 0,108 | 3,7× |
| 300 | 300,00 | 9,00 | 0,552 | 0,124 | 4,5× |
| 500 | 500,00 | 9,00 | 0,919 | 0,122 | 7,5× |
| 700 | 700,00 | 10,00 | 1,318 | 0,137 | 9,6× |
| 1.000 | 1.000,00 | 10,00 | 1,935 | 0,143 | 13,5× |
| 5.000 | 5.000,00 | 13,00 | 9,717 | 0,187 | 52,1× |
| 10.000 | 10.000,00 | 14,00 | 16,846 | 0,211 | 79,9× |
| 11.493 | 11.493,00 | 14,00 | 18,848 | 0,214 | 88,1× |

![Grafik Worst Case](screenshots/08_Grafik_Worst_Case.png)

Pada Worst Case jarak kedua algoritma paling lebar: Linear Search memeriksa seluruh data (n perbandingan), sedangkan Binary Search hanya sekitar log₂ n (14 perbandingan pada n = 11.493). Pada n = 11.493 Linear Search 88,1× lebih lambat. Angka ini kemungkinan lebih optimistis bagi Binary Search karena target Worst Case yang diulang-ulang (lihat 9.3, poin 2).

### 7.3 Best Case

| n | Perbandingan (Linear / Binary) | Waktu Linear (µs) | Waktu Binary (µs) |
|---:|:---:|---:|---:|
| 100 | 1 / 1 | 0,014 | 0,019 |
| 200 | 1 / 1 | 0,016 | 0,022 |
| 300 | 1 / 1 | 0,016 | 0,020 |
| 500 | 1 / 1 | 0,016 | 0,020 |
| 700 | 1 / 1 | 0,016 | 0,025 |
| 1.000 | 1 / 1 | 0,015 | 0,027 |
| 5.000 | 1 / 1 | 0,016 | 0,021 |
| 10.000 | 1 / 1 | 0,016 | 0,021 |
| 11.493 | 1 / 1 | 0,017 | 0,022 |

![Grafik Best Case](screenshots/06_Grafik_Best_Case.png)

Pada Best Case kedua algoritma hanya melakukan 1 perbandingan dan waktunya konstan terhadap n: sekitar 14–17 nanodetik untuk Linear dan 19–27 nanodetik untuk Binary. Linear Search sedikit lebih cepat karena tidak ada overhead pemanggilan rekursif dan perhitungan indeks tengah.

### 7.4 Waktu pengurutan (Merge Sort untuk Binary Search)

| n | Waktu Merge Sort (ms) | Waktu Merge Sort (µs) |
|---:|---:|---:|
| 100 | 0,0089 | 8,9 |
| 200 | 0,0187 | 18,7 |
| 300 | 0,0303 | 30,3 |
| 500 | 0,0707 | 70,7 |
| 700 | 0,1305 | 130,5 |
| 1.000 | 0,2086 | 208,6 |
| 5.000 | 1,6625 | 1.662,5 |
| 10.000 | 3,5625 | 3.562,5 |
| 11.493 | 4,3750 | 4.375,0 |

Linear Search tidak memerlukan pengurutan (waktu sorting = 0).

---

## 8. Tabel Kelas Kompleksitas

| Algoritma | Best Case | Average Case | Worst Case | Ruang |
|---|---|---|---|---|
| Linear Search (iteratif) | O(1) | O(n) | O(n) | O(1) |
| Binary Search (rekursif) | O(1) | O(log n) | O(log n) | O(log n) (stack rekursi) |
| Merge Sort (rekursif) | O(n log n) | O(n log n) | O(n log n) | O(n) |

### Penurunan

**Linear Search.** Perulangan paling banyak *n* kali dengan kerja konstan per iterasi: T(n) = c·n = O(n). Jika target ada dan setiap posisi sama mungkin, rata-rata perbandingannya (n+1)/2 = O(n).

**Binary Search (rekursif).** Setiap pemanggilan melakukan kerja konstan lalu memanggil dirinya pada setengah data:

```text
T(n) = T(n/2) + O(1),  T(1) = O(1)
```

Dengan Teorema Master (a = 1, b = 2, f(n) = O(1) = Θ(n^(log₂1))) diperoleh T(n) = Θ(log n). Jumlah perbandingan maksimum adalah ⌊log₂ n⌋ + 1 (14 pada n = 11.493). Kedalaman rekursi paling banyak satu tingkat lebih dalam (pemanggilan terakhir yang menghentikan rekursi saat nama tidak ditemukan), sehingga tidak ada risiko melewati batas stack.

**Merge Sort.**

```text
T(n) = 2T(n/2) + O(n)  →  T(n) = O(n log n)
```

**Total biaya untuk q pencarian:** Linear O(q·n); Binary O(n log n + q log n).

---

## 9. Analisis Perbandingan

### 9.1 Jumlah perbandingan sesuai teori

Jumlah perbandingan hasil pengujian mengikuti teori dengan sangat dekat:

- Linear Search, Average Case: tepat (n+1)/2, misalnya 500,50 pada n = 1.000 dan 5.747 pada n = 11.493. Kemiringan log-log jumlah perbandingan terhadap n adalah 0,998 (teori: 1).
- Linear Search, Worst Case: tepat n.
- Binary Search, Average Case: 8,99 pada n = 1.000 dan 12,58 pada n = 11.493, mendekati log₂ n − 1 (8,97 dan 12,49).
- Binary Search, Worst Case: 7 pada n = 100 sampai 14 pada n = 11.493, sesuai ⌊log₂ n⌋ + 1.
- Best Case: 1 perbandingan untuk keduanya, berapa pun n.

### 9.2 Waktu eksekusi sesuai teori

- **Linear Search O(n).** Kemiringan log-log waktu terhadap n adalah 0,96 (Average) dan 0,99 (Worst), mendekati 1 yang berarti waktu tumbuh sebanding dengan n. Biaya per perbandingan relatif kecil dan stabil (sekitar 1,6–2,6 ns). Saat n naik sekitar 115× (100 → 11.493), waktu Average naik sekitar 80×.
- **Binary Search O(log n).** Pada Worst Case kemiringan log-log hanya 0,17, mendekati pertumbuhan log₂ n pada rentang yang sama (sekitar 0,14). Waktu naik hanya sekitar 2× (0,098 µs → 0,214 µs) saat n naik 115×.
- **Best Case O(1).** Waktu konstan (kemiringan log-log 0,03 untuk Linear dan 0,01 untuk Binary, mendekati 0), tidak bergantung pada n.

### 9.3 Penyimpangan dari teori dan penjelasannya

1. **Binary Search Average Case tumbuh lebih cepat dari log n.** Kemiringan waktunya 0,36, lebih besar daripada kemiringan perbandingannya (0,16). Biaya per perbandingan naik dari sekitar 13,5 ns (n = 100) menjadi sekitar 29 ns (n = 11.493). Penyebab yang paling mungkin adalah efek cache dan prediksi cabang: pada data yang lebih besar, lompatan antar-elemen lebih jauh dan sering melewati cache, serta 500 target berbeda membuat pola cabang sulit diprediksi.
2. **Worst Case Binary tampak lebih cepat daripada Average Case** (0,214 µs berbanding 0,370 µs pada n = 11.493), padahal perbandingannya lebih banyak (14 berbanding 12,58). Penjelasan yang paling masuk akal adalah efek pengukuran: Worst Case memakai hanya sedikit target yang diulang-ulang, sehingga elemen yang diakses kemungkinan besar selalu ada di cache dan jalur pencariannya lebih mudah diprediksi CPU. Ini dugaan yang konsisten dengan data, bukan sesuatu yang dibuktikan langsung oleh pengujian. Karena itu waktu Worst dan Average **tidak bisa dibandingkan langsung** untuk Binary Search; yang valid adalah membandingkan Linear dan Binary dalam skenario yang sama.
3. **Merge Sort sedikit di atas O(n log n) ideal.** Kemiringan waktu sorting 1,33 (n log n ideal pada rentang ini sekitar 1,14, sedangkan O(n²) akan 2). Waktu per n·log₂ n naik dari sekitar 13 ns menjadi sekitar 28 ns. Implementasi membuat larik baru pada setiap pemisahan dan penggabungan (`slice`, `concat`), sehingga ada beban alokasi memori dan garbage collection. Pertumbuhannya tetap jauh dari kuadratik: n naik 115× dan waktu naik sekitar 490×, sedangkan O(n²) akan naik sekitar 13.000×.
4. **Best Case: Linear sedikit lebih cepat.** Keduanya O(1), tetapi Binary Search memiliki overhead pemanggilan fungsi rekursif dan perhitungan indeks tengah.
5. **Variasi antar-jalankan.** Pengujian dijalankan beberapa kali. Pada dua run yang dibandingkan (run sebelumnya dan run yang dipakai pada tabel ini), waktu pencarian berbeda sekitar −12% sampai +34% dan waktu sorting sekitar −2% sampai +16%. Rasio Linear ÷ Binary pada Average Case n = 11.493 adalah 28,1× dan 27,7×, sedangkan titik impasnya 407 dan 443 pencarian. Pada satu percobaan lain, waktu absolut bahkan sampai sekitar 2× lebih lambat (kemungkinan karena kondisi daya atau beban CPU saat itu, penyebab pastinya tidak diselidiki). Penyebab variasi secara umum adalah penjadwalan CPU, optimasi JIT, dan garbage collection, sedangkan jumlah perbandingan selalu sama. Karena itu analisis berfokus pada tren dan selisih orde besar, bukan angka waktu tunggal.

### 9.4 Biaya pengurutan dan titik impas

Binary Search harus membayar Merge Sort di depan. Binary Search (sorting sekali + q pencarian) lebih cepat daripada Linear Search (q pencarian) bila:

```text
q > q* = waktu_sort / (waktu_linear_per_pencarian − waktu_binary_per_pencarian)
```

Dihitung dari Average Case (kedua algoritma memakai target yang sama):

| n | Sorting (ms) | Linear per query (µs) | Binary per query (µs) | Titik impas (query) |
|---:|---:|---:|---:|---:|
| 100 | 0,0089 | 0,129 | 0,078 | 177 |
| 200 | 0,0187 | 0,202 | 0,093 | 171 |
| 300 | 0,0303 | 0,299 | 0,099 | 151 |
| 500 | 0,0707 | 0,553 | 0,124 | 165 |
| 700 | 0,1305 | 0,744 | 0,149 | 220 |
| 1.000 | 0,2086 | 1,109 | 0,166 | 222 |
| 5.000 | 1,6625 | 5,225 | 0,280 | 337 |
| 10.000 | 3,5625 | 9,450 | 0,439 | 396 |
| 11.493 | 4,3750 | 10,250 | 0,370 | 443 |

- Pada ukuran data 5.000, 10.000, dan 11.493, titik impas berkisar **337–443 pencarian**. Pada n = 11.493, sorting 4,375 ms tertutup setelah sekitar 443 pencarian.
- Titik impas meningkat bertahap seiring bertambahnya ukuran data (222 pada n = 1.000 menjadi 443 pada n = 11.493, naik sekitar 2×). Hal ini berkaitan dengan biaya sorting yang ikut naik, tetapi diimbangi oleh penghematan waktu per pencarian yang juga membesar. Nilainya dipengaruhi konstanta implementasi dan hasil pengukuran, sehingga tidak disimpulkan sebagai rumus pasti.
- Pada n kecil (≤ 700) nilainya bergeser antara sekitar 150 dan 220 (pada run sebelumnya antara 141 dan 225) karena selisih waktu keduanya hanya sepersepuluh mikrodetik sehingga rentan noise; nilai pada n besar lebih dapat dipercaya.
- Contoh: untuk 1.000 pencarian pada n = 11.493, Linear Search membutuhkan sekitar 10,3 ms, sedangkan Binary Search (sorting + pencarian) sekitar 4,7 ms.

Asumsi: hasil pengurutan dipakai ulang (data tidak berubah) dan pola pencarian mirip target yang tersebar merata.

### 9.5 Ringkasan

Hasil empiris sesuai teori: Linear Search tumbuh linear (O(n)), Binary Search tumbuh logaritmik (O(log n)), dan Best Case konstan. Binary Search jauh lebih cepat per pencarian pada data besar (hingga 28× pada Average dan 88× pada Worst di n = 11.493; angka Worst kemungkinan lebih optimistis, lihat 9.3), tetapi membutuhkan pengurutan di depan yang baru tertutup setelah sekitar 440 pencarian pada data seukuran dataset ini.

---

## 10. Mini Architecture Decision Record (ADR)

**Ringkasan keputusan:** Linear Search dipakai untuk pencarian sesekali. Binary Search (dengan data terurut yang disimpan dan dipakai ulang) dipakai bila jumlah pencarian melebihi titik impas, sekitar 440 pencarian untuk data seukuran dataset ini.

Dokumen lengkap: [`ADR.md`](ADR.md)

---

## 11. Kesimpulan

GameSearch membandingkan Linear Search (iteratif) dan Binary Search (rekursif) pada 11.493 judul game dalam tiga skenario dan sembilan ukuran data. Hasil pengujian sesuai teori: jumlah perbandingan Linear Search mengikuti (n+1)/2 pada Average Case dan n pada Worst Case, sedangkan Binary Search mengikuti kurang lebih log₂ n.

Pada data terbesar, Binary Search 28× lebih cepat pada Average Case dan 88× pada Worst Case (angka Worst kemungkinan lebih optimistis, lihat 9.3), tetapi membutuhkan Merge Sort sebesar 4,4 ms di depan. Biaya itu tertutup setelah sekitar 440 pencarian. Untuk dashboard publisher dengan pencarian berulang pada daftar game yang jarang berubah, Binary Search dengan hasil pengurutan yang disimpan adalah pilihan yang lebih efisien. Untuk pencarian sesekali, Linear Search sudah cukup dan lebih sederhana.

---

## 12. Referensi

1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). The MIT Press.
2. Sedgewick, R., & Wayne, K. (2011). *Algorithms* (4th ed.). Addison-Wesley.
3. Gregorut. (n.d.). *Video Game Sales Dataset*. Kaggle. https://www.kaggle.com/datasets/gregorut/videogamesales
4. Mozilla. (n.d.). *Performance.now()*. MDN Web Docs. https://developer.mozilla.org/en-US/docs/Web/API/Performance/now
5. Chart.js. (n.d.). *Chart.js Documentation*. https://www.chartjs.org/docs/
6. Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley.
