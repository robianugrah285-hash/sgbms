const STORAGE_KEY = 'sgbms_web_db_v1';

// Data contoh awal agar aplikasi langsung siap dicoba di GitHub Pages
const SEED_DATA = {
  units: [
    {
      ID_Unit: 'UNIT00001',
      Nama_Unit: 'Pisang Kembung Sarasa',
      Deskripsi: 'Unit kuliner pisang kembung aneka topping',
      Status: 'Aktif'
    },
    {
      ID_Unit: 'UNIT00002',
      Nama_Unit: 'Sadaya Kopi & Snack',
      Deskripsi: 'Unit minuman kopi dan camilan',
      Status: 'Aktif'
    }
  ],
  products: [
    { ID_Produk: 'PR00001', ID_Unit: 'UNIT00001', Nama_Produk: 'Pisang Kembung Cokelat Lumer', Harga_Jual: 15000, Status: 'Aktif' },
    { ID_Produk: 'PR00002', ID_Unit: 'UNIT00001', Nama_Produk: 'Pisang Kembung Keju Susu', Harga_Jual: 16000, Status: 'Aktif' },
    { ID_Produk: 'PR00003', ID_Unit: 'UNIT00002', Nama_Produk: 'Es Kopi Susu Gula Aren', Harga_Jual: 18000, Status: 'Aktif' }
  ],
  hpp: [
    { ID_HPP: 'HPP00001', ID_Unit: 'UNIT00001', ID_Produk: 'PR00001', Komponen_Biaya: 'Pisang & Tepung Adonan', Biaya_Per_Porsi: 4500 },
    { ID_HPP: 'HPP00002', ID_Unit: 'UNIT00001', ID_Produk: 'PR00001', Komponen_Biaya: 'Selai Cokelat & Kemasan', Biaya_Per_Porsi: 3000 },
    { ID_HPP: 'HPP00003', ID_Unit: 'UNIT00001', ID_Produk: 'PR00002', Komponen_Biaya: 'Pisang, Keju & Susu', Biaya_Per_Porsi: 8000 },
    { ID_HPP: 'HPP00004', ID_Unit: 'UNIT00002', ID_Produk: 'PR00003', Komponen_Biaya: 'Espresso, Susu & Cup', Biaya_Per_Porsi: 7500 }
  ],
  sales: [
    {
      ID_Transaksi: 'TRX00001',
      ID_Unit: 'UNIT00001',
      Tanggal: '2026-12-15',
      Metode: 'QRIS',
      Total: 30000,
      Bayar: 30000,
      Kembalian: 0,
      Status_Pembayaran: 'Lunas'
    }
  ],
  saleDetails: [
    {
      ID_Detail: 'DTL00001',
      ID_Unit: 'UNIT00001',
      ID_Transaksi: 'TRX00001',
      ID_Produk: 'PR00001',
      Qty: 2,
      Harga: 15000,
      HPP: 7500,
      Total_HPP: 15000,
      Subtotal: 30000
    }
  ],
  orders: [
    {
      ID_Pesanan: 'ORD00001',
      ID_Unit: 'UNIT00001',
      Tanggal: '2026-12-15',
      Pelanggan: 'Budi Santoso',
      Kontak: '08123456789',
      Metode: 'Ambil di tempat',
      Catatan: 'Topping dipisah',
      Total: 45000,
      Status: 'Baru'
    }
  ],
  expenses: [
    {
      ID_Pengeluaran: 'EXP00001',
      ID_Unit: 'UNIT00001',
      Tanggal: '2026-12-15',
      Kategori: 'Operasional',
      Keterangan: 'Gas LPG & Minyak Goreng',
      Jumlah: 50000
    }
  ]
};

// ==========================================
// DATABASE HELPER (localStorage)
// ==========================================

function loadDb() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    saveDb(SEED_DATA);
    return structuredClone(SEED_DATA);
  }
  return JSON.parse(raw);
}

function saveDb(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function nextId(prefix, list, key) {
  let max = 0;
  list.forEach((item) => {
    const val = String(item[key] || '');
    const num = Number(val.replace(prefix, ''));
    if (val.startsWith(prefix) && Number.isFinite(num)) {
      max = Math.max(max, num);
    }
  });
  return prefix + String(max + 1).padStart(5, '0');
}

// ==========================================
// STATE & UI HELPER
// ==========================================

const state = {
  unitId: '',
  page: 'dashboard'
};

const $ = (id) => document.getElementById(id);
const formatRupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

function escapeHtml(value) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, (c) => map[c]);
}

function renderTable(headers, rows) {
  const head = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const body = rows.length
    ? rows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${headers.length}" class="muted">Belum ada data</td></tr>`;

  return `
    <div style="overflow:auto">
      <table class="table">
        <thead><tr>${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
  `;
}

function filterByUnit(list) {
  if (!state.unitId) return list;
  return list.filter((item) => item.ID_Unit === state.unitId);
}

function getTargetUnitId() {
  const db = loadDb();
  if (state.unitId) return state.unitId;
  return db.units[0] ? db.units[0].ID_Unit : '';
}

// ==========================================
// INISIALISASI & NAVIGASI
// ==========================================

function refreshUnitDropdown() {
  const db = loadDb();
  const activeUnits = db.units.filter((u) => u.Status === 'Aktif');
  $('unitSelect').innerHTML =
    '<option value="">Semua unit</option>' +
    activeUnits.map((u) => `<option value="${escapeHtml(u.ID_Unit)}">${escapeHtml(u.Nama_Unit)}</option>`).join('');
  $('unitSelect').value = state.unitId;
}

function initApp() {
  refreshUnitDropdown();

  $('unitSelect').addEventListener('change', (e) => {
    state.unitId = e.target.value;
    renderPage();
  });

  document.querySelectorAll('.nav').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.page = btn.dataset.page;
      document.querySelectorAll('.nav').forEach((el) => el.classList.toggle('active', el === btn));
      renderPage();
    });
  });

  $('btnExport').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(loadDb(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sadaya-group-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  $('btnReset').addEventListener('click', () => {
    if (confirm('Kembalikan semua data ke data contoh awal?')) {
      saveDb(SEED_DATA);
      refreshUnitDropdown();
      renderPage();
    }
  });

  renderPage();
}

function renderPage() {
  const titles = {
    dashboard: 'Dashboard',
    sales: 'Penjualan',
    products: 'Produk',
    hpp: 'Harga Pokok Produksi (HPP)',
    orders: 'Pesanan',
    finance: 'Keuangan & Pengeluaran',
    reports: 'Laporan',
    units: 'Unit Bisnis'
  };

  $('pageTitle').textContent = titles[state.page] || 'Dashboard';

  switch (state.page) {
    case 'dashboard': renderDashboard(); break;
    case 'products': renderProducts(); break;
    case 'hpp': renderHpp(); break;
    case 'sales': renderSales(); break;
    case 'orders': renderOrders(); break;
    case 'finance': renderFinance(); break;
    case 'reports': renderReports(); break;
    case 'units': renderUnits(); break;
  }
}

// ==========================================
// HALAMAN-HALAMAN MODUL
// ==========================================

function calculateSummary() {
  const db = loadDb();
  const sales = filterByUnit(db.sales);
  const details = filterByUnit(db.saleDetails);
  const expenses = filterByUnit(db.expenses);
  const orders = filterByUnit(db.orders);

  const totalSales = sales.reduce((s, r) => s + Number(r.Total || 0), 0);
  const totalExpense = expenses.reduce((s, r) => s + Number(r.Jumlah || 0), 0);
  const cogs = details.reduce((s, r) => s + Number(r.Total_HPP || 0), 0);

  return {
    totalSales,
    totalExpense,
    cogs,
    grossProfit: totalSales - cogs,
    netEstimate: totalSales - cogs - totalExpense,
    transactionCount: sales.length,
    orderCount: orders.length
  };
}

function renderDashboard() {
  const d = calculateSummary();
  const cards = [
    ['Total Penjualan', formatRupiah(d.totalSales)],
    ['HPP Terjual', formatRupiah(d.cogs)],
    ['Estimasi Laba Bersih', formatRupiah(d.netEstimate)],
    ['Total Transaksi', d.transactionCount]
  ];

  $('content').innerHTML = `
    <div class="cards">
      ${cards.map(([label, val]) => `<div class="card"><span>${label}</span><strong>${val}</strong></div>`).join('')}
    </div>
    <div class="grid2">
      <div class="panel">
        <h2>Ringkasan Keuangan</h2>
        <p>Total pengeluaran: <b>${formatRupiah(d.totalExpense)}</b></p>
        <p>Laba kotor: <b>${formatRupiah(d.grossProfit)}</b></p>
        <p>Estimasi laba bersih: <b>${formatRupiah(d.netEstimate)}</b></p>
      </div>
      <div class="panel">
        <h2>Aktivitas Operasional</h2>
        <p>Jumlah transaksi selesai: <b>${d.transactionCount}</b></p>
        <p>Jumlah pesanan tercatat: <b>${d.orderCount}</b></p>
        <p class="muted">Gunakan pemilih Unit Bisnis di atas untuk melihat performa per unit atau gabungan.</p>
      </div>
    </div>
  `;
}

function renderProducts() {
  const db = loadDb();
  const products = filterByUnit(db.products);

  $('content').innerHTML = `
    <div class="panel">
      <h2>Tambah Produk</h2>
      <form class="form" id="productForm">
        <label>Nama produk <input name="Nama_Produk" required placeholder="Contoh: Pisang Kembung Matcha"></label>
        <label>Harga jual (Rp) <input name="Harga_Jual" type="number" min="0" required></label>
        <button class="btn">Simpan produk</button>
      </form>
      <div id="msg"></div>
    </div>
    <div class="panel">
      <h2>Daftar Produk</h2>
      ${renderTable(
        ['ID', 'Unit', 'Produk', 'Harga Jual', 'Status'],
        products.map((p) => {
          const unit = db.units.find((u) => u.ID_Unit === p.ID_Unit);
          return [
            escapeHtml(p.ID_Produk),
            escapeHtml(unit ? unit.Nama_Unit : p.ID_Unit),
            escapeHtml(p.Nama_Produk),
            formatRupiah(p.Harga_Jual),
            escapeHtml(p.Status)
          ];
        })
      )}
    </div>
  `;

  $('productForm').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const currentDb = loadDb();
    const targetUnit = getTargetUnitId();

    currentDb.products.push({
      ID_Produk: nextId('PR', currentDb.products, 'ID_Produk'),
      ID_Unit: targetUnit,
      Nama_Produk: String(fd.get('Nama_Produk')).trim(),
      Harga_Jual: Number(fd.get('Harga_Jual')),
      Status: 'Aktif'
    });

    saveDb(currentDb);
    renderProducts();
  };
}

function renderHpp() {
  const db = loadDb();
  const products = filterByUnit(db.products);
  const hppList = filterByUnit(db.hpp);

  $('content').innerHTML = `
    <div class="panel">
      <h2>Tambah Komponen HPP per Porsi</h2>
      <form class="form" id="hppForm">
        <label>Produk
          <select name="ID_Produk" required>
            ${products.map((p) => `<option value="${escapeHtml(p.ID_Produk)}">${escapeHtml(p.Nama_Produk)}</option>`).join('')}
          </select>
        </label>
        <label>Komponen biaya <input name="Komponen_Biaya" required placeholder="Contoh: Bahan baku / kemasan"></label>
        <label>Biaya per porsi (Rp) <input name="Biaya_Per_Porsi" type="number" min="0" required></label>
        <button class="btn">Simpan komponen</button>
      </form>
      <div id="msg"></div>
    </div>
    <div class="panel">
      <h2>Daftar Komponen HPP</h2>
      ${renderTable(
        ['ID', 'Produk', 'Komponen', 'Biaya/Porsi', 'Aksi'],
        hppList.map((h) => {
          const prod = db.products.find((p) => p.ID_Produk === h.ID_Produk);
          return [
            escapeHtml(h.ID_HPP),
            escapeHtml(prod ? prod.Nama_Produk : h.ID_Produk),
            escapeHtml(h.Komponen_Biaya),
            formatRupiah(h.Biaya_Per_Porsi),
            `<button class="btn-danger" onclick="deleteHpp('${escapeHtml(h.ID_HPP)}')">Hapus</button>`
          ];
        })
      )}
    </div>
  `;

  $('hppForm').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const currentDb = loadDb();
    const productId = String(fd.get('ID_Produk'));
    const product = currentDb.products.find((p) => p.ID_Produk === productId);

    currentDb.hpp.push({
      ID_HPP: nextId('HPP', currentDb.hpp, 'ID_HPP'),
      ID_Unit: product ? product.ID_Unit : getTargetUnitId(),
      ID_Produk: productId,
      Komponen_Biaya: String(fd.get('Komponen_Biaya')).trim(),
      Biaya_Per_Porsi: Number(fd.get('Biaya_Per_Porsi'))
    });

    saveDb(currentDb);
    renderHpp();
  };
}

window.deleteHpp = function(id) {
  const currentDb = loadDb();
  currentDb.hpp = currentDb.hpp.filter((h) => h.ID_HPP !== id);
  saveDb(currentDb);
  renderHpp();
};

function renderSales() {
  const db = loadDb();
  const products = filterByUnit(db.products).filter((p) => p.Status === 'Aktif');

  $('content').innerHTML = `
    <div class="panel">
      <h2>Transaksi Penjualan</h2>
      <form id="saleForm" class="form">
        <label>Produk
          <select name="ID_Produk" required>
            ${products.map((p) => `<option value="${escapeHtml(p.ID_Produk)}">${escapeHtml(p.Nama_Produk)} — ${formatRupiah(p.Harga_Jual)}</option>`).join('')}
          </select>
        </label>
        <label>Jumlah <input name="Qty" type="number" min="1" value="1" required></label>
        <label>Metode pembayaran
          <select name="Metode">
            <option>Tunai</option>
            <option>Transfer</option>
            <option>QRIS</option>
          </select>
        </label>
        <label>Jumlah dibayar (Rp) <input name="Bayar" type="number" min="0" required></label>
        <button class="btn">Simpan transaksi</button>
      </form>
      <div id="msg"></div>
    </div>
  `;

  $('saleForm').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const currentDb = loadDb();
    const productId = String(fd.get('ID_Produk'));
    const qty = Number(fd.get('Qty'));
    const paid = Number(fd.get('Bayar'));
    const product = currentDb.products.find((p) => p.ID_Produk === productId);

    if (!product) {
      $('msg').innerHTML = '<div class="error">Produk tidak ditemukan.</div>';
      return;
    }

    const total = qty * Number(product.Harga_Jual);
    if (paid < total) {
      $('msg').innerHTML = `<div class="error">Pembayaran kurang dari total (${formatRupiah(total)}).</div>`;
      return;
    }

    const hppPerPortion = currentDb.hpp
      .filter((h) => h.ID_Produk === productId)
      .reduce((sum, h) => sum + Number(h.Biaya_Per_Porsi || 0), 0);

    const trxId = nextId('TRX', currentDb.sales, 'ID_Transaksi');
    const today = new Date().toISOString().slice(0, 10);

    currentDb.sales.push({
      ID_Transaksi: trxId,
      ID_Unit: product.ID_Unit,
      Tanggal: today,
      Metode: String(fd.get('Metode')),
      Total: total,
      Bayar: paid,
      Kembalian: paid - total,
      Status_Pembayaran: 'Lunas'
    });

    currentDb.saleDetails.push({
      ID_Detail: nextId('DTL', currentDb.saleDetails, 'ID_Detail'),
      ID_Unit: product.ID_Unit,
      ID_Transaksi: trxId,
      ID_Produk: productId,
      Qty: qty,
      Harga: product.Harga_Jual,
      HPP: hppPerPortion,
      Total_HPP: qty * hppPerPortion,
      Subtotal: total
    });

    saveDb(currentDb);
    $('msg').innerHTML = `<div class="success">Transaksi ${trxId} tersimpan. Total ${formatRupiah(total)} · Kembalian ${formatRupiah(paid - total)}</div>`;
    e.target.reset();
  };
}

function renderOrders() {
  const db = loadDb();
  const orders = filterByUnit(db.orders);

  $('content').innerHTML = `
    <div class="panel">
      <h2>Buat Pesanan</h2>
      <form id="orderForm" class="form">
        <label>Nama pelanggan <input name="Pelanggan" required></label>
        <label>Kontak <input name="Kontak" placeholder="No. WA / Telepon"></label>
        <label>Metode pengambilan <input name="Metode" placeholder="Ambil / Antar"></label>
        <label>Total pesanan (Rp) <input name="Total" type="number" min="0" value="0"></label>
        <label>Catatan <input name="Catatan" placeholder="Catatan tambahan"></label>
        <button class="btn">Simpan pesanan</button>
      </form>
      <div id="msg"></div>
    </div>
    <div class="panel">
      <h2>Daftar Pesanan</h2>
      ${renderTable(
        ['ID', 'Tanggal', 'Pelanggan', 'Kontak', 'Metode', 'Total', 'Status'],
        orders.map((o) => [
          escapeHtml(o.ID_Pesanan),
          escapeHtml(o.Tanggal),
          escapeHtml(o.Pelanggan),
          escapeHtml(o.Kontak || '-'),
          escapeHtml(o.Metode || '-'),
          formatRupiah(o.Total),
          escapeHtml(o.Status)
        ])
      )}
    </div>
  `;

  $('orderForm').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const currentDb = loadDb();

    currentDb.orders.push({
      ID_Pesanan: nextId('ORD', currentDb.orders, 'ID_Pesanan'),
      ID_Unit: getTargetUnitId(),
      Tanggal: new Date().toISOString().slice(0, 10),
      Pelanggan: String(fd.get('Pelanggan')).trim(),
      Kontak: String(fd.get('Kontak') || '').trim(),
      Metode: String(fd.get('Metode') || '').trim(),
      Catatan: String(fd.get('Catatan') || '').trim(),
      Total: Number(fd.get('Total') || 0),
      Status: 'Baru'
    });

    saveDb(currentDb);
    renderOrders();
  };
}

function renderFinance() {
  const db = loadDb();
  const expenses = filterByUnit(db.expenses);

  $('content').innerHTML = `
    <div class="panel">
      <h2>Catat Pengeluaran</h2>
      <form id="expenseForm" class="form">
        <label>Tanggal <input name="Tanggal" type="date" value="${new Date().toISOString().slice(0, 10)}" required></label>
        <label>Kategori <input name="Kategori" required placeholder="Operasional, Bahan Baku, dll."></label>
        <label>Keterangan <input name="Keterangan" placeholder="Detail pengeluaran"></label>
        <label>Jumlah (Rp) <input name="Jumlah" type="number" min="1" required></label>
        <button class="btn">Simpan pengeluaran</button>
      </form>
      <div id="msg"></div>
    </div>
    <div class="panel">
      <h2>Riwayat Pengeluaran</h2>
      ${renderTable(
        ['ID', 'Tanggal', 'Kategori', 'Keterangan', 'Jumlah'],
        expenses.map((ex) => [
          escapeHtml(ex.ID_Pengeluaran),
          escapeHtml(ex.Tanggal),
          escapeHtml(ex.Kategori),
          escapeHtml(ex.Keterangan || '-'),
          formatRupiah(ex.Jumlah)
        ])
      )}
    </div>
  `;

  $('expenseForm').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const currentDb = loadDb();

    currentDb.expenses.push({
      ID_Pengeluaran: nextId('EXP', currentDb.expenses, 'ID_Pengeluaran'),
      ID_Unit: getTargetUnitId(),
      Tanggal: String(fd.get('Tanggal')),
      Kategori: String(fd.get('Kategori')).trim(),
      Keterangan: String(fd.get('Keterangan') || '').trim(),
      Jumlah: Number(fd.get('Jumlah'))
    });

    saveDb(currentDb);
    renderFinance();
  };
}

function renderReports() {
  const db = loadDb();
  const summary = calculateSummary();
  const sales = filterByUnit(db.sales);

  $('content').innerHTML = `
    <div class="cards">
      <div class="card"><span>Penjualan</span><strong>${formatRupiah(summary.totalSales)}</strong></div>
      <div class="card"><span>Pengeluaran</span><strong>${formatRupiah(summary.totalExpense)}</strong></div>
      <div class="card"><span>HPP</span><strong>${formatRupiah(summary.cogs)}</strong></div>
      <div class="card"><span>Estimasi Laba Bersih</span><strong>${formatRupiah(summary.netEstimate)}</strong></div>
    </div>
    <div class="panel">
      <h2>Transaksi Penjualan</h2>
      ${renderTable(
        ['ID Transaksi', 'Tanggal', 'Metode', 'Total', 'Status'],
        sales.map((s) => [
          escapeHtml(s.ID_Transaksi),
          escapeHtml(s.Tanggal),
          escapeHtml(s.Metode),
          formatRupiah(s.Total),
          escapeHtml(s.Status_Pembayaran)
        ])
      )}
    </div>
  `;
}

function renderUnits() {
  const db = loadDb();

  $('content').innerHTML = `
    <div class="panel">
      <h2>Tambah Unit Bisnis</h2>
      <form id="unitForm" class="form">
        <label>Nama unit bisnis <input name="Nama_Unit" required placeholder="Contoh: Sadaya Laundry"></label>
        <label>Deskripsi <input name="Deskripsi" placeholder="Keterangan singkat unit"></label>
        <button class="btn">Simpan unit</button>
      </form>
      <div id="msg"></div>
    </div>
    <div class="panel">
      <h2>Daftar Unit Bisnis</h2>
      ${renderTable(
        ['ID Unit', 'Nama Unit', 'Deskripsi', 'Status'],
        db.units.map((u) => [
          escapeHtml(u.ID_Unit),
          escapeHtml(u.Nama_Unit),
          escapeHtml(u.Deskripsi || '-'),
          escapeHtml(u.Status)
        ])
      )}
    </div>
  `;

  $('unitForm').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const currentDb = loadDb();
    const name = String(fd.get('Nama_Unit')).trim();

    if (currentDb.units.some((u) => u.Nama_Unit.toLowerCase() === name.toLowerCase())) {
      $('msg').innerHTML = '<div class="error">Nama unit bisnis sudah digunakan.</div>';
      return;
    }

    currentDb.units.push({
      ID_Unit: nextId('UNIT', currentDb.units, 'ID_Unit'),
      Nama_Unit: name,
      Deskripsi: String(fd.get('Deskripsi') || '').trim(),
      Status: 'Aktif'
    });

    saveDb(currentDb);
    refreshUnitDropdown();
    renderUnits();
  };
}

initApp();
