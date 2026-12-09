// 1. Memuat library PDF-lib
const script = document.createElement('script');
script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
document.head.appendChild(script);

// 2. Fungsi untuk mendownload file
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

// 3. Fungsi Gabungkan PDF (Versi Simpel & Pasti Berhasil)
async function mergePDFs(files) {
    if (typeof PDFLib === 'undefined') {
        alert("Tunggu bentar ya, mesin PDF sedang bersiap...");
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
    } catch (error) {
        alert("Gagal menggabungkan: " + error.message);
    }
}

// 4. Mengatur Tombol di Halaman Utama
window.onload = () => {
    const cards = document.querySelectorAll('.tool-card');
    
    cards.forEach(card => {
        const title = card.innerText;
        
        // Jika kotak "Gabungkan PDF" diklik
        if (title.includes('Gabungkan PDF')) {
            card.addEventListener('click', () => {
                const fileInput = document.createElement('input');
                fileInput.type = 'file';
                fileInput.accept = 'application/pdf';
                fileInput.multiple = true; // Bisa pilih banyak file
                fileInput.onchange = (e) => {
                    if (e.target.files.length < 2) {
                        return alert("Pilih minimal 2 file PDF untuk digabungkan.");
                    }
                    alert("Sedang memproses...");
                    mergePDFs(e.target.files);
                };
                fileInput.click(); // Buka jendela pilih file
            });
        }
        
        // (Fungsi lain seperti Pisah PDF bisa ditambahkan nanti)
    });
};
