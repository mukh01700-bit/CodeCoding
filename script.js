/* =================================
   DATA BANK SOAL
================================= */

const DATA_KEY = "codeclass_data";

const soalAwal = {};

function ambilDataSoal() {

    const dataTersimpan = localStorage.getItem(DATA_KEY);

    if (dataTersimpan) {
        try {
            const data = JSON.parse(dataTersimpan);

            if (data && typeof data === "object") {
                return data;
            }

        } catch (error) {
            console.error("Data soal rusak:", error);
        }
    }

    localStorage.setItem(DATA_KEY, JSON.stringify(soalAwal));

    return {};
}

let dataSoal = ambilDataSoal();


/* =================================
   LOAD DAN SIMPAN DATA
================================= */

function simpanDataSoal() {

    try {
        localStorage.setItem(
            DATA_KEY,
            JSON.stringify(dataSoal)
        );

        return true;

    } catch (error) {

        alert("Penyimpanan penuh. Gunakan gambar yang lebih kecil.");

        return false;
    }
}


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

    if (!kategori || !dataSoal[kategori]) {

        isi.innerHTML = `
            <p>Belum ada soal di kategori ini.</p>
        `;

        return;
    }

    if (dataSoal[kategori].length === 0) {

        isi.innerHTML = `
            <p>Belum ada soal di kategori ini.</p>
        `;

        return;
    }

    dataSoal[kategori].forEach(function(soal, index) {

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

    if (
        !dataSoal[kategori] ||
        !dataSoal[kategori][index]
    ) {

        judul.innerText = "Soal tidak ditemukan";

        return;
    }

    const soal = dataSoal[kategori][index];

    judul.innerText = soal.judul;

    document.getElementById("deskripsi-soal").innerText =
        soal.deskripsi;

    document.getElementById("contoh-input").innerText =
        soal.input;

    document.getElementById("contoh-output").innerText =
        soal.output;

    const wadah = document.getElementById("wadah-gambar");

    if (soal.gambar) {

        wadah.innerHTML = `

            <h3>Foto Contoh Output</h3>

            <img
                src="${soal.gambar}"
                class="gambar-output"
                alt="Contoh output"
            >

        `;

    } else {

        wadah.innerHTML = "";

    }
}


/* =================================
   ADMIN: STATISTIK
================================= */

function tampilkanStatistikAdmin() {

    const totalSoal = document.getElementById("total-soal");

    if (!totalSoal) return;

    let jumlah = 0;

    Object.values(dataSoal).forEach(function(daftar) {

        jumlah += daftar.length;

    });

    totalSoal.innerText = jumlah;

    document.getElementById("total-kategori").innerText =
        Object.keys(dataSoal).length;
}


/* =================================
   ADMIN: TAMBAH DAN EDIT SOAL
================================= */

let indexEdit = null;

let kategoriEdit = null;

let gambarSaatIni = "";

const formAdmin = document.getElementById("form-soal");

if (formAdmin) {

    const inputGambar = document.getElementById("gambar-soal");

    inputGambar.addEventListener("change", function() {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {

            alert("File harus berupa gambar!");

            this.value = "";

            return;
        }

        if (file.size > 1024 * 1024) {

            alert("Ukuran gambar maksimal 1 MB!");

            this.value = "";

            return;
        }

        const reader = new FileReader();

        reader.onload = function(event) {

            gambarSaatIni = event.target.result;

            const preview = document.getElementById("preview-gambar");

            preview.src = gambarSaatIni;

            preview.hidden = false;

        };

        reader.readAsDataURL(file);

    });


    formAdmin.addEventListener("submit", function(event) {

        event.preventDefault();

        const kategori = document.getElementById("kategori").value;

        const soalBaru = {

            judul: document.getElementById("judul").value.trim(),

            deskripsi: document.getElementById("deskripsi").value.trim(),

            input: document.getElementById("input-soal").value,

            output: document.getElementById("output-soal").value,

            gambar: gambarSaatIni

        };

        if (!soalBaru.judul || !soalBaru.deskripsi) {

            alert("Judul dan deskripsi wajib diisi!");

            return;
        }

        if (!kategori) {

            alert("Silakan pilih kategori!");

            return;
        }

        if (indexEdit !== null) {

            if (kategori !== kategoriEdit) {

                dataSoal[kategoriEdit].splice(indexEdit, 1);

                if (!dataSoal[kategori]) {
                    dataSoal[kategori] = [];
                }

                dataSoal[kategori].push(soalBaru);

            } else {

                dataSoal[kategori][indexEdit] = soalBaru;

            }

        } else {

            if (!dataSoal[kategori]) {
                dataSoal[kategori] = [];
            }

            dataSoal[kategori].push(soalBaru);

        }

        if (!simpanDataSoal()) return;

        alert(
            indexEdit !== null
                ? "Soal berhasil diperbarui!"
                : "Soal berhasil ditambahkan!"
        );

        resetFormAdmin();

        tampilkanAdmin();

    });

}


/* =================================
   ADMIN: DAFTAR SOAL
================================= */

function tampilkanAdmin() {

    const daftar = document.getElementById("daftar-admin");

    if (!daftar) return;

    daftar.innerHTML = "";

    let adaSoal = false;

    Object.keys(dataSoal).forEach(function(kategori) {

        dataSoal[kategori].forEach(function(soal, index) {

            adaSoal = true;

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
                            onclick="hapusSoal('${escapeHTML(kategori)}', ${index})"
                        >
                            Hapus
                        </button>

                    </div>

                </div>

            `;

        });

    });

    if (!adaSoal) {

        daftar.innerHTML = `
            <p>Belum ada soal. Silakan tambahkan soal baru.</p>
        `;

    }

    tampilkanStatistikAdmin();

}


/* =================================
   ADMIN: EDIT SOAL
================================= */

function editSoal(kategori, index) {

    const soal = dataSoal[kategori][index];

    indexEdit = index;

    kategoriEdit = kategori;

    document.getElementById("judul").value =
        soal.judul;

    document.getElementById("kategori").value =
        kategori;

    document.getElementById("deskripsi").value =
        soal.deskripsi;

    document.getElementById("input-soal").value =
        soal.input;

    document.getElementById("output-soal").value =
        soal.output;

    gambarSaatIni = soal.gambar || "";

    const preview = document.getElementById("preview-gambar");

    preview.src = gambarSaatIni;

    preview.hidden = !gambarSaatIni;

    document.getElementById("judul-form").innerText =
        "Edit Soal";

    document.getElementById("tombol-simpan").innerText =
        "Simpan Perubahan";

    document.getElementById("tombol-batal").hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =================================
   ADMIN: HAPUS SOAL
================================= */

function hapusSoal(kategori, index) {

    const yakin = confirm(
        "Apakah kamu yakin ingin menghapus soal ini?"
    );

    if (!yakin) return;

    dataSoal[kategori].splice(index, 1);

    if (!simpanDataSoal()) return;

    tampilkanAdmin();

}


/* =================================
   ADMIN: RESET FORM
================================= */

function resetFormAdmin() {

    if (!formAdmin) return;

    formAdmin.reset();

    indexEdit = null;

    kategoriEdit = null;

    gambarSaatIni = "";

    document.getElementById("preview-gambar").hidden = true;

    document.getElementById("judul-form").innerText =
        "Tambah Soal Baru";

    document.getElementById("tombol-simpan").innerText =
        "Tambahkan Soal";

    document.getElementById("tombol-batal").hidden = true;

}


/* =================================
   JALANKAN SESUAI HALAMAN
================================= */

tampilkanDaftarKategori();

tampilkanDetail();

tampilkanAdmin();