// Penyimpanan data program dan peserta
let program = [];
let peserta = [];

try {
  peserta = JSON.parse(localStorage.getItem("pesertaRuangSkill")) || [];

  if (!Array.isArray(peserta)) {
    peserta = [];
  }
} catch (error) {
  peserta = [];
}

// Format mata uang
function rupiah(angka) {
  if (angka === 0) {
    return "Gratis";
  }

  return "Rp" + angka.toLocaleString("id-ID");
}

// Navigasi halaman
function bukaHalaman(id) {
  if (!document.getElementById(id)) {
    return;
  }

  $(".page").hide();
  $("#" + id).fadeIn(250);

  $(".nav-btn").removeClass("active");
  $('.nav-btn[data-page="' + id + '"]').addClass("active");

  window.scrollTo(0, 0);
}

document.querySelectorAll(".nav-btn").forEach(function (tombol) {
  tombol.addEventListener("click", function () {
    bukaHalaman(this.dataset.page);
  });
});

document.getElementById("jelajahi").addEventListener("click", function () {
  bukaHalaman("program");
});

$(".logo").click(function (event) {
  event.preventDefault();
  bukaHalaman("beranda");
});

// Notifikasi
function notifikasi(teks) {
  $("#toast").stop(true, true).text(teks).fadeIn().delay(2500).fadeOut();
}

// AJAX untuk mengambil data JSON
$(document).ready(function () {
  $("#statusAjax").text("Sedang memuat program pelatihan...");

  $.ajax({
    url: "data.json",
    method: "GET",
    dataType: "json",

    success: function (data) {
      program = data;

      tampilProgram(program);

      $("#programBeranda").html($("#daftarProgram").html());

      isiPilihanProgram();

      $("#statusAjax").text(program.length + " program pelatihan tersedia.");
    },

    error: function () {
      $("#statusAjax").text(
        "Data gagal dimuat. Jalankan website menggunakan Live Server.",
      );
    },
  });

  tampilPeserta();
});

// Menampilkan program pelatihan
function tampilProgram(data) {
  $("#daftarProgram").empty();

  if (data.length === 0) {
    $("#daftarProgram").append($("<p>").text("Program tidak ditemukan."));
    return;
  }

  for (let i = 0; i < data.length; i++) {
    let item = data[i];

    let kartu = $("<article>").addClass("program-card");

    let gambar = $("<img>").attr({
      src: item.gambar,
      alt: item.nama,
    });

    let isi = $("<div>").addClass("card-content");

    isi.append($("<span>").addClass("badge").text(item.kategori));
    isi.append($("<h3>").text(item.nama));
    isi.append($("<p>").text(item.deskripsi));
    isi.append($("<p>").text("Jadwal: " + item.jadwal));
    isi.append($("<p>").text("Durasi: " + item.durasi));
    isi.append($("<div>").addClass("price").text(rupiah(item.biaya)));

    let aksi = $("<div>").addClass("card-actions");

    let detail = $("<button>").addClass("detail-btn").text("Lihat Materi");

    let daftar = $("<button>")
      .addClass("primary-btn daftar-btn")
      .attr("data-id", item.id)
      .text("Daftar");

    aksi.append(detail, daftar);

    let materi = $("<div>")
      .addClass("materi-detail")
      .text("Materi: " + item.materi);

    isi.append(aksi, materi);
    kartu.append(gambar, isi);

    $("#daftarProgram").append(kartu);
  }
}

// Event jQuery pada elemen dinamis
$("#daftarProgram, #programBeranda").on("click", ".detail-btn", function () {
  let detail = $(this).closest(".card-content").find(".materi-detail");

  detail.stop(true, true).slideToggle();
});

$("#daftarProgram, #programBeranda").on("click", ".daftar-btn", function () {
  let id = $(this).attr("data-id");

  $("#pilihanProgram").val(id);

  tampilRingkasan();
  bukaHalaman("pendaftaran");
});

$("#daftarProgram, #programBeranda").on(
  "mouseenter",
  ".program-card",
  function () {
    $(this).addClass("hover");
  },
);

$("#daftarProgram, #programBeranda").on(
  "mouseleave",
  ".program-card",
  function () {
    $(this).removeClass("hover");
  },
);

// Pencarian program
$("#cariProgram").on("input keyup", function () {
  let kata = $(this).val().toLowerCase();
  let hasil = [];

  for (let i = 0; i < program.length; i++) {
    let item = program[i];

    if (
      !item.nama.toLowerCase().includes(kata) &&
      !item.kategori.toLowerCase().includes(kata) &&
      !item.materi.toLowerCase().includes(kata)
    ) {
      continue;
    }

    hasil.push(item);
  }

  tampilProgram(hasil);
});

// Mengisi pilihan program
function isiPilihanProgram() {
  $("#pilihanProgram")
    .empty()
    .append($("<option>").val("").text("Pilih program"));

  for (let i = 0; i < program.length; i++) {
    $("#pilihanProgram").append(
      $("<option>").val(program[i].id).text(program[i].nama),
    );
  }
}

// Menampilkan ringkasan program
function tampilRingkasan() {
  let id = $("#pilihanProgram").val();
  let pilihan = null;

  for (let i = 0; i < program.length; i++) {
    if (String(program[i].id) === id) {
      pilihan = program[i];
      break;
    }
  }

  if (pilihan) {
    $("#ringkasanNama").text(pilihan.nama);
    $("#ringkasanMateri").text("Materi: " + pilihan.materi);
    $("#ringkasanJadwal").text("Jadwal: " + pilihan.jadwal);
    $("#ringkasanBiaya").text(rupiah(pilihan.biaya));
  } else {
    $("#ringkasanNama").text("Belum memilih program");
    $("#ringkasanMateri").text(
      "Materi akan ditampilkan setelah program dipilih.",
    );
    $("#ringkasanJadwal").text("");
    $("#ringkasanBiaya").text("");
  }
}

document
  .getElementById("pilihanProgram")
  .addEventListener("change", tampilRingkasan);

// Validasi formulir
function pesanForm(teks, jenis) {
  let pesan = document.getElementById("pesan");

  pesan.textContent = teks;
  pesan.className = jenis;
}

document
  .getElementById("formDaftar")
  .addEventListener("submit", function (event) {
    event.preventDefault();

    let nama = document.getElementById("nama").value.trim();
    let email = document.getElementById("email").value.trim();
    let telepon = document.getElementById("telepon").value.trim();
    let idProgram = document.getElementById("pilihanProgram").value;
    let alasan = document.getElementById("alasan").value.trim();

    let polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let polaTelepon = /^08[0-9]{8,11}$/;

    if (nama.length < 3) {
      pesanForm("Nama lengkap minimal 3 karakter.", "error");
      return;
    }

    if (!polaEmail.test(email)) {
      pesanForm("Masukkan alamat email yang valid.", "error");
      return;
    }

    if (!polaTelepon.test(telepon)) {
      pesanForm(
        "Nomor telepon harus diawali 08 dan terdiri dari 10–13 angka.",
        "error",
      );
      return;
    }

    if (idProgram === "") {
      pesanForm("Silakan pilih program pelatihan.", "error");
      return;
    }

    if (alasan === "") {
      pesanForm("Alasan mengikuti pelatihan wajib diisi.", "error");
      return;
    }

    let pilihan = program.find(function (item) {
      return String(item.id) === idProgram;
    });

    if (!pilihan) {
      pesanForm("Program tidak tersedia.", "error");
      return;
    }

    // Memeriksa pendaftaran ganda
    for (let i = 0; i < peserta.length; i++) {
      if (
        peserta[i].email.toLowerCase() === email.toLowerCase() &&
        peserta[i].program === pilihan.nama
      ) {
        pesanForm("Email tersebut sudah terdaftar pada program ini.", "error");
        return;
      }
    }

    // Menambahkan data ke array
    let dataBaru = {
      id: Date.now(),
      nama: nama,
      email: email,
      telepon: telepon,
      program: pilihan.nama,
      biaya: pilihan.biaya,
      alasan: alasan,
    };

    peserta.push(dataBaru);

    simpanData();
    tampilPeserta();

    this.reset();
    tampilRingkasan();

    pesanForm("Pendaftaran berhasil!", "success");
    notifikasi("Data peserta berhasil ditambahkan.");
  });

// Menyimpan data menggunakan localStorage
function simpanData() {
  try {
    localStorage.setItem("pesertaRuangSkill", JSON.stringify(peserta));
  } catch (error) {
    alert("Data tidak dapat disimpan permanen pada browser.");
  }
}

// Menampilkan data peserta menggunakan DOM
function tampilPeserta(kata = "") {
  let tabel = document.getElementById("tabelPeserta");

  tabel.innerHTML = "";

  document.getElementById("totalPeserta").textContent = peserta.length;

  let nomor = 1;

  for (let i = 0; i < peserta.length; i++) {
    let item = peserta[i];

    if (!item.nama.toLowerCase().includes(kata.toLowerCase())) {
      continue;
    }

    let baris = document.createElement("tr");

    let dataKolom = [
      nomor,
      item.nama,
      item.email,
      item.telepon,
      item.program,
      rupiah(item.biaya),
    ];

    for (let j = 0; j < dataKolom.length; j++) {
      let kolom = document.createElement("td");
      kolom.textContent = dataKolom[j];
      baris.appendChild(kolom);
    }

    let aksi = document.createElement("td");
    let tombol = document.createElement("button");

    tombol.textContent = "Hapus";
    tombol.className = "hapus-btn";
    tombol.dataset.id = item.id;

    aksi.appendChild(tombol);
    baris.appendChild(aksi);
    tabel.appendChild(baris);

    nomor++;
  }

  if (nomor === 1) {
    let baris = document.createElement("tr");
    let kolom = document.createElement("td");

    kolom.colSpan = 7;
    kolom.className = "empty";
    kolom.textContent = "Belum ada data peserta yang ditemukan.";

    baris.appendChild(kolom);
    tabel.appendChild(baris);
  }
}

// Pencarian peserta
$("#cariPeserta").keyup(function () {
  tampilPeserta($(this).val());
});

// Menghapus data peserta
$("#tabelPeserta").on("click", ".hapus-btn", function () {
  let id = Number($(this).attr("data-id"));

  if (confirm("Apakah data peserta ingin dihapus?")) {
    peserta = peserta.filter(function (item) {
      return item.id !== id;
    });

    $(this).closest("tr").remove();

    simpanData();
    tampilPeserta($("#cariPeserta").val());

    notifikasi("Data peserta berhasil dihapus.");
  }
});

// Efek focus dan blur
$("#formDaftar input, #formDaftar textarea").focus(function () {
  $(this).css("background-color", "#eff6ff");
});

$("#formDaftar input, #formDaftar textarea").blur(function () {
  $(this).css("background-color", "#ffffff");
});

// FAQ interaktif
$(".faq-question").click(function () {
  let jawaban = $(this).next(".faq-answer");
  let terbuka = jawaban.is(":visible");

  $(".faq-answer").stop(true, true).slideUp();
  $(".faq-question span").text("+");

  if (!terbuka) {
    jawaban.stop(true, true).slideDown();
    $(this).find("span").text("−");
  }
});
