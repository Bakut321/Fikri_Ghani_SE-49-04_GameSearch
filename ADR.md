# Mini Architecture Decision Record (ADR)

## Judul

Pemilihan Algoritma Linear Search dan Binary Search pada Aplikasi GameSearch.

## 1. Konteks

GameSearch membantu analis bisnis publisher game mencari data penjualan sebuah judul berdasarkan `Name`. Dataset Video Game Sales berisi 16.598 baris dengan 11.493 nama judul unik. Aplikasi menyediakan dua algoritma pencarian lewat Strategy Pattern:

- **Linear Search (iteratif):** memeriksa data satu per satu, tidak membutuhkan data terurut. Kompleksitas O(n).
- **Binary Search (rekursif):** membagi area pencarian dua bagian, tetapi membutuhkan data terurut menurut `Name`. Pengurutan memakai Merge Sort buatan sendiri, O(n log n). Kompleksitas pencarian O(log n).

Pertanyaan keputusan: **kapan Linear Search cukup dan kapan Binary Search lebih unggul**, dengan mempertimbangkan biaya pengurutan di depan?

## 2. Keputusan

Kedua algoritma tetap disediakan dan dapat dipilih tanpa mengubah kode pemanggil (Strategy Pattern). Aturan pemilihan:

1. **Pencarian sesekali** (jumlah pencarian di bawah titik impas): gunakan **Linear Search**. Tidak ada biaya persiapan.
2. **Pencarian berulang pada data yang tidak berubah** (jumlah pencarian di atas titik impas): gunakan **Binary Search**. Data diurutkan **satu kali**, hasilnya disimpan (cache) dan dipakai ulang untuk pencarian berikutnya. Di aplikasi, cache ini dipakai pada pencarian manual (Total Time pencarian berikutnya tidak lagi memasukkan biaya sorting), sedangkan benchmark tetap mengukur biaya sorting penuh agar perbandingannya adil.
3. Titik impas untuk dataset ini sekitar **440 pencarian**: hasil pengukuran pada n = 11.493 adalah **443 pencarian** (pengujian pada n = 5.000, 10.000, dan 11.493 menghasilkan titik impas 337–443 pencarian). Pada ukuran data penuh (n = 11.493), Binary Search mulai lebih menguntungkan setelah jumlah pencarian melewati sekitar 443 kali. Nilai titik impas berbeda untuk ukuran data lain (lihat tabel pada bagian 4).
4. Bila data sering berubah sehingga harus diurutkan ulang, gunakan Linear Search kecuali jumlah pencarian di antara dua perubahan sangat besar.

## 3. Alternatif yang Dipertimbangkan

| Alternatif | Kelebihan | Alasan tidak dipilih |
|---|---|---|
| Hanya Linear Search | Sederhana, tanpa persiapan | Waktu per pencarian tumbuh O(n). Pada n = 11.493 sekitar 10,3 µs (Average) dan 18,8 µs (Worst) per pencarian, dan terus bertambah untuk pencarian berulang. |
| Hanya Binary Search, mengurutkan ulang di setiap pencarian | Waktu pencarian kecil | Setiap pencarian membayar Merge Sort (4,4 ms pada n = 11.493), jauh lebih mahal daripada Linear Search. |
| Hash map (kunci nama judul) | O(1) rata-rata per pencarian | Di luar pasangan algoritma yang ditetapkan soal. Dicatat sebagai pengembangan lanjutan. |
| **Dua strategi + cache hasil sorting (dipilih)** | Mengikuti pasangan algoritma soal, biaya sorting dibagi banyak pencarian | Membutuhkan penyimpanan salinan data terurut di memori. |

## 4. Alasan (Berdasarkan Hasil Pengujian)

Seluruh angka berasal dari benchmark aplikasi (median, 9 ukuran data, 3 skenario).

**Waktu per pencarian, Average Case:**

| n | Linear (µs) | Binary (µs) | Linear ÷ Binary |
|---:|---:|---:|---:|
| 1.000 | 1,109 | 0,166 | 6,7× |
| 5.000 | 5,225 | 0,280 | 18,6× |
| 11.493 | 10,250 | 0,370 | 27,7× |

**Rata-rata jumlah perbandingan per pencarian:** pada n = 1.000, Linear 500,50 kali dan Binary 8,99 kali. Pada n = 11.493, Linear 5.747 kali dan Binary 12,58 kali. Pada Worst Case, Linear 11.493 kali berbanding Binary 14 kali.

**Biaya pengurutan dan titik impas.** Merge Sort membutuhkan 0,209 ms (n = 1.000), 1,662 ms (n = 5.000), dan 4,375 ms (n = 11.493). Titik impas dihitung dari Average Case, karena kedua algoritma memakai kumpulan target yang sama:

```text
q* = waktu_sort / (waktu_linear_per_pencarian − waktu_binary_per_pencarian)
```

| n | Sorting (ms) | Titik impas q* (pencarian) |
|---:|---:|---:|
| 1.000 | 0,2086 | 222 |
| 5.000 | 1,6625 | 337 |
| 10.000 | 3,5625 | 396 |
| 11.493 | 4,3750 | 443 |

Contoh: 1.000 pencarian pada n = 11.493 membutuhkan sekitar 10,3 ms dengan Linear Search, tetapi sekitar 4,7 ms dengan Binary Search (4,375 ms sorting + 0,370 ms pencarian). Sebaliknya, untuk beberapa pencarian saja Linear Search jauh lebih murah karena tidak membayar sorting 4,4 ms.

Berdasarkan hasil pengujian, titik impas meningkat bertahap seiring bertambahnya ukuran data (222 pada n = 1.000 menjadi 443 pada n = 11.493, naik sekitar 2×). Hal ini berkaitan dengan biaya sorting yang ikut naik, tetapi diimbangi oleh penghematan waktu per pencarian yang juga membesar pada data yang lebih besar. Nilainya dipengaruhi konstanta implementasi dan hasil pengukuran, sehingga tidak disimpulkan sebagai rumus pasti.

## 5. Konsekuensi

**Positif**
- Linear Search sederhana dan tanpa persiapan, ideal untuk pencarian sesekali.
- Binary Search sangat cepat per pencarian pada data besar (hingga 28× pada Average dan 88× pada Worst di n = 11.493) dan jumlah perbandingannya hanya sekitar log₂ n. Angka ini adalah waktu pencarian **setelah** data terurut. Biaya pengurutan dihitung terpisah (bagian 4).
- Strategy Pattern membuat algoritma lain mudah ditambahkan.

**Negatif**
- Binary Search membutuhkan Merge Sort di depan dan memori tambahan O(n) untuk salinan data terurut, serta stack rekursi O(log n).
- Cache hasil sorting hanya valid selama data tidak berubah. Bila data berubah, cache harus dibatalkan dan data diurutkan ulang.
- Pada Best Case Linear Search sedikit lebih cepat (sekitar 17 ns berbanding 22 ns pada n = 11.493) karena Binary Search punya overhead rekursi.

## 6. Asumsi dan Batasan

- Titik impas berlaku bila **hasil pengurutan dipakai ulang** dan pola pencarian mirip target yang tersebar merata (Average Case).
- Waktu diukur di satu komputer dan satu browser (Microsoft Edge). Pada dua run yang dibandingkan, waktu pencarian berbeda sekitar −12% sampai +34% dan titik impas pada n = 11.493 adalah 407 dan 443 (lihat README 9.3, poin 5). Pada n kecil (≤ 700) titik impas bergeser antara sekitar 140 dan 225 pada kedua run karena selisih waktu sangat kecil, sehingga nilai pada n besar lebih dapat dipercaya.
- Perbandingan Worst Case memakai sedikit target yang diulang-ulang, sehingga waktu Binary Search pada skenario itu kemungkinan lebih optimistis daripada kondisi nyata (efek cache, lihat README bagian 9.3). Angka Average Case lebih representatif.
- Aplikasi memakai satu record per judul (kemunculan pertama, yaitu penjualan global tertinggi). Platform lain dan game berbeda berjudul sama (mis. *Need for Speed: Most Wanted* 2005 dan 2012) tidak ditampilkan terpisah.

## 7. Pengembangan Lanjutan

- Menampilkan **semua record** untuk satu judul dengan Binary Search yang mencari batas bawah dan batas atas (*lower bound* dan *upper bound*).
- Membedakan game berjudul sama memakai kolom `Year` atau `Platform`. Kolom `Year` memiliki nilai `N/A` pada sebagian baris, sehingga nilai kosong harus ditangani.
- Membandingkan dengan hash map untuk pencarian berulang.

## 8. Kesimpulan

Linear Search cukup untuk pencarian sesekali atau data yang sering berubah. Binary Search lebih unggul untuk pencarian berulang pada data yang jarang berubah, karena biaya Merge Sort di depan (O(n log n)) tertutup setelah sekitar 440 pencarian pada dataset ini, dan setiap pencarian berikutnya hanya O(log n).
