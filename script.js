// 1. Memuat library
const script = document.createElement('script');
script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
document.head.appendChild(script);

// 2. Fungsi Proses Gabung (Versi Unduh Manual)
async function prosesGabung(files) {
    if (typeof PDFLib === 'undefined') {
        alert("Tunggu bentar ya, mesin PDF sedang bersiap...");
        return;
    }

    const btnProses = document.getElementById('btn-proses-gabung');
    const statusText = document.getElementById('status-text');
    const hasilArea = document.getElementById('hasil-area');
    
    // Ubah tombol jadi loading
    btnProses.innerHTML = "⏳ Sedang Memproses...";
    btnProses.disabled = true;
    if(statusText) statusText.style.display = 'none';

    try {
        const { PDFDocument } = PDFLib;
        const mergedPdf = await PDFDocument.create();

        for (let i = 0; i < files.length; i++) {
            const arrayBuffer = await files[i].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            copiedPages.forEach((page) => mergedPdf.addPage(page));
        }

        const mergedPdfBytes = await mergedPdf.save();
        
        // Siapkan URL file untuk diunduh manual
        const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        // Sembunyikan preview file, tampilkan kotak hasil
        document.getElementById('preview-area').style.display = 'none';
        if(hasilArea) hasilArea.style.display = 'block';
        
        // Hubungkan tombol unduh manual dengan file yang sudah jadi
        const btnUnduh = document.getElementById('btn-unduh-manual');
        if(btnUnduh) {
            btnUnduh.href = url;
            btnUnduh.download = 'Hasil_Gabungan_PDF.pdf';
        }

    } catch (error) {
        alert("Gagal menggabungkan: " + error.message);
        btnProses.innerHTML = "Gabungkan PDF";
        btnProses.disabled = false;
    }
}

// 3. Fungsi Pisah PDF
async function splitPDF(file) {
    if (typeof PDFLib === 'undefined') return alert("Tunggu bentar ya...");
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(arrayBuffer);
    const totalPages = pdf.getPageCount();
    let pageInput = prompt(`File ini punya ${totalPages} halaman.\nMasukkan halaman (contoh: 1 atau 1-3):`, "1");
    if (!pageInput) return;
    
    let pagesToExtract = [];
    if (pageInput.includes('-')) {
        const parts = pageInput.split('-');
        for (let i = parseInt(parts[0]) - 1; i <= parseInt(parts[1]) - 1; i++) {
            if (i >= 0 && i < totalPages) pagesToExtract.push(i);
        }
    } else {
        const page = parseInt(pageInput) - 1;
        if (page >= 0 && page < totalPages) pagesToExtract.push(page);
    }
    
    if (pagesToExtract.length === 0) return alert("Halaman tidak valid.");
    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdf, pagesToExtract);
    copiedPages.forEach((page) => newPdf.addPage(page));
    const bytes = await newPdf.save();
    
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Hasil_Pisah_PDF.pdf';
    a.click();
}

// 4. Logika Halaman Utama
document.addEventListener('DOMContentLoaded', () => {
    const btnMerge = document.getElementById('tool-merge');
    const btnSplit = document.getElementById('tool-split');

    if (btnMerge) btnMerge.addEventListener('click', () => window.location.href = 'merge.html');
    if (btnSplit) {
        btnSplit.addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'application/pdf';
            input.onchange = (e) => { if (e.target.files[0]) splitPDF(e.target.files[0]); };
            input.click();
        });
    }
});

// 5. Logika Halaman Merge
document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const btnPilih = document.getElementById('btn-pilih');
    const fileInput = document.getElementById('file-input');
    const previewArea = document.getElementById('preview-area');
    const fileList = document.getElementById('file-list');
    const btnProses = document.getElementById('btn-proses-gabung');

    if (dropZone && btnPilih && previewArea) {
        let fileTerpilih = [];

        function tampilkanPreview(files) {
            if (files.length < 2) return alert("Pilih minimal 2 file PDF ya!");
            fileTerpilih = files;
            dropZone.style.display = 'none';
            previewArea.style.display = 'block';
            fileList.innerHTML = '';

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const box = document.createElement('div');
                box.style.cssText = "border: 1px solid #ccc; padding: 15px; border-radius: 8px; background: white; width: 130px; text-align: center; font-size: 12px; word-wrap: break-word;";
                box.innerHTML = `<div style="font-size: 30px; margin-bottom: 10px;">📄</div><b>${file.name}</b>`;
                fileList.appendChild(box);
            }
        }

        btnPilih.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => tampilkanPreview(e.target.files));

        dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.background = '#d6eaf8'; });
        dropZone.addEventListener('dragleave', (e) => { e.preventDefault(); dropZone.style.background = '#f0f8ff'; });
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.style.background = '#f0f8ff';
            tampilkanPreview(e.dataTransfer.files);
        });

        if (btnProses) {
            btnProses.addEventListener('click', () => prosesGabung(fileTerpilih));
        }
    }
});
