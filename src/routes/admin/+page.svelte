<script lang="ts">
import { LockKeyhole,Store,Coffee,ShoppingBag,ArrowLeft,LogOut,PlusCircle,Image,Trash2,Save,ClipboardList } from 'lucide-svelte';
let { data, form } = $props();
const money=(value:number)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(value);
const statusLabel:Record<string,string>={pending:'Menunggu',confirmed:'Dikonfirmasi',processing:'Diproses',ready:'Siap diambil',completed:'Selesai',cancelled:'Dibatalkan'};
</script>
<svelte:head><title>Admin JasDor — Kelola bisnis</title></svelte:head>
<main class="admin">
<a href="/" class="back"><ArrowLeft size={16}/> Kembali ke website</a>
{#if !data.user}
<section class="login-card"><div class="lock"><LockKeyhole/></div><small>JASDOR MANAGEMENT</small><h1>Masuk Admin</h1><p>Login untuk mengelola outlet, katalog, foto, dan pesanan JasDor.</p>
<form method="POST" action="?/login"><label>Email admin<input name="email" type="email" required autocomplete="username" placeholder="admin@domain.com"/></label><label>Password<input name="password" type="password" required autocomplete="current-password" placeholder="Password"/></label><button type="submit">Masuk ke dashboard</button></form>
{#if form?.error}<p class="feedback error">{form.error}</p>{/if}
</section>
{:else if !data.isAdmin}
<section class="login-card"><div class="lock"><LockKeyhole/></div><h1>Akses ditolak</h1><p>Akun ini belum terdaftar sebagai admin JasDor. Minta pemilik project menambahkan user ID ke tabel admin_users.</p><form method="POST" action="?/logout"><button>Keluar</button></form></section>
{:else}
<div class="dashboard-head"><div><small>JASDOR MANAGEMENT</small><h1>Dashboard Admin</h1><p>Kelola katalog, outlet, foto, dan status pesanan dari satu tempat.</p></div><form method="POST" action="?/logout"><button class="logout"><LogOut size={16}/> Keluar</button></form></div>
{#if form?.error}<p class="feedback error">{form.error}</p>{/if}{#if form?.success}<p class="feedback success">{form.success}</p>{/if}
{#if data.loadError}<p class="feedback error">Sebagian data gagal dimuat: {data.loadError}</p>{/if}
<div class="stats"><div><Store/><b>{data.outlets.length}</b><span>Outlet ditampilkan</span></div><div><Coffee/><b>{data.products.length}</b><span>Menu ditampilkan</span></div><div><ShoppingBag/><b>{data.orders.length}</b><span>Pesanan terbaru</span></div></div>

<div class="admin-grid">
<section class="panel"><h2><PlusCircle size={18}/> Tambah outlet</h2><form method="POST" action="?/createOutlet" enctype="multipart/form-data">
<label>Brand referensi (opsional)<select name="brand_id"><option value="">Outlet JasDor multi-brand</option>{#each data.brands as b}<option value={b.id}>{b.name}</option>{/each}</select></label>
<label>Nama outlet<input name="name" required maxlength="120" placeholder="Contoh: Fore Coffee Citra Raya"/></label>
<div class="two"><label>Kota / Kabupaten<input name="city" required placeholder="Kabupaten Tangerang"/></label><label>Kecamatan<input name="district" placeholder="Cikupa"/></label></div>
<label>Alamat lengkap<textarea name="address" required minlength="5" rows="2"></textarea></label>
<label>Nomor WhatsApp outlet<input name="whatsapp_number" inputmode="numeric" placeholder="62812xxxxxxxx"/></label>
<div class="two"><label>Jam buka<input name="opening_time" type="time"/></label><label>Jam tutup<input name="closing_time" type="time"/></label></div>
<label>Foto outlet (JPG/PNG/WebP, maks. 5 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label>
<label>Atau URL foto<input name="photo_url" type="url" placeholder="https://..."/></label>
<button type="submit">Simpan outlet</button></form></section>

<section class="panel"><h2><PlusCircle size={18}/> Tambah menu</h2><form method="POST" action="?/createProduct" enctype="multipart/form-data">
<label>Brand<select name="brand_id" required><option value="">Pilih brand</option>{#each data.brands as b}<option value={b.id}>{b.name}</option>{/each}</select></label>
<label>Nama produk<input name="name" required maxlength="120" placeholder="Nama menu"/></label>
<label>Harga (Rupiah)<input name="price" type="number" min="0" step="500" required placeholder="25000"/></label>
<label>Deskripsi<textarea name="description" rows="2"></textarea></label>
<label>Foto menu (JPG/PNG/WebP, maks. 5 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label>
<label>Atau URL gambar<input name="image_url" type="url" placeholder="https://..."/></label>
<button type="submit">Simpan menu</button></form></section>
</div>

<section class="panel collection"><div class="collection-head"><h2><Store size={18}/> Kelola outlet</h2><span>{data.outlets.length} data</span></div>
{#each data.outlets as o}
<details class="record"><summary><span><b>{o.name}</b><small>{o.brand_name ?? 'Brand'} · {o.city} · {o.is_active?'Aktif':'Nonaktif'}</small></span><span class="summary-action">Edit data⌄</span></summary>
<div class="record-content">
{#if o.photo_url}<img class="preview" src={o.photo_url} alt={'Foto '+o.name}/>{/if}
<form method="POST" action="?/updateOutlet" enctype="multipart/form-data">
<input type="hidden" name="id" value={o.id}/>
<div class="two"><label>Nama outlet<input name="name" value={o.name} required/></label><label>Kota / Kabupaten<input name="city" value={o.city??''} required/></label></div>
<div class="two"><label>Kecamatan<input name="district" value={o.district??''}/></label><label>WhatsApp outlet<input name="whatsapp_number" value={o.whatsapp_number??''}/></label></div>
<label>Alamat<textarea name="address" required rows="2">{o.address}</textarea></label>
<div class="two"><label>Jam buka<input name="opening_time" type="time" value={o.opening_time??''}/></label><label>Jam tutup<input name="closing_time" type="time" value={o.closing_time??''}/></label></div>
<div class="two"><label>Status verifikasi<select name="verification_status" value={o.verification_status}><option value="unverified">Belum diverifikasi</option><option value="needs_review">Perlu ditinjau</option><option value="verified">Terverifikasi</option></select></label><label>Foto baru<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label></div>
<label class="check"><input type="checkbox" name="is_active" checked={o.is_active}/> Outlet aktif dan ditampilkan ke pelanggan</label>
<button type="submit"><Save size={15}/> Simpan perubahan</button>
</form>
<form method="POST" action="?/deleteOutlet" onsubmit={(e)=>{if(!confirm('Hapus outlet '+o.name+'? Riwayat pesanan tetap tersimpan tanpa relasi outlet.'))e.preventDefault();}}><input type="hidden" name="id" value={o.id}/><button class="danger" type="submit"><Trash2 size={15}/> Hapus outlet</button></form>
</div></details>
{:else}<p class="muted">Belum ada outlet. Tambahkan outlet dari form di atas.</p>{/each}
</section>

<section class="panel collection"><div class="collection-head"><h2><Coffee size={18}/> Kelola katalog menu</h2><span>{data.products.length} data</span></div>
{#each data.products as p}
<details class="record"><summary><span><b>{p.name}</b><small>{p.brand_name ?? 'Brand'} · {money(p.price)} · {p.is_available?'Tersedia':'Nonaktif'}</small></span><span class="summary-action">Edit data⌄</span></summary>
<div class="record-content">
{#if p.image_url}<img class="preview product-preview" src={p.image_url} alt={'Foto '+p.name}/>{/if}
<form method="POST" action="?/updateProduct" enctype="multipart/form-data">
<input type="hidden" name="id" value={p.id}/>
<label>Nama menu<input name="name" value={p.name} required/></label>
<label>Harga (Rupiah)<input name="price" type="number" min="0" step="500" value={p.price} required/></label>
<label>Deskripsi<textarea name="description" rows="2">{p.description??''}</textarea></label>
<label>Ganti foto menu<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label>
<label class="check"><input type="checkbox" name="is_available" checked={p.is_available}/> Menu tersedia untuk dipesan</label>
<button type="submit"><Save size={15}/> Simpan perubahan</button>
</form>
<form method="POST" action="?/deleteProduct" onsubmit={(e)=>{if(!confirm('Hapus menu '+p.name+'? Riwayat pesanan tetap menyimpan nama dan harga saat transaksi.'))e.preventDefault();}}><input type="hidden" name="id" value={p.id}/><button class="danger" type="submit"><Trash2 size={15}/> Hapus menu</button></form>
</div></details>
{:else}<p class="muted">Belum ada menu. Tambahkan menu dari form di atas.</p>{/each}
</section>

<section class="panel collection"><div class="collection-head"><h2><ClipboardList size={18}/> Pesanan masuk</h2><span>{data.orders.length} terbaru</span></div>
{#each data.orders as order}
<details class="record order-record">
<summary><span><b>{order.order_code} · {order.customer_name}</b><small>{order.outlet_name??'Outlet dihapus'} · {new Date(order.created_at).toLocaleString('id-ID')} · {money(order.total)}</small></span><span class={'status status-'+order.status}>{statusLabel[order.status]??order.status}</span></summary>
<div class="record-content">
<div class="order-meta"><span>WhatsApp pelanggan: <b>{order.customer_phone??'-'}</b></span><span>Metode: <b>{order.fulfillment_method==='pickup'?'Ambil sendiri':'Delivery'}</b></span></div>
{#if order.delivery_address}<p class="muted">Alamat: {order.delivery_address}</p>{/if}
<div class="order-items">{#each order.order_items??[] as item}<div><span>{item.product_name} × {item.quantity}</span><b>{money(item.line_total)}</b></div>{/each}</div>
<form method="POST" action="?/updateOrderStatus" class="status-form"><input type="hidden" name="id" value={order.id}/><label>Ubah status<select name="status" value={order.status}>{#each Object.entries(statusLabel) as [key,label]}<option value={key}>{label}</option>{/each}</select></label><button type="submit">Perbarui status</button></form>
</div>
</details>
{:else}<p class="muted">Belum ada pesanan. Pesanan pelanggan akan muncul di sini setelah checkout tersimpan.</p>{/each}
</section>
{/if}
</main>
<style>
.admin{min-height:100vh;background:radial-gradient(ellipse at top,#203b60,#0b1729 60%);color:#eef4ff;padding:28px 18px;font-family:system-ui,sans-serif}.back{display:flex;gap:8px;align-items:center;color:#a8c9f5;text-decoration:none;max-width:1050px;margin:0 auto 25px;font-size:13px}.login-card{width:min(420px,100%);margin:55px auto;padding:30px;border:1px solid #ffffff20;border-radius:22px;background:#14263f}.lock{width:48px;height:48px;border-radius:14px;background:#2d71c7;display:grid;place-items:center;margin-bottom:20px}.admin small{color:#83b6ff;letter-spacing:1px;font-weight:700}.admin h1{margin:10px 0;font-size:27px}.admin p{color:#a8b8ce;font-size:12px;line-height:1.6}.admin label{display:block;font-size:11px;color:#b8c9de;margin:13px 0}.admin input,.admin select,.admin textarea{display:block;width:100%;margin-top:6px;padding:11px;border:1px solid #ffffff22;border-radius:9px;background:#0e1d31;color:white;box-sizing:border-box;font:inherit;font-size:12px}.admin input[type=file]{padding:8px}.admin button{border:0;border-radius:10px;background:#397fda;color:white;padding:12px 16px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px}.login-card button{width:100%;margin-top:8px}.feedback{max-width:1050px;margin:12px auto;padding:12px 15px;border-radius:10px}.error{background:#6b2634;color:#ffe2e6}.success{background:#174c3c;color:#c8ffdf}.dashboard-head{max-width:1050px;margin:auto;display:flex;justify-content:space-between;align-items:center}.dashboard-head h1{font-size:30px}.dashboard-head p{margin-top:0}.logout{display:flex;align-items:center;gap:8px}.stats,.admin-grid,.collection{max-width:1050px;margin:20px auto;display:grid;gap:14px}.stats{grid-template-columns:repeat(3,1fr)}.stats>div,.panel{padding:18px;border:1px solid #ffffff1c;border-radius:16px;background:#14263f}.stats>div{display:grid;gap:8px}.stats svg,.panel h2 svg{color:#83b6ff}.stats b{font-size:22px}.stats span,.muted{font-size:11px;color:#a8b8ce}.admin-grid{grid-template-columns:repeat(2,1fr)}.panel h2{display:flex;align-items:center;gap:8px;margin:0 0 14px;font-size:15px}.panel form>button{margin-top:8px}.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.check{display:flex!important;align-items:center;gap:9px}.check input{width:auto!important;margin:0!important}.collection{display:block}.collection-head{display:flex;justify-content:space-between;align-items:center}.collection-head h2{margin:0}.collection-head>span{font-size:11px;color:#a8b8ce}.record{border-top:1px solid #ffffff17;margin-top:12px;padding-top:12px}.record summary{display:flex;justify-content:space-between;align-items:center;gap:12px;cursor:pointer;list-style:none}.record summary::-webkit-details-marker{display:none}.record summary>span:first-child{display:grid;gap:5px}.record summary b{font-size:13px}.record summary small{font-size:10px;color:#9fb2cc}.summary-action{font-size:11px;color:#83b6ff;white-space:nowrap}.record-content{padding:12px 0 4px}.record-content form{max-width:700px}.record-content form+form{margin-top:5px}.record-content form .danger{background:#713244}.preview{width:100%;max-width:280px;height:130px;object-fit:cover;border-radius:12px}.product-preview{height:160px;max-width:190px}.order-record{border-top-color:#ffffff24}.status{font-size:10px;padding:6px 9px;border-radius:99px;background:#314761;color:#d7e8ff;white-space:nowrap}.status-pending{background:#624b22;color:#ffe4a8}.status-confirmed,.status-processing{background:#244c77;color:#d4e8ff}.status-ready{background:#285c52;color:#d3fff0}.status-completed{background:#23553b;color:#c9ffdb}.status-cancelled{background:#642b3a;color:#ffdbe2}.order-meta{display:flex;gap:18px;flex-wrap:wrap;font-size:11px;color:#a8b8ce}.order-items{margin:12px 0;border-top:1px solid #ffffff18}.order-items>div{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #ffffff12;font-size:11px}.status-form{display:flex;align-items:end;gap:10px;flex-wrap:wrap}.status-form label{flex:1;min-width:180px}.status-form button{margin:0!important}.admin .danger{background:#713244}@media(max-width:700px){.admin-grid,.stats{grid-template-columns:1fr}.dashboard-head{align-items:flex-start;gap:12px}.dashboard-head h1{font-size:24px}.two{grid-template-columns:1fr}.record summary{align-items:flex-start}.summary-action{font-size:10px}.status-form{display:block}.status-form button{width:100%}}
</style>