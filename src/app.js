let rawData = [];
let uniqueData = [];
let myChart = null;
let benchmarkResults = [];

const DATA_SIZES = [100, 200, 300, 500, 700, 1000, 5000, 10000, 11493];

const MIN_BATCH_MS = 20;
const MEASURE_ROUNDS = 5;
const WORST_TARGET_LIMIT = 100;
const AVERAGE_TARGET_SAMPLE = 500;

const preparedCache = new Map();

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

        uniqueData = buildUniqueData(rawData);

        const test = jalankanUjiKebenaran();

        status.textContent =
            'Dataset: ' + rawData.length + ' baris, ' +
            uniqueData.length + ' nama unik · uji kebenaran: ' +
            (test.passed ? 'lulus' : 'GAGAL');

        console.log('Jumlah baris:', rawData.length,
                    '| nama unik:', uniqueData.length);
        console.log('Uji kebenaran:', test);

    } catch (error) {

        status.textContent = 'Gagal memuat dataset';

        console.error(error);

        alert(
            'Gagal memuat vgsales.csv. Pastikan file berada ' +
            'di folder yang sama dengan index.html dan aplikasi ' +
            'dijalankan lewat server lokal (Live Server atau ' +
            'python -m http.server).'
        );
    }
};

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
    const publisherIdx = headers.indexOf('Publisher');
    const salesIdx = headers.indexOf('Global_Sales');

    if (nameIdx === -1) {
        throw new Error('Kolom Name tidak ditemukan.');
    }

    const valueAt = (cols, idx) =>
        idx === -1 || cols[idx] === undefined ? '-' : cols[idx].trim();

    const data = [];

    for (let i = 1; i < rows.length; i++) {

        const cols = rows[i];

        if (!cols[nameIdx] || !cols[nameIdx].trim()) {
            continue;
        }

        const name = cols[nameIdx].trim();

        data.push({

            Name: name,

            key: name.toLowerCase(),

            Genre: valueAt(cols, genreIdx),

            Platform: valueAt(cols, platformIdx),

            Publisher: valueAt(cols, publisherIdx),

            Global_Sales: valueAt(cols, salesIdx)
        });
    }

    return data;
}

function buildUniqueData(data) {

    const result = [];

    const usedNames = new Set();

    data.forEach(item => {

        if (!usedNames.has(item.key)) {

            usedNames.add(item.key);
            result.push(item);
        }
    });

    return result;
}

function getSample(size) {

    const actualSize = Math.min(size, uniqueData.length);

    const sample = [];

    const interval = uniqueData.length / actualSize;

    for (let i = 0; i < actualSize; i++) {

        sample.push(uniqueData[Math.floor(i * interval)]);
    }

    return sample;
}

function getTargetSample(data, count) {

    const k = Math.min(count, data.length);

    const interval = data.length / k;

    const targets = [];

    for (let i = 0; i < k; i++) {

        targets.push(data[Math.floor(i * interval)].Name);
    }

    return targets;
}

function linearSearch(arr, target) {

    let comparisons = 0;

    const searchTarget = target.toLowerCase();

    for (let i = 0; i < arr.length; i++) {

        comparisons++;

        if (arr[i].key === searchTarget) {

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

function binarySearch(arr, target) {

    return binarySearchRecursive(
        arr,
        target.toLowerCase(),
        0,
        arr.length - 1,
        0
    );
}

function binarySearchRecursive(
    arr,
    searchTarget,
    left,
    right,
    comparisons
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

    const midKey = arr[mid].key;

    if (midKey === searchTarget) {

        return {
            found: true,
            data: arr[mid],
            steps: comparisons
        };
    }

    if (searchTarget < midKey) {

        return binarySearchRecursive(
            arr,
            searchTarget,
            left,
            mid - 1,
            comparisons
        );
    }

    return binarySearchRecursive(
        arr,
        searchTarget,
        mid + 1,
        right,
        comparisons
    );
}

function mergeSort(arr) {

    if (arr.length <= 1) {
        return arr;
    }

    const mid = Math.floor(arr.length / 2);

    const left = mergeSort(arr.slice(0, mid));

    const right = mergeSort(arr.slice(mid));

    return merge(left, right);
}

function merge(left, right) {

    const result = [];

    let i = 0;
    let j = 0;

    while (i < left.length && j < right.length) {

        if (left[i].key <= right[j].key) {

            result.push(left[i]);
            i++;

        } else {

            result.push(right[j]);
            j++;
        }
    }

    while (i < left.length) {

        result.push(left[i]);
        i++;
    }

    while (j < right.length) {

        result.push(right[j]);
        j++;
    }

    return result;
}

class SearchStrategy {

    get requiresSorting() {
        return false;
    }

    prepare(data) {
        throw new Error('prepare() belum diimplementasikan');
    }

    search(preparedData, target) {
        throw new Error('search() belum diimplementasikan');
    }
}

class LinearSearchStrategy extends SearchStrategy {

    prepare(data) {

        return data;
    }

    search(preparedData, target) {

        return linearSearch(preparedData, target);
    }
}

class BinarySearchStrategy extends SearchStrategy {

    get requiresSorting() {
        return true;
    }

    prepare(data) {

        return mergeSort(data.slice());
    }

    search(preparedData, target) {

        return binarySearch(preparedData, target);
    }
}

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

function median(values) {

    const a = values.slice();

    for (let i = 1; i < a.length; i++) {

        const v = a[i];

        let j = i - 1;

        while (j >= 0 && a[j] > v) {

            a[j + 1] = a[j];
            j--;
        }

        a[j + 1] = v;
    }

    return a[Math.floor(a.length / 2)];
}

function prepareWithTime(strategy, data) {

    if (!strategy.requiresSorting) {

        return { data: strategy.prepare(data), time: 0 };
    }

    const runBatch = function (reps) {

        for (let r = 0; r < reps; r++) {

            strategy.prepare(data);
        }
    };

    runBatch(3);

    let reps = 1;

    while (true) {

        const startTime = performance.now();

        runBatch(reps);

        if (performance.now() - startTime >= MIN_BATCH_MS) {
            break;
        }

        reps *= 2;
    }

    const samples = [];

    for (let round = 0; round < MEASURE_ROUNDS; round++) {

        const startTime = performance.now();

        runBatch(reps);

        samples.push((performance.now() - startTime) / reps);
    }

    return {

        data: strategy.prepare(data),

        time: median(samples)
    };
}

function measureSearchTime(strategy, preparedData, targets) {

    const runBatch = function (reps) {

        for (let r = 0; r < reps; r++) {

            for (let t = 0; t < targets.length; t++) {

                strategy.search(preparedData, targets[t]);
            }
        }
    };

    runBatch(3);

    let reps = 1;

    while (true) {

        const startTime = performance.now();

        runBatch(reps);

        if (performance.now() - startTime >= MIN_BATCH_MS) {
            break;
        }

        reps *= 2;
    }

    const samples = [];

    for (let round = 0; round < MEASURE_ROUNDS; round++) {

        const startTime = performance.now();

        runBatch(reps);

        samples.push(
            (performance.now() - startTime) /
            (reps * targets.length)
        );
    }

    return median(samples);
}

function averageSteps(strategy, preparedData, targets) {

    let total = 0;

    for (let i = 0; i < targets.length; i++) {

        total += strategy.search(preparedData, targets[i]).steps;
    }

    return total / targets.length;
}

function getScenarios(data, binaryPrepared, binaryStrategy) {

    const size = data.length;

    let maxSteps = 0;

    const stepsList = [];

    for (let i = 0; i < binaryPrepared.length; i++) {

        const steps = binaryStrategy.search(
            binaryPrepared,
            binaryPrepared[i].Name
        ).steps;

        stepsList.push(steps);

        if (steps > maxSteps) {

            maxSteps = steps;
        }
    }

    const worstCandidates = [];

    for (let i = 0; i < binaryPrepared.length; i++) {

        if (stepsList[i] === maxSteps) {

            worstCandidates.push(binaryPrepared[i].Name);
        }
    }

    const worstBinaryTargets = [];

    const worstStep = worstCandidates.length /
        Math.min(WORST_TARGET_LIMIT, worstCandidates.length);

    for (
        let i = 0;
        i < Math.min(WORST_TARGET_LIMIT, worstCandidates.length);
        i++
    ) {

        worstBinaryTargets.push(
            worstCandidates[Math.floor(i * worstStep)]
        );
    }

    return [

        {
            name: 'Best Case',

            linearTargets: [data[0].Name],

            binaryTargets: [
                binaryPrepared[Math.floor((size - 1) / 2)].Name
            ]
        },

        {
            name: 'Average Case',

            linearTargets: getTargetSample(data, AVERAGE_TARGET_SAMPLE),

            binaryTargets: getTargetSample(data, AVERAGE_TARGET_SAMPLE),

            allNames: data.map(item => item.Name)
        },

        {
            name: 'Worst Case',

            linearTargets: [data[size - 1].Name],

            binaryTargets: worstBinaryTargets
        }
    ];
}

function benchmarkAlgorithm(
    strategy,
    preparedData,
    targets,
    allNames,
    sortingTime
) {

    const searchingTime = measureSearchTime(
        strategy,
        preparedData,
        targets
    );

    const comparisons = averageSteps(
        strategy,
        preparedData,
        allNames || targets
    );

    return {

        comparisons: comparisons,

        sortingTime: sortingTime,

        searchingTime: searchingTime,

        totalTime: sortingTime + searchingTime
    };
}

function hitungTitikImpas(sortingTime, linearTime, binaryTime) {

    const selisih = linearTime - binaryTime;

    if (selisih <= 0) {
        return null;
    }

    return Math.ceil(sortingTime / selisih);
}

function tunggu() {

    return new Promise(resolve => setTimeout(resolve, 0));
}

async function jalankanPengujianOtomatis() {

    if (rawData.length === 0) {

        alert('Dataset belum berhasil dimuat.');

        return;
    }

    const button = document.getElementById('benchmarkButton');

    const statusEl = document.getElementById('benchmarkStatus');

    button.disabled = true;

    button.textContent = 'Sedang Menguji...';

    try {

        benchmarkResults = [];

        const linearStrategy = getStrategy('linear');

        const binaryStrategy = getStrategy('binary');

        for (let s = 0; s < DATA_SIZES.length; s++) {

            const size = DATA_SIZES[s];

            statusEl.textContent =
                'Pengujian berlangsung: ukuran ' + size +
                ' (' + (s + 1) + '/' + DATA_SIZES.length + ')...';

            await tunggu();

            const data = getSample(size);

            const actualSize = data.length;

            const linearPrepared = prepareWithTime(linearStrategy, data);

            const binaryPrepared = prepareWithTime(binaryStrategy, data);

            const scenarios = getScenarios(
                data,
                binaryPrepared.data,
                binaryStrategy
            );

            for (let c = 0; c < scenarios.length; c++) {

                const scenario = scenarios[c];

                const linearResult = benchmarkAlgorithm(
                    linearStrategy,
                    linearPrepared.data,
                    scenario.linearTargets,
                    scenario.allNames,
                    linearPrepared.time
                );

                const binaryResult = benchmarkAlgorithm(
                    binaryStrategy,
                    binaryPrepared.data,
                    scenario.binaryTargets,
                    scenario.allNames,
                    binaryPrepared.time
                );

                if (scenario.name === 'Average Case') {

                    binaryResult.breakEven = hitungTitikImpas(
                        binaryResult.sortingTime,
                        linearResult.searchingTime,
                        binaryResult.searchingTime
                    );
                }

                benchmarkResults.push({

                    size: actualSize,

                    scenario: scenario.name,

                    algorithm: 'Linear Search',

                    ...linearResult
                });

                benchmarkResults.push({

                    size: actualSize,

                    scenario: scenario.name,

                    algorithm: 'Binary Search',

                    ...binaryResult
                });

                await tunggu();
            }
        }

        tampilkanTabelBenchmark();

        perbaruiGrafik();

        statusEl.textContent =
            'Pengujian selesai: ' + benchmarkResults.length +
            ' hasil. Waktu = median ' + MEASURE_ROUNDS +
            ' putaran, satu batch ≥ ' + MIN_BATCH_MS + ' ms.';

    } catch (error) {

        console.error(error);

        alert('Pengujian gagal: ' + error.message);

    } finally {

        button.disabled = false;

        button.textContent = '▶ Jalankan Semua Pengujian';
    }
}

function getPreparedCached(algorithm, size) {

    const key = algorithm + ':' + size;

    if (preparedCache.has(key)) {

        return { ...preparedCache.get(key), fromCache: true };
    }

    const strategy = getStrategy(algorithm);

    const data = getSample(size);

    const preparation = prepareWithTime(strategy, data);

    preparedCache.set(key, preparation);

    return { ...preparation, fromCache: false };
}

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

    const strategy = getStrategy(algorithm);

    const preparation = getPreparedCached(algorithm, size);

    const result = strategy.search(preparation.data, target);

    const searchTime = measureSearchTime(
        strategy,
        preparation.data,
        [target]
    );

    tampilkanHasil(
        result,
        searchTime,
        preparation.time,
        preparation.fromCache,
        strategy.requiresSorting,
        target
    );
}

function formatMs(value) {

    if (value === null || value === undefined) {
        return '-';
    }

    return value.toFixed(6);
}

function tampilkanHasil(
    result,
    searchTime,
    sortingTime,
    fromCache,
    requiresSorting,
    target
) {

    document.getElementById('resultArea').style.display = 'block';

    document.getElementById('statusText').textContent =
        result.found ? 'Ditemukan' : 'Tidak ditemukan';

    document.getElementById('stepsText').textContent =
        result.steps;

    document.getElementById('timeText').textContent =
        formatMs(searchTime);

    const paidSortingTime = fromCache ? 0 : sortingTime;

    document.getElementById('sortTimeText').textContent =
        formatMs(paidSortingTime);

    document.getElementById('sortNoteText').textContent =
        requiresSorting
            ? (fromCache
                ? 'dari cache, biaya awal ' + formatMs(sortingTime) +
                  ' ms tidak dihitung lagi'
                : 'biaya satu kali, baru dihitung')
            : 'tanpa pengurutan';

    document.getElementById('totalTimeText').textContent =
        formatMs(paidSortingTime + searchTime);

    const detail = document.getElementById('gameDetail');

    detail.innerHTML = '';

    if (result.found) {

        const table = document.createElement('table');

        const fields = [

            ['Nama Game', result.data.Name],

            ['Platform', result.data.Platform],

            ['Genre', result.data.Genre],

            ['Publisher', result.data.Publisher],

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

function tampilkanTabelBenchmark() {

    const tbody = document.getElementById('benchmarkBody');

    tbody.innerHTML = '';

    benchmarkResults.forEach(item => {

        const tr = document.createElement('tr');

        let breakEven = '-';

        if (
            item.algorithm === 'Binary Search' &&
            item.scenario === 'Average Case'
        ) {

            breakEven = item.breakEven === null
                ? 'Linear lebih cepat'
                : item.breakEven;
        }

        const values = [

            item.size,

            item.scenario,

            item.algorithm,

            item.comparisons.toFixed(2),

            item.sortingTime.toFixed(6),

            item.searchingTime.toFixed(6),

            item.totalTime.toFixed(6),

            breakEven
        ];

        values.forEach(value => {

            const td = document.createElement('td');

            td.textContent = value;

            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });
}

function toChartValue(value) {

    return value > 0 ? value : null;
}

function toPoints(sizes, values) {

    return sizes.map((n, i) => ({ x: n, y: toChartValue(values[i]) }));
}

function buatKurvaTeori(sizes, measured, growth) {

    let anchor = -1;

    for (let i = sizes.length - 1; i >= 0; i--) {

        if (measured[i] > 0) {

            anchor = i;
            break;
        }
    }

    if (anchor === -1) {

        return sizes.map(() => null);
    }

    const k = measured[anchor] / growth(sizes[anchor]);

    return sizes.map(n => k * growth(n));
}

function perbaruiGrafik() {

    if (benchmarkResults.length === 0) {

        return;
    }

    const selectedScenario =
        document.getElementById('scenarioChoice').value;

    const useLog =
        document.getElementById('scaleChoice').value === 'log';

    const filtered = benchmarkResults.filter(
        item => item.scenario === selectedScenario
    );

    const linearData = filtered.filter(
        item => item.algorithm === 'Linear Search'
    );

    const binaryData = filtered.filter(
        item => item.algorithm === 'Binary Search'
    );

    const sizes = linearData.map(item => item.size);

    const linearTimes = linearData.map(item => item.searchingTime);

    const binaryTimes = binaryData.map(item => item.searchingTime);

    const datasets = [

        {
            label: 'Linear Search (hasil ukur)',

            data: toPoints(sizes, linearTimes),

            borderColor: '#e74c3c',

            backgroundColor: 'rgba(231,76,60,0.15)',

            borderWidth: 3,

            tension: 0,

            spanGaps: false
        },

        {
            label: 'Binary Search (hasil ukur)',

            data: toPoints(sizes, binaryTimes),

            borderColor: '#4388ff',

            backgroundColor: 'rgba(67,136,255,0.15)',

            borderWidth: 3,

            tension: 0,

            spanGaps: false
        }
    ];

    if (selectedScenario !== 'Best Case') {

        datasets.push({

            label: 'Teori O(n), diskalakan',

            data: toPoints(
                sizes,
                buatKurvaTeori(sizes, linearTimes, n => n)
            ),

            borderColor: '#e74c3c',

            borderDash: [6, 6],

            borderWidth: 1.5,

            pointRadius: 0,

            tension: 0,

            fill: false
        });

        datasets.push({

            label: 'Teori O(log n), diskalakan',

            data: toPoints(
                sizes,
                buatKurvaTeori(sizes, binaryTimes, n => Math.log2(n))
            ),

            borderColor: '#4388ff',

            borderDash: [6, 6],

            borderWidth: 1.5,

            pointRadius: 0,

            tension: 0,

            fill: false
        });
    }

    const ctx = document
        .getElementById('grafikPerbandingan')
        .getContext('2d');

    if (myChart) {

        myChart.destroy();
    }

    myChart = new Chart(ctx, {

        type: 'line',

        data: {

            datasets: datasets
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                title: {

                    display: true,

                    text:
                        'Perbandingan Running Time - ' +
                        selectedScenario +
                        (useLog ? ' (skala log)' : '')
                },

                legend: {

                    position: 'bottom'
                }
            },

            scales: {

                x: {

                    type: 'linear',

                    min: 0,

                    title: {

                        display: true,

                        text: 'Ukuran Dataset (n)'
                    }
                },

                y: {

                    type: useLog ? 'logarithmic' : 'linear',

                    beginAtZero: !useLog,

                    title: {

                        display: true,

                        text: 'Waktu per Pencarian (ms)' +
                              (useLog ? ', skala log' : '')
                    }
                }
            }
        }
    });

    const note = document.getElementById('chartNote');

    if (note) {

        const zeroCount =
            linearTimes.concat(binaryTimes).filter(v => !(v > 0)).length;

        note.textContent =
            'Grafik menampilkan median waktu satu pencarian. ' +
            'Garis putus-putus adalah bentuk pertumbuhan teori yang ' +
            'diskalakan ke hasil ukur pada n terbesar (bukan waktu absolut). ' +
            (selectedScenario === 'Best Case'
                ? 'Best Case bersifat O(1), sehingga tidak ada kurva teori pertumbuhan. '
                : '') +
            (zeroCount > 0
                ? zeroCount + ' titik bernilai 0 (di bawah resolusi timer) tidak digambar. '
                : '') +
            'Waktu pengurutan Binary Search dicatat terpisah pada tabel.';
    }
}

function jalankanUjiKebenaran() {

    const linear = getStrategy('linear');

    const binary = getStrategy('binary');

    const sizesToTest = [1, 2, 3, 100, 1000, uniqueData.length];

    let checks = 0;

    const failures = [];

    sizesToTest.forEach(size => {

        const data = getSample(size);

        const linearPrepared = linear.prepare(data);

        const binaryPrepared = binary.prepare(data);

        for (let i = 1; i < binaryPrepared.length; i++) {

            checks++;

            if (binaryPrepared[i - 1].key > binaryPrepared[i].key) {

                failures.push('Merge Sort tidak terurut pada n=' + size);

                break;
            }
        }

        data.forEach(item => {

            const a = linear.search(linearPrepared, item.Name);

            const b = binary.search(binaryPrepared, item.Name);

            checks++;

            if (!a.found || !b.found || a.data !== b.data) {

                failures.push(
                    'Hasil berbeda untuk "' + item.Name + '" (n=' + size + ')'
                );
            }
        });

        const missing = '### tidak ada ###';

        checks++;

        if (
            linear.search(linearPrepared, missing).found ||
            binary.search(binaryPrepared, missing).found
        ) {

            failures.push('Nama yang tidak ada terdeteksi ada (n=' + size + ')');
        }
    });

    return {

        passed: failures.length === 0,

        checks: checks,

        failures: failures.slice(0, 5)
    };
}
