Mini Architecture Decision Record (ADR)

Judul
Pemilihan Algoritma Linear Search dan Binary Search pada Aplikasi GameSearch.

1. Context (Konteks)

Aplikasi GameSearch dibuat untuk membantu pengguna mencari informasi video game berdasarkan nama game menggunakan dataset Video Game Sales. Aplikasi menyediakan dua algoritma pencarian, yaitu Linear Search dan Binary Search.

Linear Search melakukan pencarian secara berurutan dari elemen pertama hingga data ditemukan. Sementara itu, Binary Search membagi area pencarian menjadi dua bagian dan membutuhkan data yang sudah terurut berdasarkan nama game.

 2. Decision (Keputusan)

Pemilihan algoritma dilakukan berdasarkan kondisi data dan jumlah pencarian.

- Linear Search digunakan ketika data belum terurut atau jumlah pencarian masih sedikit, karena tidak memerlukan proses pengurutan terlebih dahulu.
- Binary Search digunakan ketika data sudah terurut dan pencarian dilakukan berulang kali, karena jumlah perbandingannya lebih sedikit dibandingkan Linear Search.

Pengurutan data untuk Binary Search menggunakan algoritma Merge Sort.

 3. Rationale (Alasan)

Berdasarkan hasil pengujian aplikasi, jumlah rata-rata perbandingan Linear Search meningkat seiring bertambahnya ukuran dataset. Pada 1.000 data, Linear Search membutuhkan rata-rata 500,50 perbandingan.

Sementara itu, Binary Search hanya membutuhkan rata-rata 8,99 perbandingan pada ukuran dataset yang sama.

Namun, Binary Search memiliki biaya tambahan untuk proses pengurutan data. Oleh karena itu, untuk pencarian satu kali pada data yang belum terurut, Linear Search masih dapat menjadi pilihan yang cukup efisien. Jika pencarian dilakukan berulang kali, biaya pengurutan Binary Search dapat dimanfaatkan untuk pencarian berikutnya.

4. Consequences (Konsekuensi)

- Linear Search lebih sederhana karena tidak membutuhkan pengurutan data.
- Binary Search memiliki jumlah perbandingan lebih sedikit, terutama pada dataset berukuran besar.
- Binary Search membutuhkan waktu tambahan untuk proses pengurutan menggunakan Merge Sort.
- Pemilihan algoritma perlu mempertimbangkan ukuran dataset, kondisi data, dan frekuensi pencarian.

 5. Kesimpulan

Linear Search cukup digunakan untuk pencarian sederhana atau ketika data belum terurut dan jumlah pencarian sedikit. Binary Search lebih unggul untuk pencarian berulang pada data yang sudah terurut karena memiliki kompleksitas pencarian O(log n), meskipun membutuhkan biaya pengurutan di awal sebesar O(n log n).