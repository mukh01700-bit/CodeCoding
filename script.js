/* =================================
   KONEKSI DAN DATA SUPABASE
================================= */

let dataSoal = {};
let daftarSoal = [];

let indexEdit = null;
let idEdit = null;
let gambarSaatIni = "";


/* =================================
   KEAMANAN TAMPILAN TEKS
================================= */

function escapeHTML(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, function(huruf) {
        const karakter = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return karakter[huruf];
    });
}


/* =================================
   AMBIL DATA DARI SUPABASE
================================= */

async function ambilDataSoal() {

    const { data, error } = await supabaseClient
        .from("soal")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.error("Gagal mengambil soal:", error.message);
        alert("Gagal mengambil data soal dari database.");
        return;
    }

    daftarSoal = data || [];

    dataSoal = {};

    daftarSoal.forEach(function(soal) {

        if (!dataSoal[soal.kategori]) {
            dataSoal[soal.kategori] = [];
        }

        dataSoal[soal.kategori].push(soal);

    });
}


/* =================================
   HALAMAN UTAMA
================================= */

function tampilkanSoal(kategori) {

    localStorage.setItem("kategori", kategori);

    window.location.href = "kategori.html";
}


/* =================================
   HALAMAN KATEGORI
================================= */

function tampilkanDaftarKategori() {

    const judul = document.getElementById("judul-kategori");
    const isi = document.getElementById("isi-soal");

    if (!judul || !isi) return;

    const kategori = localStorage.getItem("kategori");

    judul.innerText = "Soal " + (kategori || "");

    isi.innerHTML = "";

    const soalKategori = dataSoal[kategori] || [];

    if (soalKategori.length === 0) {
        isi.innerHTML = "<p>Belum ada soal di kategori ini.</p>";
        return;
    }

    soalKategori.forEach(function(soal, index) {

        isi.innerHTML += `
            <div class="soal">
                <h3>Soal ${index + 1}</h3>
                <p>${escapeHTML(soal.judul)}</p>

                <button onclick="bukaDetail('${escapeHTML(kategori)}', ${index})">
                    Lihat Soal
                </button>
            </div>
        `;

    });
}


/* =================================
   HALAMAN DETAIL
================================= */

function bukaDetail(kategori, index) {

    localStorage.setItem("kategori", kategori);
    localStorage.setItem("indexSoal", index);

    window.location.href = "detail-soal.html";
}


function tampilkanDetail() {

    const judul = document.getElementById("judul-soal");

    if (!judul) return;

    const kategori = localStorage.getItem("kategori");
    const index = Number(localStorage.getItem("indexSoal"));

    const soal = dataSoal[kategori]?.[index];

    if (!soal) {
        judul.innerText = "Soal tidak ditemukan";
        return;
    }

    judul.innerText = soal.judul;

    document.getElementById("deskripsi-soal").innerText =
        soal.deskripsi;

    document.getElementById("contoh-input").innerText =
        soal.contoh_input || "";

    document.getElementById("contoh-output").innerText =
        soal.contoh_output || "";

    const wadah = document.getElementById("wadah-gambar");

    if (soal.gambar_url) {

        wadah.innerHTML = `
            <h3>Foto Contoh Output</h3>
            <img
                src="${escapeHTML(soal.gambar_url)}"
                class="gambar-output"
                alt="Contoh output"
            >
        `;

    } else {

        wadah.innerHTML = "";

    }
}


/* =================================
   JALANKAN SESUAI HALAMAN
================================= */

async function mulaiCodeClass() {

    await ambilDataSoal();

    tampilkanDaftarKategori();
    tampilkanDetail();
    tampilkanAdmin();

}

/* =================================
   ADMIN: STATISTIK
================================= */

function tampilkanStatistikAdmin() {

    const totalSoal = document.getElementById("total-soal");
    const totalKategori = document.getElementById("total-kategori");

    if (!totalSoal) return;

    totalSoal.innerText = daftarSoal.length;

    totalKategori.innerText = Object.keys(dataSoal).length;
}


/* =================================
   ADMIN: DAFTAR SOAL
================================= */

function tampilkanAdmin() {

    const daftar = document.getElementById("daftar-admin");

    if (!daftar) return;

    daftar.innerHTML = "";

    if (daftarSoal.length === 0) {
        daftar.innerHTML = `
            <p>Belum ada soal. Silakan tambahkan soal baru.</p>
        `;

        tampilkanStatistikAdmin();
        return;
    }

    Object.keys(dataSoal).forEach(function(kategori) {

        dataSoal[kategori].forEach(function(soal, index) {

            daftar.innerHTML += `
                <div class="admin-item">

                    <div>
                        <span class="admin-kategori">
                            ${escapeHTML(kategori)}
                        </span>

                        <h3>${escapeHTML(soal.judul)}</h3>

                        <p>${escapeHTML(soal.deskripsi)}</p>
                    </div>

                    <div class="admin-item-actions">

                        <button onclick="editSoal('${escapeHTML(kategori)}', ${index})">
                            Edit
                        </button>

                        <button
                            class="btn-hapus"
                            onclick="hapusSoal(${soal.id})">
                            Hapus
                        </button>

                    </div>

                </div>
            `;
        });
    });

    tampilkanStatistikAdmin();
}


/* =================================
   ADMIN: TAMBAH DAN EDIT SOAL
================================= */

const formAdmin = document.getElementById("form-soal");

if (formAdmin) {

    formAdmin.addEventListener("submit", async function(event) {

        event.preventDefault();

        const kategori = document.getElementById("kategori").value;

        const soalBaru = {
            kategori: kategori,
            judul: document.getElementById("judul").value.trim(),
            deskripsi: document.getElementById("deskripsi").value.trim(),
            contoh_input: document.getElementById("input-soal").value,
            contoh_output: document.getElementById("output-soal").value,
            gambar_url: gambarSaatIni
        };

        if (!soalBaru.judul || !soalBaru.deskripsi || !kategori) {
            alert("Lengkapi semua data wajib!");
            return;
        }

        let hasil;

        if (idEdit !== null) {

            hasil = await supabaseClient
                .from("soal")
                .update(soalBaru)
                .eq("id", idEdit);

        } else {

            hasil = await supabaseClient
                .from("soal")
                .insert([soalBaru]);

        }

        if (hasil.error) {
            alert("Gagal menyimpan soal: " + hasil.error.message);
            return;
        }

        alert(
            idEdit !== null
                ? "Soal berhasil diperbarui!"
                : "Soal berhasil ditambahkan!"
        );

        resetFormAdmin();

        await ambilDataSoal();
        tampilkanAdmin();

    });
}

/* =================================
   ADMIN: UPLOAD GAMBAR SUPABASE
================================= */

const inputGambar = document.getElementById("gambar-soal");

if (inputGambar) {

    inputGambar.addEventListener("change", async function() {

        const file = this.files[0];

        if (!file) return;

        // Validasi format gambar
        if (!file.type.startsWith("image/")) {
            alert("File harus berupa gambar!");
            this.value = "";
            return;
        }

        // Maksimal 1 MB
        if (file.size > 1024 * 1024) {
            alert("Ukuran gambar maksimal 1 MB!");
            this.value = "";
            return;
        }

        const namaFile = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

        const { data, error } = await supabaseClient
            .storage
            .from("gambar-soal")
            .upload(namaFile, file);

        if (error) {
            alert("Upload gagal: " + error.message);
            this.value = "";
            return;
        }

        // Ambil URL publik
        const { data: urlData } = supabaseClient
            .storage
            .from("gambar-soal")
            .getPublicUrl(data.path);

        gambarSaatIni = urlData.publicUrl;

        this.value="";

        // Tampilkan preview
        const preview = document.getElementById("preview-gambar");

        preview.src = gambarSaatIni;
        preview.hidden = false;

        alert("Gambar berhasil diunggah!");

    });

}


/* =================================
   ADMIN: EDIT SOAL
================================= */

function editSoal(kategori, index) {

    const soal = dataSoal[kategori][index];

    idEdit = soal.id;

    document.getElementById("judul").value = soal.judul;
    document.getElementById("kategori").value = soal.kategori;
    document.getElementById("deskripsi").value = soal.deskripsi;
    document.getElementById("input-soal").value = soal.contoh_input || "";
    document.getElementById("output-soal").value = soal.contoh_output || "";

    gambarSaatIni = soal.gambar_url || "";

    const preview = document.getElementById("preview-gambar");

    preview.src = gambarSaatIni;
    preview.hidden = !gambarSaatIni;

    document.getElementById("judul-form").innerText = "Edit Soal";
    document.getElementById("tombol-simpan").innerText = "Simpan Perubahan";
    document.getElementById("tombol-batal").hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


/* =================================
   ADMIN: HAPUS SOAL DAN GAMBAR
================================= */

async function hapusSoal(id) {

    const yakin = confirm("Yakin ingin menghapus soal ini?");

    if (!yakin) return;

    const soal = daftarSoal.find(function(item) {
        return Number(item.id) === Number(id);
    });

    if (!soal) {
        alert("Data soal tidak ditemukan!");
        return;
    }

    // Hapus gambar jika soal memiliki gambar
    if (soal.gambar_url) {

        try {

            const urlGambar = new URL(soal.gambar_url);

            const penandaPath =
                "/storage/v1/object/public/gambar-soal/";

            const posisiPath =
                urlGambar.pathname.indexOf(penandaPath);

            // Jangan lanjut jika path tidak dikenali
            if (posisiPath === -1) {
                alert("Format URL gambar tidak dikenali. Soal tidak dihapus.");
                return;
            }

            const namaFile = decodeURIComponent(
                urlGambar.pathname.substring(
                    posisiPath + penandaPath.length
                )
            );

            console.log("Path gambar yang akan dihapus:", namaFile);

            const { data, error: errorGambar } =
                await supabaseClient
                    .storage
                    .from("gambar-soal")
                    .remove([namaFile]);

            if (errorGambar) {
                alert("Gagal menghapus gambar: " + errorGambar.message);
                return;
            }

            console.log("Hasil penghapusan gambar:", data);

        } catch (error) {

            alert("Terjadi kesalahan saat menghapus gambar: " + error.message);
            return;

        }
    }

    // Hapus data soal setelah gambar berhasil dihapus
    const { error } = await supabaseClient
        .from("soal")
        .delete()
        .eq("id", id);

    if (error) {
        alert("Gambar terhapus, tetapi data soal gagal dihapus: " + error.message);
        return;
    }

    alert("Soal dan gambar berhasil dihapus!");

    await ambilDataSoal();
    tampilkanAdmin();
}


/* =================================
   ADMIN: RESET FORM
================================= */

function resetFormAdmin() {

    if (!formAdmin) return;

    formAdmin.reset();

    idEdit = null;
    gambarSaatIni = "";

    document.getElementById("preview-gambar").hidden = true;

    document.getElementById("judul-form").innerText =
        "Tambah Soal Baru";

    document.getElementById("tombol-simpan").innerText =
        "Tambahkan Soal";

    document.getElementById("tombol-batal").hidden = true;
}

mulaiCodeClass();