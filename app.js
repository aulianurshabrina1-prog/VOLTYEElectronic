// Toko Elektronik VOLT - AULIA NUR SHABRINA
// Data disimpan di localStorage: "produk" dan "transaksi"

var produk = JSON.parse(localStorage.getItem("produk"));
var transaksi = JSON.parse(localStorage.getItem("transaksi")) || [];

// kalau belum ada data, isi contoh dulu
if (produk == null) {
  produk = [
    { id: 1, nama: "Smartphone A12", kategori: "Smartphone", harga: 2500000, stok: 8 },
    { id: 2, nama: "Laptop Slim 14", kategori: "Laptop", harga: 7800000, stok: 4 },
    { id: 3, nama: "Earbuds Pro", kategori: "Audio", harga: 350000, stok: 15 },
    { id: 4, nama: "Kabel USB-C 1m", kategori: "Aksesoris", harga: 45000, stok: 3 }
  ];
  simpan();
}

function simpan() {
  localStorage.setItem("produk", JSON.stringify(produk));
  localStorage.setItem("transaksi", JSON.stringify(transaksi));
}

function rupiah(angka) {
  return "Rp" + Number(angka).toLocaleString("id-ID");
}

function ambil(id) {
  return document.getElementById(id);
}

function cariProduk(id) {
  for (var i = 0; i < produk.length; i++) {
    if (produk[i].id == id) return produk[i];
  }
  return null;
}

// tampilkan / hapus pesan error di bawah input
function error(idInput, idError, pesan) {
  ambil(idError).innerHTML = pesan;
  if (pesan != "") {
    ambil(idInput).classList.add("salah");
    return false;
  }
  ambil(idInput).classList.remove("salah");
  return true;
}

// ===== DASHBOARD =====
function dashboard() {
  var totalStok = 0;
  for (var i = 0; i < produk.length; i++) {
    totalStok += produk[i].stok;
  }

  var hariIni = new Date().toISOString().slice(0, 10);
  var omzet = 0;
  for (var j = 0; j < transaksi.length; j++) {
    if (transaksi[j].tanggal == hariIni) omzet += transaksi[j].total;
  }

  ambil("stats").innerHTML =
    '<div class="stat">Jenis produk<b>' + produk.length + "</b></div>" +
    '<div class="stat">Total stok<b>' + totalStok + " unit</b></div>" +
    '<div class="stat">Jumlah transaksi<b>' + transaksi.length + "</b></div>" +
    '<div class="stat">Omzet hari ini<b>' + rupiah(omzet) + "</b></div>";

  var html = "";
  for (var k = 0; k < produk.length; k++) {
    if (produk[k].stok <= 5) {
      html += "<li><span>" + produk[k].nama + '</span><span class="habis">' + produk[k].stok + " unit</span></li>";
    }
  }
  if (html == "") html = '<li class="kosong">Semua stok masih aman.</li>';
  ambil("lowStock").innerHTML = html;
}

// ===== PRODUK & STOK =====
function halamanProduk() {
  var form = ambil("formProduk");

  function tampilTabel() {
    var kata = ambil("cari").value.toLowerCase();
    var html = "";
    for (var i = 0; i < produk.length; i++) {
      var p = produk[i];
      if ((p.nama + " " + p.kategori).toLowerCase().indexOf(kata) == -1) continue;

      var infoStok;
      if (p.stok == 0) infoStok = '<span class="habis">Habis</span>';
      else if (p.stok <= 5) infoStok = '<span class="habis">' + p.stok + "</span>";
      else infoStok = '<span class="aman">' + p.stok + "</span>";

      html += "<tr><td>" + p.nama + '</td><td><span class="badge b-' + p.kategori + '">' + p.kategori + "</span></td>" +
        "<td>" + rupiah(p.harga) + "</td><td>" + infoStok + "</td><td>" +
        '<button class="btn kecil" data-aksi="stok" data-id="' + p.id + '">+Stok</button> ' +
        '<button class="btn kecil ghost" data-aksi="edit" data-id="' + p.id + '">Edit</button> ' +
        '<button class="btn kecil bahaya" data-aksi="hapus" data-id="' + p.id + '">Hapus</button></td></tr>';
    }
    if (html == "") html = '<tr><td colspan="5" class="kosong">Produk tidak ditemukan.</td></tr>';
    ambil("tbProduk").innerHTML = html;
  }

  function resetForm() {
    form.reset();
    ambil("pId").value = "";
    ambil("btnSimpan").innerHTML = "Simpan produk";
    ambil("btnBatal").hidden = true;
    error("pNama", "eNama", "");
    error("pKategori", "eKategori", "");
    error("pHarga", "eHarga", "");
    error("pStok", "eStok", "");
  }

  // validasi form
  function cekForm() {
    var ok = true;
    if (ambil("pNama").value.trim().length < 3) ok = error("pNama", "eNama", "Nama minimal 3 huruf") && ok;
    else error("pNama", "eNama", "");

    if (ambil("pKategori").value == "") ok = error("pKategori", "eKategori", "Kategori belum dipilih") && ok;
    else error("pKategori", "eKategori", "");

    if (ambil("pHarga").value <= 0) ok = error("pHarga", "eHarga", "Harga harus lebih dari 0") && ok;
    else error("pHarga", "eHarga", "");

    if (ambil("pStok").value === "" || ambil("pStok").value < 0) ok = error("pStok", "eStok", "Stok tidak boleh kosong/minus") && ok;
    else error("pStok", "eStok", "");
    return ok;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!cekForm()) return;

    var id = ambil("pId").value;
    if (id != "") {
      // mode edit
      var p = cariProduk(id);
      p.nama = ambil("pNama").value.trim();
      p.kategori = ambil("pKategori").value;
      p.harga = Number(ambil("pHarga").value);
      p.stok = Number(ambil("pStok").value);
      alert("Produk berhasil diubah");
    } else {
      produk.push({
        id: Date.now(),
        nama: ambil("pNama").value.trim(),
        kategori: ambil("pKategori").value,
        harga: Number(ambil("pHarga").value),
        stok: Number(ambil("pStok").value)
      });
      alert("Produk berhasil ditambahkan");
    }
    simpan();
    resetForm();
    tampilTabel();
  });

  ambil("tbProduk").addEventListener("click", function (e) {
    var aksi = e.target.getAttribute("data-aksi");
    if (aksi == null) return;
    var id = e.target.getAttribute("data-id");
    var p = cariProduk(id);

    if (aksi == "stok") {
      var tambah = parseInt(prompt("Tambah stok " + p.nama + " berapa?", "10"));
      if (tambah > 0) {
        p.stok += tambah;
        simpan();
        tampilTabel();
      }
    } else if (aksi == "edit") {
      ambil("pId").value = p.id;
      ambil("pNama").value = p.nama;
      ambil("pKategori").value = p.kategori;
      ambil("pHarga").value = p.harga;
      ambil("pStok").value = p.stok;
      ambil("btnSimpan").innerHTML = "Update produk";
      ambil("btnBatal").hidden = false;
    } else if (aksi == "hapus") {
      if (confirm("Yakin hapus " + p.nama + "?")) {
        var baru = [];
        for (var i = 0; i < produk.length; i++) {
          if (produk[i].id != id) baru.push(produk[i]);
        }
        produk = baru;
        simpan();
        tampilTabel();
      }
    }
  });

  ambil("btnBatal").addEventListener("click", resetForm);
  ambil("cari").addEventListener("keyup", tampilTabel);
  tampilTabel();
}

// ===== KASIR =====
function halamanKasir() {
  var keranjang = [];

  function isiPilihan() {
    var html = "";
    for (var i = 0; i < produk.length; i++) {
      var p = produk[i];
      var mati = p.stok == 0 ? " disabled" : "";
      html += '<option value="' + p.id + '"' + mati + ">" + p.nama + " - " + rupiah(p.harga) + " (stok " + p.stok + ")</option>";
    }
    ambil("sProduk").innerHTML = html;
  }

  function tampilKeranjang() {
    var html = "";
    var total = 0;
    for (var i = 0; i < keranjang.length; i++) {
      var k = keranjang[i];
      var sub = k.harga * k.qty;
      total += sub;
      html += "<li><span>" + k.nama + " x " + k.qty + "</span><span>" + rupiah(sub) +
        ' <button class="btn kecil bahaya" data-i="' + i + '">x</button></span></li>';
    }
    if (html == "") html = '<li class="kosong">Keranjang masih kosong</li>';
    ambil("keranjang").innerHTML = html;
    ambil("total").innerHTML = rupiah(total);
  }

  ambil("btnTambah").addEventListener("click", function () {
    var p = cariProduk(ambil("sProduk").value);
    var qty = parseInt(ambil("sQty").value);
    if (p == null || isNaN(qty) || qty < 1) {
      error("sQty", "eItem", "Jumlah minimal 1");
      return;
    }

    // cek apakah barang sudah ada di keranjang
    var sudah = null;
    for (var i = 0; i < keranjang.length; i++) {
      if (keranjang[i].id == p.id) sudah = keranjang[i];
    }
    var jumlahSekarang = sudah ? sudah.qty : 0;
    if (jumlahSekarang + qty > p.stok) {
      error("sQty", "eItem", "Stok " + p.nama + " tinggal " + p.stok);
      return;
    }
    error("sQty", "eItem", "");

    if (sudah) sudah.qty += qty;
    else keranjang.push({ id: p.id, nama: p.nama, harga: p.harga, qty: qty });
    tampilKeranjang();
  });

  ambil("keranjang").addEventListener("click", function (e) {
    var i = e.target.getAttribute("data-i");
    if (i != null) {
      keranjang.splice(i, 1);
      tampilKeranjang();
    }
  });

  ambil("btnBayar").addEventListener("click", function () {
    var nama = ambil("sPembeli").value.trim();
    var okNama = error("sPembeli", "ePembeli", nama.length < 3 ? "Nama pembeli minimal 3 huruf" : "");
    if (keranjang.length == 0) {
      ambil("eItem").innerHTML = "Keranjang masih kosong";
      return;
    }
    if (!okNama) return;

    var total = 0;
    for (var i = 0; i < keranjang.length; i++) {
      var p = cariProduk(keranjang[i].id);
      p.stok -= keranjang[i].qty; // stok berkurang
      total += keranjang[i].harga * keranjang[i].qty;
    }

    transaksi.unshift({
      id: "TRX" + Date.now().toString().slice(-6),
      tanggal: new Date().toISOString().slice(0, 10),
      pembeli: nama,
      items: keranjang,
      total: total
    });
    simpan();
    alert("Transaksi berhasil! Total " + rupiah(total));

    keranjang = [];
    ambil("sPembeli").value = "";
    ambil("eItem").innerHTML = "";
    isiPilihan();
    tampilKeranjang();
  });

  isiPilihan();
  tampilKeranjang();
}

// ===== RIWAYAT (pakai jQuery) =====
function halamanRiwayat() {
  var html = "";
  for (var i = 0; i < transaksi.length; i++) {
    var t = transaksi[i];
    var daftar = "";
    var teks = t.pembeli;
    for (var j = 0; j < t.items.length; j++) {
      var k = t.items[j];
      daftar += "<li><span>" + k.nama + " x " + k.qty + "</span><span>" + rupiah(k.harga * k.qty) + "</span></li>";
      teks += " " + k.nama;
    }
    html += '<article class="trx" data-tgl="' + t.tanggal + '" data-teks="' + teks.toLowerCase() + '" data-total="' + t.total + '">' +
      "<header><strong>" + t.id + " - " + t.pembeli + "</strong><span>" + t.tanggal + " | " + rupiah(t.total) + "</span></header>" +
      '<ul class="list detail">' + daftar + "</ul></article>";
  }
  if (html == "") html = '<p class="kosong">Belum ada transaksi.</p>';
  $("#riwayat").html(html);

  function filter() {
    var kata = $("#fCari").val().toLowerCase();
    var tgl = $("#fTanggal").val();
    var omzet = 0;
    var jumlah = 0;

    $(".trx").each(function () {
      var cocokKata = $(this).data("teks").indexOf(kata) != -1;
      var cocokTgl = tgl == "" || $(this).data("tgl") == tgl;
      if (cocokKata && cocokTgl) {
        $(this).show();
        omzet += Number($(this).data("total"));
        jumlah++;
      } else {
        $(this).hide();
      }
    });
    $("#omzet").text(rupiah(omzet));
    $("#jumlah").text(jumlah);
  }

  $("#fCari").on("keyup", filter);
  $("#fTanggal").on("change", filter);
  $("#fReset").on("click", function () {
    $("#fCari").val("");
    $("#fTanggal").val("");
    filter();
  });
  // klik transaksi untuk lihat detail barang
  $("#riwayat").on("click", ".trx header", function () {
    $(this).next(".detail").slideToggle();
  });
  filter();
}

// ===== jalankan sesuai halaman =====
var halaman = document.body.getAttribute("data-page");
var menu = document.querySelectorAll("nav a");
for (var m = 0; m < menu.length; m++) {
  if (menu[m].getAttribute("data-n") == halaman) menu[m].classList.add("aktif");
}
if (halaman == "dashboard") dashboard();
if (halaman == "produk") halamanProduk();
if (halaman == "penjualan") halamanKasir();
if (halaman == "riwayat") halamanRiwayat();
