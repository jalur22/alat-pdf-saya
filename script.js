// 1. Memuat library PDF-lib dari internet
const script = document.createElement('script');
script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
document.head.appendChild(script);

script.onload = () => {
    console.log("PDF-lib siap digunakan!");
};

// ==========================================
// FUNGSI 1: GABUNGKAN PDF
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
// FUNGSI 2: PISAHKAN PDF (SPLIT)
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

    // Minta pengguna memasukkan halaman yang ingin diambil
    let pageInput = prompt(`File PDF ini memiliki ${totalPages} halaman.\nMasukkan halaman yang ingin diambil (contoh: 1 atau 1-3):`, "1");
    
    if (!pageInput) return; // Jika pengguna membatalkan

    // Proses input (misal "1-3" jadi array [0, 1, 2])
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

    // Buat PDF baru dan salin halaman yang dipilih
    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdf, pagesToExtract);
    copiedPages.forEach((page) => newPdf.addPage(page));

    const newPdfBytes = await newPdf.save();
    downloadPDF(newPdfBytes, 'Hasil_Pisah_PDF.pdf');
}

// ==========================================
// FUNGSI BANTUAN: UNDUH FILE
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
// MENGHUBUNGKAN TOMBOL DENGAN FUNGSI
// ==========================================
window.onload = () => {
    const cards = document.querySelectorAll('.tool-card');
    
    cards.forEach(card => {
        const title = card.innerText;
        
        // Jika klik Gabungkan PDF
        if (title.includes('Gabungkan PDF')) {
            card.addEventListener('click', () => {
                const fileInput = document.createElement('input');
                fileInput.type = 'file';
                fileInput.accept = 'application/pdf';
                fileInput.multiple = true;
                fileInput.onchange = (e) => {
                    const files = e.target.files;
                    if (files.length < 2) return alert("Pilih minimal 2 file PDF.");
                    alert("Sedang memproses...");
                    mergePDFs(files);
                };
                fileInput.click();
            });
        }

        // Jika klik PDF Terpisah
        if (title.includes('PDF terpisah')) {
            card.addEventListener('click', () => {
                const fileInput = document.createElement('input');
                fileInput.type = 'file';
                fileInput.accept = 'application/pdf';
                fileInput.multiple = false; // Hanya 1 file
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
    });
};
