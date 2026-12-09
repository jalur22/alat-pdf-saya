// 1. Memuat library PDF-lib dari internet
const script = document.createElement('script');
script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
document.head.appendChild(script);

script.onload = () => {
    console.log("PDF-lib siap digunakan!");
};

// 2. Fungsi untuk menggabungkan PDF
async function mergePDFs(files) {
    // Pastikan library sudah termuat
    if (typeof PDFLib === 'undefined') {
        alert("Tunggu sebentar, mesin PDF sedang memuat... Coba klik lagi.");
        return;
    }

    const { PDFDocument } = PDFLib;
    
    // Buat dokumen PDF baru yang kosong
    const mergedPdf = await PDFDocument.create();

    // Looping setiap file yang diupload pengguna
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Baca file sebagai data mentah
        const arrayBuffer = await file.arrayBuffer();
        
        // Muat file PDF tersebut
        const pdf = await PDFDocument.load(arrayBuffer);
        
        // Salin semua halaman dari file ini
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        
        // Masukkan halaman yang disalin ke dokumen baru
        copiedPages.forEach((page) => {
            mergedPdf.addPage(page);
        });
    }

    // Simpan hasil gabungan
    const mergedPdfBytes = await mergedPdf.save();
    
    // Buat file hasil untuk diunduh
    const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    
    // Buat link unduhan otomatis
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Hasil_Gabungan_PDF.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    alert("Berhasil! PDF kamu telah digabungkan dan diunduh.");
}

// 3. Menghubungkan tombol "Gabungkan PDF" dengan fungsi di atas
window.onload = () => {
    // Cari kotak yang ada tulisan "Gabungkan PDF"
    const cards = document.querySelectorAll('.tool-card');
    let mergeCard = null;
    
    cards.forEach(card => {
        if (card.innerText.includes('Gabungkan PDF')) {
            mergeCard = card;
        }
    });

    if (mergeCard) {
        // Jika kotak gabungkan diklik
        mergeCard.addEventListener('click', () => {
            // Buat input file tersembunyi
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'application/pdf';
            fileInput.multiple = true; // Bisa pilih banyak file
            
            // Ketika pengguna selesai memilih file
            fileInput.onchange = (e) => {
                const files = e.target.files;
                if (files.length < 2) {
                    alert("Pilih minimal 2 file PDF untuk digabungkan.");
                    return;
                }
                alert("Sedang memproses " + files.length + " file...");
                mergePDFs(files);
            };
            
            // Buka jendela pilih file
            fileInput.click();
        });
    }
};
