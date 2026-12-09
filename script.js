// ==========================================
// 1. MEMUAT LIBRARY PDF-LIB
// ==========================================
const script = document.createElement('script');
script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
document.head.appendChild(script);

script.onload = () => {
    console.log("PDF-lib siap digunakan!");
};

// ==========================================
// 2. FUNGSI BANTUAN: UNDUH FILE
// ==========================================
function downloadPDF(bytes, filename) {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    alert("Berhasil! File PDF kamu telah diunduh.");
}

// ==========================================
// 3. FUNGSI GABUNGKAN PDF
// ==========================================
async function mergePDFs(files) {
    if (typeof PDFLib === 'undefined') {
        alert("Tunggu sebentar, mesin PDF sedang memuat... Coba klik lagi.");
        return;
    }

    const { PDFDocument } = PDFLib;
    const mergedPdf = await PDFDocument.create();

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => {
            mergedPdf.addPage(page);
        });
    }

    const mergedPdfBytes = await mergedPdf.save();
    downloadPDF(mergedPdfBytes, 'Hasil_Gabungan_PDF.pdf');
}

// ==========================================
// 4. FUNGSI PISAHKAN PDF
// ==========================================
async function splitPDF(file) {
    if (typeof PDFLib === 'undefined') {
        alert("Tunggu sebentar, mesin PDF sedang memuat... Coba klik lagi.");
        return;
    }

    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(arrayBuffer);
    const totalPages = pdf.getPageCount();

    let pageInput = prompt(`File PDF ini memiliki ${totalPages} halaman.\nMasukkan halaman yang ingin diambil (contoh: 1 atau 1-3):`, "1");
    
    if (!pageInput) return;

    let pagesToExtract = [];
    if (pageInput.includes('-')) {
        const parts = pageInput.split('-');
        const start = parseInt(parts[0]) - 1;
        const end = parseInt(parts[1]) - 1;
        for (let i = start; i <= end; i++) {
            if (i >= 0 && i < totalPages) pagesToExtract.push(i);
        }
    } else {
        const page = parseInt(pageInput) - 1;
        if (page >= 0 && page < totalPages) pagesToExtract.push(page);
    }

    if (pagesToExtract.length === 0) {
        alert("Nomor halaman tidak valid.");
        return;
    }

    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdf, pagesToExtract);
    copiedPages.forEach((page) => newPdf.addPage(page));

    const newPdfBytes = await newPdf.save();
    downloadPDF(newPdfBytes, 'Hasil_Pisah_PDF.pdf');
}

// ==========================================
// 5. LOGIKA HALAMAN UTAMA (index.html)
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
    const btnMerge = document.getElementById('tool-merge');
    const btnSplit = document.getElementById('tool-split');
    const btnCompress = document.getElementById('tool-compress');
    const btnEdit = document.getElementById('tool-edit');

    // Jika kita berada di index.html (tombol-tombol ini ada)
    if (btnMerge) {
        // Tombol Gabungkan sekarang mengarah ke halaman baru merge.html
        btnMerge.addEventListener('click', () => {
            window.location.href = 'merge.html'; 
        });
    }

    if (btnSplit) {
        btnSplit.addEventListener('click', () => {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'application/pdf';
            fileInput.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    alert("Sedang memproses...");
                    splitPDF(file);
                }
            };
            fileInput.click();
        });
    }

    if (btnCompress) {
        btnCompress.addEventListener('click', () => {
            alert("Maaf, fitur Kompres PDF sedang dalam pengembangan!");
        });
    }

    if (btnEdit) {
        btnEdit.addEventListener('click', () => {
            alert("Maaf, fitur Edit PDF sedang dalam pengembangan!");
        });
    }
});

// ==========================================
// 6. LOGIKA HALAMAN MERGE (merge.html)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const btnPilih = document.getElementById('btn-pilih');

    // Jika kita berada di halaman merge.html
    if (dropZone && fileInput && btnPilih) {
        
        // 1. Klik tombol Pilih Berkas
        btnPilih.addEventListener('click', () => {
            fileInput.click();
        });

        // 2. Jika file dipilih lewat tombol
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                alert(`Berhasil memilih ${e.target.files.length} file. (Preview akan dibuat di tahap selanjutnya)`);
                // mergePDFs(e.target.files); // Akan diaktifkan setelah fitur preview siap
            }
        });

        // 3. Efek visual saat file diseret ke atas kotak
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.classList.add('dragover');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.classList.remove('dragover');
            }, false);
        });

        // 4. Jika file dijatuhkan (drop) ke dalam kotak
        dropZone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                alert(`Berhasil menyeret ${files.length} file. (Preview akan dibuat di tahap selanjutnya)`);
                // mergePDFs(files); 
            }
        });
    }
});
