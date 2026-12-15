
/*
==================================================
 GAMESEARCH
 Linear Search vs Binary Search
 Strategy Pattern
==================================================
*/


// ==========================================
// 1. VARIABEL GLOBAL
// ==========================================

let rawData = [];
let myChart = null;

const DATA_SIZES = [100, 200, 300, 500, 700, 1000];

const REPETITIONS = 100;
const AVERAGE_REPETITIONS = 20;

let benchmarkResults = [];


// ==========================================
// 2. MEMBACA DATASET SAAT HALAMAN DIBUKA
// ==========================================

window.onload = async function () {

    const status = document.getElementById('datasetStatus');

    try {

        const response = await fetch('vgsales.csv');

        if (!response.ok) {
            throw new Error('File vgsales.csv tidak ditemukan.');
        }

        const csvText = await response.text();

        rawData = parseCSV(csvText);

        if (rawData.length === 0) {
            throw new Error('Dataset tidak memiliki data valid.');
        }

        status.textContent =
            'Dataset berhasil dimuat: ' + rawData.length + ' data';

        console.log('Jumlah data:', rawData.length);

    } catch (error) {

        status.textContent = 'Gagal memuat dataset';

        console.error(error);

        alert(
            'Gagal memuat vgsales.csv. Pastikan file berada ' +
            'di folder proyek dan jalankan menggunakan Live Server.'
        );
    }
};


// ==========================================
// 3. MEMBACA FILE CSV
// ==========================================

function parseCSV(text) {

    const rows = [];

    let row = [];
    let field = '';
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {

        const char = text[i];

        if (char === '"') {

            if (insideQuotes && text[i + 1] === '"') {

                field += '"';
                i++;

            } else {

                insideQuotes = !insideQuotes;
            }

        } else if (char === ',' && !insideQuotes) {

            row.push(field);
            field = '';

        } else if (
            (char === '\n' || char === '\r') &&
            !insideQuotes
        ) {

            if (char === '\r' && text[i + 1] === '\n') {
                i++;
            }

            row.push(field);
            rows.push(row);

            row = [];
            field = '';

        } else {

            field += char;
        }
    }

    if (field.length > 0 || row.length > 0) {

        row.push(field);
        rows.push(row);
    }

    if (rows.length < 2) {
        return [];
    }

    const headers = rows[0].map(header =>
        header.trim().replace(/^\uFEFF/, '')
    );

    const nameIdx = headers.indexOf('Name');
    const genreIdx = headers.indexOf('Genre');
    const platformIdx = headers.indexOf('Platform');
    const salesIdx = headers.indexOf('Global_Sales');

    if (nameIdx === -1) {
        throw new Error('Kolom Name tidak ditemukan.');
    }

    const data = [];

    for (let i = 1; i < rows.length; i++) {

        const cols = rows[i];

        if (!cols[nameIdx] || !cols[nameIdx].trim()) {
            continue;
        }

        data.push({

            Name: cols[nameIdx].trim(),

            Genre: genreIdx === -1
                ? '-'
                : cols[genreIdx],

            Platform: platformIdx === -1
                ? '-'
                : cols[platformIdx],

            Global_Sales: salesIdx === -1
                ? '-'
                : cols[salesIdx]

        });
    }

    return data;
}


// ==========================================
// 4. MENGAMBIL SAMPEL DATA
// ==========================================

function getSample(data, size) {

    // Menghilangkan nama game yang duplikat
    const uniqueData = [];

    const usedNames = new Set();

    data.forEach(item => {

        const name = item.Name.toLowerCase();

        if (!usedNames.has(name)) {

            usedNames.add(name);
            uniqueData.push(item);
        }
    });

    if (size > uniqueData.length) {

        throw new Error(
            'Jumlah nama game unik tidak mencukupi untuk ' +
            size + ' data.'
        );
    }

    // Pengambilan sampel secara sistematis
    const sample = [];

    const interval = uniqueData.length / size;

    for (let i = 0; i < size; i++) {

        const index = Math.floor(i * interval);

        sample.push(uniqueData[index]);
    }

    return sample;
}


// ==========================================
// 5. LINEAR SEARCH - ITERATIF
// ==========================================

function linearSearch(arr, target) {

    let comparisons = 0;

    const searchTarget = target.toLowerCase();

    for (let i = 0; i < arr.length; i++) {

        comparisons++;

        if (
            arr[i].Name.toLowerCase() === searchTarget
        ) {

            return {
                found: true,
                data: arr[i],
                steps: comparisons
            };
        }
    }

    return {
        found: false,
        data: null,
        steps: comparisons
    };
}


// ==========================================
// 6. BINARY SEARCH - REKURSIF
// ==========================================

function binarySearchRecursive(
    arr,
    target,
    left,
    right,
    comparisons = 0
) {

    if (left > right) {

        return {
            found: false,
            data: null,
            steps: comparisons
        };
    }

    const mid = Math.floor((left + right) / 2);

    comparisons++;

    const midName = arr[mid].Name.toLowerCase();

    const searchTarget = target.toLowerCase();

    if (midName === searchTarget) {

        return {
            found: true,
            data: arr[mid],
            steps: comparisons
        };
    }

    if (searchTarget < midName) {

        return binarySearchRecursive(
            arr,
            target,
            left,
            mid - 1,
            comparisons
        );
    }

    return binarySearchRecursive(
        arr,
        target,
        mid + 1,
        right,
        comparisons
    );
}


// ==========================================
// 7. MERGE SORT
// ==========================================

function mergeSort(arr) {

    if (arr.length <= 1) {
        return arr;
    }

    const mid = Math.floor(arr.length / 2);

    const left = mergeSort(arr.slice(0, mid));

    const right = mergeSort(arr.slice(mid));

    return merge(left, right);
}


// ==========================================
// 8. MERGE
// ==========================================

function merge(left, right) {

    const result = [];

    let i = 0;
    let j = 0;

    while (i < left.length && j < right.length) {

        if (
            left[i].Name.toLowerCase() <=
            right[j].Name.toLowerCase()
        ) {

            result.push(left[i]);
            i++;

        } else {

            result.push(right[j]);
            j++;
        }
    }

    return result
        .concat(left.slice(i))
        .concat(right.slice(j));
}


// ==========================================
// 9. STRATEGY PATTERN
// ==========================================


// Strategi pertama: Linear Search

class LinearSearchStrategy {

    prepare(data) {

        // Linear Search tidak membutuhkan pengurutan
        return data;
    }

    search(data, target) {

        return linearSearch(data, target);
    }
}


// Strategi kedua: Binary Search

class BinarySearchStrategy {

    prepare(data) {

        // Binary Search membutuhkan data terurut
        return mergeSort([...data]);
    }

    search(sortedData, target) {

        return binarySearchRecursive(
            sortedData,
            target,
            0,
            sortedData.length - 1
        );
    }
}


// ==========================================
// 10. PEMILIHAN STRATEGI
// ==========================================

const searchStrategies = {

    linear: new LinearSearchStrategy(),

    binary: new BinarySearchStrategy()

};


function getStrategy(algorithm) {

    const strategy = searchStrategies[algorithm];

    if (!strategy) {

        throw new Error(
            'Strategi pencarian tidak ditemukan: ' + algorithm
        );
    }

    return strategy;
}


// ==========================================
// 11. MENGUKUR WAKTU PERSIAPAN DATA
// ==========================================

function prepareWithTime(strategy, data) {

    const startTime = performance.now();

    const preparedData = strategy.prepare(data);

    const endTime = performance.now();

    return {

        data: preparedData,

        time: endTime - startTime
    };
}


// ==========================================
// 12. MENGUKUR WAKTU PENCARIAN
// ==========================================

function measureSearch(
    searchFunction,
    repetitions = REPETITIONS
) {

    let result;

    // Warm-up
    for (let i = 0; i < 10; i++) {

        searchFunction();
    }

    const startTime = performance.now();

    for (let i = 0; i < repetitions; i++) {

        result = searchFunction();
    }

    const endTime = performance.now();

    return {

        result: result,

        time: (endTime - startTime) / repetitions
    };
}


// ==========================================
// 13. MENGUKUR RATA-RATA WAKTU PENCARIAN
// ==========================================

function measureAverageSearch(
    strategy,
    preparedData,
    targets
) {

    // Warm-up
    targets.forEach(target => {

        strategy.search(preparedData, target);
    });

    const startTime = performance.now();

    for (let r = 0; r < AVERAGE_REPETITIONS; r++) {

        targets.forEach(target => {

            strategy.search(preparedData, target);
        });
    }

    const endTime = performance.now();

    return (
        (endTime - startTime) /
        (AVERAGE_REPETITIONS * targets.length)
    );
}


// ==========================================
// 14. MENGHITUNG RATA-RATA PERBANDINGAN
// ==========================================

function getAverageComparisons(
    data,
    preparedData,
    strategy
) {

    let totalComparisons = 0;

    if (strategy instanceof LinearSearchStrategy) {

        // Rata-rata Linear Search:
        // (1 + 2 + ... + n) / n

        return (data.length + 1) / 2;
    }

    // Rata-rata Binary Search berdasarkan seluruh target
    data.forEach(item => {

        const result = strategy.search(
            preparedData,
            item.Name
        );

        totalComparisons += result.steps;
    });

    return totalComparisons / data.length;
}


// ==========================================
// 15. MENENTUKAN BEST, AVERAGE, WORST CASE
// ==========================================

function getScenarios(data, preparedData, strategy) {

    const size = data.length;

    // Best Case Linear: elemen pertama
    const bestLinearTarget = data[0].Name;

    // Best Case Binary: elemen tengah pertama yang diperiksa
    const bestBinaryTarget =
        preparedData[Math.floor((size - 1) / 2)].Name;

    // Worst Case Linear: elemen terakhir
    const worstLinearTarget = data[size - 1].Name;

    // Mencari target Binary dengan pemeriksaan terbanyak
    let worstBinaryTarget = preparedData[0].Name;

    let maxComparisons = 0;

    preparedData.forEach(item => {

        const result = strategy.search(
            preparedData,
            item.Name
        );

        if (result.steps > maxComparisons) {

            maxComparisons = result.steps;

            worstBinaryTarget = item.Name;
        }
    });

    return [

        {
            name: 'Best Case',

            linearTarget: bestLinearTarget,

            binaryTarget: bestBinaryTarget
        },

        {
            name: 'Average Case',

            linearTarget: null,

            binaryTarget: null
        },

        {
            name: 'Worst Case',

            linearTarget: worstLinearTarget,

            binaryTarget: worstBinaryTarget
        }

    ];
}


// ==========================================
// 16. BENCHMARK SATU ALGORITMA
// ==========================================

function benchmarkAlgorithm(
    data,
    preparedData,
    target,
    strategy,
    scenario,
    sortingTime
) {

    let comparisons;

    // Average Case
    if (scenario === 'Average Case') {

        const targets = data.map(item => item.Name);

        const averageTime = measureAverageSearch(
            strategy,
            preparedData,
            targets
        );

        const averageComparisons = getAverageComparisons(
            data,
            preparedData,
            strategy
        );

        return {

            comparisons: averageComparisons,

            sortingTime: sortingTime,

            searchingTime: averageTime,

            totalTime: sortingTime + averageTime
        };
    }

    // Best Case dan Worst Case
    const measurement = measureSearch(() => {

        return strategy.search(
            preparedData,
            target
        );
    });

    comparisons = measurement.result.steps;

    return {

        comparisons: comparisons,

        sortingTime: sortingTime,

        searchingTime: measurement.time,

        totalTime: sortingTime + measurement.time
    };
}


// ==========================================
// 17. PENGUJIAN OTOMATIS
// ==========================================

function jalankanPengujianOtomatis() {

    if (rawData.length === 0) {

        alert('Dataset belum berhasil dimuat.');

        return;
    }

    const button = document.getElementById('benchmarkButton');

    button.disabled = true;

    button.textContent = 'Sedang Menguji...';

    document.getElementById('benchmarkStatus').textContent =
        'Pengujian sedang berlangsung.';

    setTimeout(() => {

        try {

            benchmarkResults = [];

            DATA_SIZES.forEach(size => {

                // Mengambil sampel dataset
                const data = getSample(rawData, size);

                // Mengambil kedua strategi
                const linearStrategy = getStrategy('linear');

                const binaryStrategy = getStrategy('binary');

                // Persiapan data Linear Search
                const linearPrepared = prepareWithTime(
                    linearStrategy,
                    data
                );

                // Persiapan data Binary Search
                const binaryPrepared = prepareWithTime(
                    binaryStrategy,
                    data
                );

                // Menentukan skenario
                const scenarios = getScenarios(
                    data,
                    binaryPrepared.data,
                    binaryStrategy
                );

                scenarios.forEach(scenario => {

                    // Benchmark Linear Search
                    const linearResult = benchmarkAlgorithm(
                        data,
                        linearPrepared.data,
                        scenario.linearTarget,
                        linearStrategy,
                        scenario.name,
                        linearPrepared.time
                    );

                    // Benchmark Binary Search
                    const binaryResult = benchmarkAlgorithm(
                        data,
                        binaryPrepared.data,
                        scenario.binaryTarget,
                        binaryStrategy,
                        scenario.name,
                        binaryPrepared.time
                    );

                    // Menyimpan hasil Linear Search
                    benchmarkResults.push({

                        size: size,

                        scenario: scenario.name,

                        algorithm: 'Linear Search',

                        ...linearResult
                    });

                    // Menyimpan hasil Binary Search
                    benchmarkResults.push({

                        size: size,

                        scenario: scenario.name,

                        algorithm: 'Binary Search',

                        ...binaryResult
                    });

                });
            });

            tampilkanTabelBenchmark();

            perbaruiGrafik();

            document.getElementById('benchmarkStatus').textContent =
                'Pengujian selesai: ' +
                benchmarkResults.length +
                ' hasil berhasil dibuat.';

        } catch (error) {

            console.error(error);

            alert('Pengujian gagal: ' + error.message);

        } finally {

            button.disabled = false;

            button.textContent = '▶ Jalankan Semua Pengujian';
        }

    }, 50);
}


// ==========================================
// 18. PENCARIAN MANUAL
// ==========================================

function jalankanPencarian() {

    if (rawData.length === 0) {

        alert('Dataset belum berhasil dimuat.');

        return;
    }

    const size = parseInt(
        document.getElementById('dataSize').value
    );

    const algorithm =
        document.getElementById('algoChoice').value;

    const target =
        document.getElementById('searchInput').value.trim();

    if (target === '') {

        alert('Masukkan nama game terlebih dahulu.');

        return;
    }

    const data = getSample(rawData, size);

    // Mengambil strategi berdasarkan pilihan pengguna
    const strategy = getStrategy(algorithm);

    // Menyiapkan data sesuai strategi
    const preparation = prepareWithTime(
        strategy,
        data
    );

    // Mengukur pencarian
    const measurement = measureSearch(() => {

        return strategy.search(
            preparation.data,
            target
        );
    });

    tampilkanHasil(
        measurement.result,
        measurement.time,
        preparation.time,
        target
    );
}


// ==========================================
// 19. MENAMPILKAN HASIL PENCARIAN
// ==========================================

function tampilkanHasil(
    result,
    searchTime,
    sortingTime,
    target
) {

    document.getElementById('resultArea').style.display = 'block';

    document.getElementById('statusText').textContent =
        result.found ? 'Ditemukan' : 'Tidak ditemukan';

    document.getElementById('stepsText').textContent =
        result.steps;

    document.getElementById('timeText').textContent =
        searchTime.toFixed(6);

    document.getElementById('sortTimeText').textContent =
        sortingTime.toFixed(6);

    document.getElementById('totalTimeText').textContent =
        (sortingTime + searchTime).toFixed(6);

    const detail = document.getElementById('gameDetail');

    detail.innerHTML = '';

    if (result.found) {

        const table = document.createElement('table');

        const fields = [

            ['Nama Game', result.data.Name],

            ['Platform', result.data.Platform],

            ['Genre', result.data.Genre],

            ['Global Sales', result.data.Global_Sales + ' juta']

        ];

        fields.forEach(([label, value]) => {

            const tr = document.createElement('tr');

            const th = document.createElement('th');

            const td = document.createElement('td');

            th.textContent = label;

            td.textContent = value;

            tr.appendChild(th);

            tr.appendChild(td);

            table.appendChild(tr);
        });

        detail.appendChild(table);

    } else {

        detail.textContent =
            'Game "' + target +
            '" tidak ditemukan dalam sampel.';
    }
}


// ==========================================
// 20. MENAMPILKAN TABEL BENCHMARK
// ==========================================

function tampilkanTabelBenchmark() {

    const tbody = document.getElementById('benchmarkBody');

    tbody.innerHTML = '';

    benchmarkResults.forEach(item => {

        const tr = document.createElement('tr');

        const values = [

            item.size,

            item.scenario,

            item.algorithm,

            item.comparisons.toFixed(2),

            item.sortingTime.toFixed(6),

            item.searchingTime.toFixed(6),

            item.totalTime.toFixed(6)

        ];

        values.forEach(value => {

            const td = document.createElement('td');

            td.textContent = value;

            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });
}


// ==========================================
// 21. MEMPERBARUI GRAFIK
// ==========================================

function perbaruiGrafik() {

    if (benchmarkResults.length === 0) {

        return;
    }

    const selectedScenario =
        document.getElementById('scenarioChoice').value;

    const filtered = benchmarkResults.filter(
        item => item.scenario === selectedScenario
    );

    const linearData = filtered.filter(
        item => item.algorithm === 'Linear Search'
    );

    const binaryData = filtered.filter(
        item => item.algorithm === 'Binary Search'
    );

    const ctx = document
        .getElementById('grafikPerbandingan')
        .getContext('2d');

    if (myChart) {

        myChart.destroy();
    }

    myChart = new Chart(ctx, {

        type: 'line',

        data: {

            labels: linearData.map(item => item.size),

            datasets: [

                {

                    label: 'Linear Search',

                    data: linearData.map(
                        item => item.searchingTime
                    ),

                    borderColor: '#e74c3c',

                    backgroundColor: 'rgba(231,76,60,0.15)',

                    borderWidth: 3,

                    tension: 0.2
                },

                {

                    label: 'Binary Search',

                    data: binaryData.map(
                        item => item.searchingTime
                    ),

                    borderColor: '#2563eb',

                    backgroundColor: 'rgba(37,99,235,0.15)',

                    borderWidth: 3,

                    tension: 0.2
                }

            ]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                title: {

                    display: true,

                    text:
                        'Perbandingan Running Time - ' +
                        selectedScenario
                },

                legend: {

                    position: 'bottom'
                }
            },

            scales: {

                x: {

                    title: {

                        display: true,

                        text: 'Ukuran Dataset (n)'
                    }
                },

                y: {

                    beginAtZero: true,

                    title: {

                        display: true,

                        text: 'Waktu Pencarian (ms)'
                    }
                }
            }
        }
    });
}
