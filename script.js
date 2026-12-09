// ==========================================
// 1. MEMUAT LIBRARY PDF-LIB
// ==========================================
const script = document.createElement('script');
script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
document.head.appendChild(script);

script.onload = () => {
    console.log("Mesin PDF siap!");
};

// ==========================================
// 2. FUNGSI BANTUAN UNDUH & LOADING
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
}

// ==========================================
// 3. FUNGSI GABUNGKAN PDF
// ==========================================
async function mergePDFs(files) {
    if (typeof PDFLib === 'undefined') {
        alert("Tunggu sebentar, mesin PDF sedang memuat... Coba klik lagi.");
        return;
    }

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
        downloadPDF(mergedPdfBytes, 'Hasil_Gabungan_PDF.pdf');
        
        // Kembalikan tampilan setelah selesai
        document.getElementById('preview-area').style.display = 'none';
        document.getElementById('drop-zone').style.display = 'block';
        
    } catch (error) {
        alert("Terjadi kesalahan saat menggabungkan PDF: " + error.message);
    }
}

// ==========================================
// 4. FUNGSI PISAHKAN PDF (Halaman Utama)
// ==========================================
async function splitPDF(file) {
    if (typeof PDFLib === 'undefined') {
        alert("Tunggu sebentar, mesin PDF sedang memuat... Coba klik lagi.");
        return;
    }
    try {
        const { PDFDocument } = PDFLib;
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const totalPages = pdf.getPageCount();

        let pageInput = prompt(`File PDF ini memiliki ${totalPages} halaman.\nMasukkan halaman (contoh: 1 atau 1-3):`, "1");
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
        downloadPDF(await newPdf.save(), 'Hasil_Pisah_PDF.pdf');
    } catch (error) {
        alert("Gagal memisahkan PDF: " + error.message);
    }
}

// ==========================================
// 5. LOGIKA HALAMAN UTAMA (index.html)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const btnMerge = document.getElementById('tool-merge');
    const btnSplit = document.getElementById('tool-split');
    const btnCompress = document.getElementById('tool-compress');
    const btnEdit = document.getElementById('tool-edit');

    if (btnMerge) {
        btnMerge.addEventListener('click', () => {
            window.location.href = 'merge.html'; 
        });
    }

    if (btnSplit) {
        btnSplit.addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'application/pdf';
            input.onchange = (e) => { if (e.target.files[0]) splitPDF(e.target.files[0]); };
            input.click();
        });
    }

    if (btnCompress) btnCompress.addEventListener('click', () => alert("Fitur Kompres belum tersedia."));
    if (btnEdit) btnEdit.addEventListener('click', () => alert("Fitur Edit belum tersedia."));
});

// ==========================================
// 6. LOGIKA HALAMAN MERGE (merge.html)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const btnPilih = document.getElementById('btn-pilih');

    // Hanya jalan jika kita ada di halaman merge.html
    if (dropZone && fileInput && btnPilih) {
        const previewArea = document.getElementById('preview-area');
        const fileList = document.getElementById('file-list');
        const btnProsesGabung = document.getElementById('btn-proses-gabung');
        let filesToProcess = [];

        function tampilkanFile(files) {
            if (files.length < 2) return alert("Pilih minimal 2 file PDF.");
            
            filesToProcess = files;
            dropZone.style.display = 'none';
            previewArea.style.display = 'block';
            fileList.innerHTML = '';

            for (let file of files) {
                const box = document.createElement('div');
                box.style.cssText = "border: 1px solid #ccc; padding: 15px; border-radius: 5px; background: white; width: 130px; text-align: center; font-size: 12px; overflow: hidden;";
                box.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="#e74c3c" stroke-width="2" style="width:40px; height:40px; margin-bottom:10px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                    <br><b>${file.name}</b>
                `;
                fileList.appendChild(box);
            }
        }

        btnPilih.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => tampilkanFile(e.target.files));

        ['dragenter', 'dragover'].forEach(ev => dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); }));
        ['dragleave', 'drop'].forEach(ev => dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); }));
        dropZone.addEventListener('drop', (e) => tampilkanFile(e.dataTransfer.files));

        if (btnProsesGabung) {
            btnProsesGabung.addEventListener('click', () => {
                btnProsesGabung.innerHTML = "⏳ Memproses...";
                btnProsesGabung.disabled = true;
                setTimeout(() => {
                    mergePDFs(filesToProcess);
                    btnProsesGabung.innerHTML = "Gabungkan PDF";
                    btnProsesGabung.disabled = false;
                }, 100);
            });
        }
    }
});
