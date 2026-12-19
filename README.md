GameSearch – Analisis Perbandingan Linear Search dan Binary Search


1. Deskripsi Proyek

GameSearch merupakan aplikasi berbasis web yang dibuat untuk membandingkan kinerja algoritma Linear Search dan Binary Search dalam mencari data video game berdasarkan nama game.

Aplikasi ini menggunakan dataset Video Game Sales (`vgsales.csv`) yang berisi informasi mengenai berbagai video game. Pengguna dapat memilih algoritma pencarian, menentukan jumlah data yang digunakan, memasukkan nama game, serta melihat hasil pencarian dan perbandingan kinerja kedua algoritma.

Proyek ini dibuat sebagai bagian dari Tugas Besar mata kuliah Analisis Kompleksitas Algoritma (AKA).



2. Identitas Kelompok

Fikri Al Idris (103022500073)
Ghani Dhianova (103022530034)



3. Studi Kasus

Fitur Pencarian Game (Dashboard Internal Publisher Game)

Studi kasus yang digunakan adalah fitur pencarian game pada dashboard internal publisher game. Fitur ini membantu pengguna menemukan informasi video game berdasarkan nama game yang tersimpan dalam dataset.

Untuk menyelesaikan permasalahan tersebut, digunakan dua algoritma pencarian, yaitu:

1. Linear Search (Iteratif): Melakukan pencarian dengan memeriksa data satu per satu dari awal hingga data ditemukan atau seluruh data selesai diperiksa.
2. Binary Search (Rekursif): Melakukan pencarian dengan membagi area pencarian menjadi dua bagian secara berulang. Algoritma ini membutuhkan data yang sudah terurut berdasarkan nama game.



4. Dataset

Dataset yang digunakan adalah Video Game Sales dengan nama file `vgsales.csv`.

Beberapa atribut yang digunakan dalam aplikasi:

| Atribut | Keterangan |
|---|---|
| Name | Nama video game |
| Genre | Genre atau jenis permainan |
| Platform | Platform tempat game dimainkan |
| Global_Sales | Total penjualan global |

Dataset diproses berdasarkan atribut `Name` sebagai kunci pencarian. Data dengan nama game yang sama diseleksi agar pencarian tidak menghasilkan data dengan nama yang ambigu.



5. Algoritma yang Digunakan

A. Linear Search (Iteratif)

Linear Search memeriksa setiap elemen secara berurutan hingga menemukan nama game yang dicari.

Kompleksitas waktu:
- Best Case: O(1)
- Average Case: O(n)
- Worst Case: O(n)

B. Binary Search (Rekursif)

Binary Search membandingkan nama game yang dicari dengan elemen tengah dari data yang sudah diurutkan. Jika belum ditemukan, pencarian dilanjutkan pada salah satu bagian data.

Sebelum pencarian dilakukan, data diurutkan berdasarkan nama game menggunakan algoritma Merge Sort.

Kompleksitas waktu:
- Best Case: O(1)
- Average Case: O(log n)
- Worst Case: O(log n)

C. Merge Sort

Merge Sort digunakan untuk mengurutkan data berdasarkan nama game sebelum Binary Search dijalankan.

Kompleksitas waktu Merge Sort adalah O(n log n).



6. Fitur Aplikasi

GameSearch memiliki beberapa fitur utama:

1. Pencarian Game  
   Pengguna dapat mencari video game berdasarkan nama.

2. Pemilihan Algoritma  
   Pengguna dapat memilih Linear Search atau Binary Search.

3. Pemilihan Ukuran Dataset  
   Pengguna dapat menentukan jumlah data yang digunakan, yaitu 100, 200, 300, 500, 700, atau 1.000 data.

4. Informasi Hasil Pencarian  
   Aplikasi menampilkan status pencarian, jumlah perbandingan, waktu pencarian, waktu pengurutan, dan total waktu.

5. Benchmark Algoritma  
   Aplikasi melakukan pengujian terhadap kedua algoritma menggunakan skenario Best Case, Average Case, dan Worst Case.

6. Tabel Hasil Benchmark  
   Hasil pengujian ditampilkan dalam tabel agar kinerja kedua algoritma dapat dibandingkan.

7. Grafik Perbandingan  
   Aplikasi menampilkan grafik waktu pencarian berdasarkan ukuran dataset dan skenario pengujian.




7. Metode Pengujian

Pengujian dilakukan dengan menggunakan enam ukuran dataset:

- 100 data
- 200 data
- 300 data
- 500 data
- 700 data
- 1.000 data

Setiap ukuran dataset diuji menggunakan tiga skenario:

- Best Case: Kondisi ketika elemen ditemukan dengan jumlah perbandingan paling sedikit.
- Average Case: Kondisi yang menggambarkan rata-rata proses pencarian.
- Worst Case: Kondisi ketika pencarian membutuhkan jumlah perbandingan paling banyak untuk menemukan elemen.

Kedua algoritma diuji pada seluruh ukuran dataset dan skenario tersebut. Dengan demikian, terdapat 36 hasil pengujian dari kombinasi 6 ukuran dataset, 3 skenario, dan 2 algoritma.

Waktu pengurutan menggunakan Merge Sort juga diperhitungkan secara terpisah untuk Binary Search.



8. Hasil dan Analisis Benchmark

Berdasarkan hasil pengujian Average Case, diperoleh rata-rata jumlah perbandingan sebagai berikut:

| Ukuran Data | Linear Search | Binary Search |
|---:|---:|---:|
| 100 | 50,50 | 5,80 |
| 200 | 100,50 | 6,75 |
| 300 | 150,50 | 7,33 |
| 500 | 250,50 | 8,00 |
| 700 | 350,50 | 8,55 |
| 1.000 | 500,50 | 8,99 |

Analisis:

Berdasarkan tabel tersebut, jumlah perbandingan Linear Search meningkat seiring bertambahnya ukuran dataset. Hal ini terjadi karena Linear Search memeriksa data secara berurutan.

Sementara itu, Binary Search memiliki jumlah perbandingan yang lebih sedikit karena setiap langkah pencarian membagi area pencarian menjadi dua bagian. Pada ukuran dataset 1.000 data, Linear Search memiliki rata-rata 500,50 perbandingan, sedangkan Binary Search hanya 8,99 perbandingan.

Namun, Binary Search membutuhkan proses pengurutan data terlebih dahulu menggunakan Merge Sort. Oleh karena itu, waktu pengurutan perlu diperhitungkan ketika membandingkan total waktu kedua algoritma.



9. Perbandingan Kompleksitas Algoritma

| Algoritma | Best Case | Average Case | Worst Case |
|---|---|---|---|
| Linear Search | O(1) | O(n) | O(n) |
| Binary Search | O(1) | O(log n) | O(log n) |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) |



10. Penerapan Strategy Pattern

Aplikasi GameSearch menerapkan **Strategy Pattern** untuk mengatur pemilihan algoritma pencarian.

Setiap algoritma memiliki strategi masing-masing dengan operasi persiapan data dan pencarian. Pengguna dapat memilih algoritma melalui antarmuka aplikasi tanpa perlu mengubah proses utama aplikasi.

Penerapan ini membuat kode lebih terstruktur dan memudahkan penambahan algoritma pencarian lain pada pengembangan berikutnya.



11. Teknologi yang Digunakan

- HTML – Membuat struktur halaman aplikasi.
- CSS – Mengatur tampilan dan desain antarmuka.
- JavaScript – Mengimplementasikan algoritma dan logika aplikasi.
- Chart.js – Menampilkan grafik hasil benchmark.
- Merge Sort – Mengurutkan data sebelum Binary Search.
- Strategy Pattern – Mengatur pemilihan strategi algoritma pencarian.



12. Cara Menjalankan Aplikasi

Berikut langkah-langkah untuk menjalankan GameSearch:

1. Pastikan seluruh file proyek berada dalam satu folder.
2. Buka folder proyek menggunakan Visual Studio Code.
3. Pastikan file `vgsales.csv` berada di folder yang sama dengan `index.html`.
4. Pasang ekstensi Live Server jika belum tersedia.
5. Klik kanan pada file `index.html`.
6. Pilih **Open with Live Server**.
7. Aplikasi GameSearch akan terbuka melalui browser.

Struktur folder proyek:

Fikri_Ghani_SE-49-04_GameSearch/
│
├── README.md
├── ADR.md
│
├── src/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── vgsales.csv
│
└── screenshots/
    ├── Tampilan utama.png
    ├── Linear search.png
    ├── Binary search.png
    ├── Benchmark.png
    ├── Grafik Average Case.png
    ├── Grafik Best Case.png
    └── Grafik Worst Case.png



13. Kesimpulan

Berdasarkan implementasi dan pengujian yang telah dilakukan, Linear Search dan Binary Search memiliki kelebihan serta kekurangan masing-masing.

Linear Search lebih sederhana dan tidak membutuhkan proses pengurutan data. Namun, jumlah perbandingannya meningkat seiring bertambahnya jumlah data.

Binary Search memiliki jumlah perbandingan yang lebih sedikit dan lebih efisien untuk pencarian pada data berukuran besar. Akan tetapi, algoritma ini membutuhkan data yang sudah terurut terlebih dahulu.

Dengan demikian, pemilihan algoritma perlu mempertimbangkan kondisi data, ukuran dataset, dan frekuensi pencarian. Untuk pencarian berulang pada data yang sudah terurut, Binary Search menjadi pilihan yang lebih efisien.



14. Dokumentasi

![Tampilan Utama](<Tampilan utama.png>)
![Linear search](<Linear search.png>)
![Grafik Worst Case](<Grafik Worst Case.png>)
![Grafik Best Case](<Grafik Best Case.png>)
![Grafik Average Case](<Grafik Average Case.png>)
![Binary search](<Binary search.png>)
![Benchmark](Benchmark.png)



15. Mini Architecture Decision Record (ADR)

Dokumen keputusan pemilihan algoritma dapat dilihat pada file `ADR.md` yang terdapat di dalam folder proyek.