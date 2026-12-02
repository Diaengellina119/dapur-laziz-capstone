"""Generator dan wrangling Dapur Ladziz. Ekspor dari notebook/generator_colab.ipynb.
Jalankan dari data-science/: python scripts/generate_dataset.py
Sumber default input/Dataset_Awal_Berlabel_Final_Fix.xlsx.
Output default hasil_dapur_ladziz_sintetis/; dapat diatur melalui DAPUR_OUTPUT_DIR.
"""

import importlib.util, subprocess, sys, os, json, hashlib, shutil, zipfile, platform
from pathlib import Path
for module in ['pandas', 'numpy', 'openpyxl', 'matplotlib']:
    if importlib.util.find_spec(module) is None:
        subprocess.check_call([sys.executable, '-m', 'pip', 'install', module])
import numpy as np
import pandas as pd
import openpyxl
import matplotlib
import matplotlib.pyplot as plt
try:
    from google.colab import files as colab_files
    IN_COLAB = True
except ImportError:
    IN_COLAB = False
VERSIONS = {'python': platform.python_version(), 'numpy': np.__version__,
            'pandas': pd.__version__, 'openpyxl': openpyxl.__version__,
            'matplotlib': matplotlib.__version__}
EXECUTION_ENVIRONMENT = 'Google Colab' if IN_COLAB else 'Python lokal (uji reproduksi; bukan eksekusi Colab)'
print(EXECUTION_ENVIRONMENT)
print(json.dumps(VERSIONS, indent=2))


N_TRANSACTIONS = 11_112
START_DATE = '2026-01-01'
END_DATE = '2026-11-30'
DRINK_PROBABILITY = 0.400
MENU_COUNTS = [1, 2, 3]
MENU_COUNT_PROBABILITIES = [1/3, 1/3, 1/3]
MAX_QUANTITY_PER_ITEM = 5
SEED = 20261202
GENERATION_VERSION = 'dapurladziz_synthetic_v1'
SOURCE_NAME = 'Dataset_Awal_Berlabel_Final_Fix.xlsx'
assert N_TRANSACTIONS >= 10_000
assert pd.Timestamp(START_DATE) <= pd.Timestamp(END_DATE)
assert 0 <= DRINK_PROBABILITY <= 1
assert MENU_COUNTS == [1, 2, 3] and MAX_QUANTITY_PER_ITEM == 5
assert np.isclose(sum(MENU_COUNT_PROBABILITIES), 1)
CONFIG = dict(n_transactions=N_TRANSACTIONS, start_date=START_DATE, end_date=END_DATE,
              drink_probability=DRINK_PROBABILITY, menu_counts=MENU_COUNTS,
              menu_count_probabilities=MENU_COUNT_PROBABILITIES,
              max_quantity_per_item=MAX_QUANTITY_PER_ITEM, seed=SEED,
              generation_version=GENERATION_VERSION,
              quantity_scope='PER_MENU_PER_PESANAN', drink_scope='PER_PESANAN')
OUTPUT_DIR = Path(os.environ.get('DAPUR_OUTPUT_DIR', str(Path.cwd() / 'hasil_dapur_ladziz_sintetis')))
for sub in ['data', 'raw', 'referensi', 'dokumentasi', 'grafik']:
    (OUTPUT_DIR/sub).mkdir(parents=True, exist_ok=True)
print(json.dumps(CONFIG, indent=2))


SOURCE_PATH = Path(os.environ.get('DAPUR_SOURCE_XLSX', SOURCE_NAME))
if not SOURCE_PATH.is_file() and (Path('input')/SOURCE_NAME).is_file():
    SOURCE_PATH = Path('input')/SOURCE_NAME
if not SOURCE_PATH.is_file():
    if IN_COLAB:
        from google.colab import files
        print('Unggah Dataset_Awal_Berlabel_Final_Fix.xlsx')
        uploaded = files.upload()
        if SOURCE_NAME not in uploaded:
            raise ValueError('Unggah workbook dengan nama persis: ' + SOURCE_NAME)
        SOURCE_PATH = Path(SOURCE_NAME)
    else:
        raise FileNotFoundError('Letakkan workbook di folder kerja atau isi DAPUR_SOURCE_XLSX.')
source_hash = hashlib.sha256(SOURCE_PATH.read_bytes()).hexdigest()
source = pd.read_excel(SOURCE_PATH, sheet_name=None, engine='openpyxl')
expected_sheets = ['Master_Menu', 'Kalender', 'Penjualan_Harian_Aktual',
                   'Transaksi_Detail_Analitik', 'Pengeluaran']
assert set(source) == set(expected_sheets), 'Sheet sumber tidak sesuai; periksa workbook.'
print(pd.DataFrame([{'sheet':k,'baris':len(v),'kolom':len(v.columns)}
                    for k,v in source.items()]).to_string(index=False))
print('SHA256 sumber:', source_hash)


wrangling_log = []
def log(stage, action, before, after, affected, note):
    wrangling_log.append(dict(tahap=stage, tindakan=action, baris_sebelum=int(before),
                             baris_sesudah=int(after), jumlah_terdampak=int(affected), catatan=note))
master = source['Master_Menu'].copy()
master_cols = ['menu_id','nama_menu','kategori_menu','ukuran','harga_menu_rp']
assert list(master.columns) == master_cols
assert not master[master_cols].isna().any().any()
changed = 0
for c in master_cols[:-1]:
    clean = master[c].astype('string').str.strip()
    changed += int((clean != master[c]).sum())
    master[c] = clean
    assert master[c].str.len().gt(0).all()
price = pd.to_numeric(master['harga_menu_rp'], errors='raise')
assert price.gt(0).all() and price.mod(1).eq(0).all()
master['harga_menu_rp'] = price.astype('int64')
master = master.sort_values('menu_id').reset_index(drop=True)
assert master['menu_id'].is_unique and len(master)==16
assert set(master['kategori_menu']) == {'Ayam','Paket','Add-on','Nasi Cokot','Minuman'}
log('master','trim_teks_dan_tipe_harga',len(master),len(master),changed,'Harga tetap sesuai sumber; tidak mengarang harga baru.')
source_sales = source['Penjualan_Harian_Aktual'].copy()
source_expense = source['Pengeluaran'].copy()
assert source_sales['actual_record_id'].is_unique
assert source_sales['jumlah_terjual'].sum()==652
assert source_sales['omzet_hitung_rp'].sum()==5_490_000
assert np.isclose(source_expense['total_pengeluaran_rp'].sum(),3_144_890)
print(master.to_string(index=False))

# Validasi sumber aktual sebelum generator berjalan. Tanggal kosong harus dihentikan.
for label, frame, key in [('penjualan_aktual', source_sales, 'actual_record_id'),
                           ('pengeluaran_aktual', source_expense, 'expense_id')]:
    assert not frame.isna().any().any(), f'{label}: nilai wajib kosong; periksa workbook sumber.'
    assert not frame.select_dtypes(include=['object','string']).apply(lambda col: col.astype(str).str.strip().eq('').any()).any(), label
    assert frame[key].is_unique, f'{label}: ID ganda.'
    frame['tanggal'] = pd.to_datetime(frame['tanggal'], errors='raise')
    assert frame['tanggal'].notna().all(), f'{label}: tanggal kosong.'
    log(label,'validasi_dan_normalisasi_tanggal',len(frame),len(frame),len(frame),'Sumber wajib lengkap; ekspor tanggal ISO YYYY-MM-DD.')


def generate_raw(menu_master, n, seed, drink_probability):
    rng = np.random.Generator(np.random.PCG64(seed))
    dates = pd.date_range(START_DATE, END_DATE, freq='D')
    day_indices = np.sort(rng.integers(0, len(dates), size=n))
    counts = rng.choice(MENU_COUNTS, size=n, p=MENU_COUNT_PROBABILITIES)
    drinks = rng.random(n) < drink_probability
    drink_ids = menu_master.loc[menu_master.kategori_menu.eq('Minuman'),'menu_id'].tolist()
    main_ids = menu_master.loc[menu_master.kategori_menu.isin(['Ayam','Paket','Nasi Cokot']),'menu_id'].tolist()
    non_drink_ids = menu_master.loc[~menu_master.kategori_menu.eq('Minuman'),'menu_id'].tolist()
    assert drink_ids and main_ids and len(non_drink_ids)>=3
    rows = []
    for seq,(day_index,k,has_drink) in enumerate(zip(day_indices,counts,drinks),start=1):
        dt = dates[int(day_index)]
        transaction_id = f'SYN-LADZ-{dt:%Y%m%d}-{seq:06d}'
        chosen = [str(rng.choice(drink_ids))] if has_drink else []
        remaining = int(k)-len(chosen)
        if remaining:
            chosen.append(str(rng.choice(main_ids)))
            remaining -= 1
        if remaining:
            candidates = [m for m in non_drink_ids if m not in chosen]
            chosen.extend(str(m) for m in rng.choice(candidates,size=remaining,replace=False))
        for line,menu_id in enumerate(sorted(chosen),start=1):
            rows.append(dict(line_id=f'{transaction_id}-L{line:02d}',transaction_id=transaction_id,
                             tanggal=dt.strftime('%Y-%m-%d'),menu_id=menu_id,
                             quantity=int(rng.integers(1,MAX_QUANTITY_PER_ITEM+1)),
                             data_origin='SINTETIS',is_synthetic=True,
                             generation_version=GENERATION_VERSION))
    return pd.DataFrame(rows)

raw = generate_raw(master,N_TRANSACTIONS,SEED,DRINK_PROBABILITY)
raw_hash = hashlib.sha256(raw.to_csv(index=False,lineterminator='\n').encode()).hexdigest()
raw_path = OUTPUT_DIR/'raw/transaksi_detail_generated_raw.csv'
raw.to_csv(raw_path,index=False,encoding='utf-8-sig',lineterminator='\n')
print(f'Pesanan unik: {raw.transaction_id.nunique():,}; baris item: {len(raw):,}')
print(raw.head(8).to_string(index=False))


detail = raw.copy(deep=True)
for c in ['line_id','transaction_id','menu_id','data_origin','generation_version']:
    detail[c] = detail[c].astype('string').str.strip()
before = len(detail)
duplicate_count = int(detail.duplicated().sum())
detail = detail.drop_duplicates().copy()
log('detail','hapus_duplikat_identik',before,len(detail),duplicate_count,'Tidak menghapus transaction_id berulang yang memiliki item berbeda.')
assert not detail.isna().any().any()
assert detail.line_id.is_unique
assert not detail.duplicated(['transaction_id','menu_id']).any()
detail['tanggal'] = pd.to_datetime(detail['tanggal'],format='%Y-%m-%d',errors='raise')
qty = pd.to_numeric(detail.quantity,errors='raise')
assert qty.mod(1).eq(0).all() and qty.between(1,5).all()
detail['quantity'] = qty.astype('int64')
log('detail','konversi_tanggal_dan_quantity',len(detail),len(detail),len(detail),'Tanggal menjadi datetime; quantity menjadi integer 1–5.')
assert detail.menu_id.isin(master.menu_id).all()
detail = detail.merge(master[['menu_id','nama_menu','kategori_menu','harga_menu_rp']],
                      on='menu_id',how='left',validate='many_to_one').rename(columns={'harga_menu_rp':'harga_satuan_rp'})
detail['omzet_hitung_rp'] = detail.quantity * detail.harga_satuan_rp
detail['asal_angka'] = 'SINTETIS'
detail['asal_transaksi'] = 'SINTETIS'
log('detail','join_master_dan_hitung_omzet',len(detail),len(detail),len(detail),'Harga master dianggap konstan sepanjang periode simulasi.')
detail = detail.sort_values(['tanggal','transaction_id','line_id']).reset_index(drop=True)
split_rng = np.random.Generator(np.random.PCG64(SEED+1))
ids = np.array(sorted(detail.transaction_id.unique()),dtype=object)
shuffled_ids = split_rng.permutation(ids)
n_train, n_validation = int(N_TRANSACTIONS*.8), int(N_TRANSACTIONS*.1)
split_map = {t: ('train' if i<n_train else 'validation' if i<n_train+n_validation else 'test')
             for i,t in enumerate(shuffled_ids)}
detail['split'] = detail.transaction_id.map(split_map)
detail = detail[['line_id','transaction_id','tanggal','menu_id','nama_menu','kategori_menu',
                 'quantity','harga_satuan_rp','omzet_hitung_rp','asal_angka','asal_transaksi',
                 'data_origin','is_synthetic','generation_version','split']]
drink_presence = detail.assign(drink=detail.kategori_menu.eq('Minuman')).groupby('transaction_id').drink.any()
header = detail.groupby('transaction_id',as_index=False).agg(
    tanggal=('tanggal','first'),jumlah_menu_berbeda=('menu_id','nunique'),
    total_quantity=('quantity','sum'),total_omzet_rp=('omzet_hitung_rp','sum'),split=('split','first'))
header['ada_minuman'] = header.transaction_id.map(drink_presence)
header['data_origin'] = 'SINTETIS'
header['is_synthetic'] = True
header['generation_version'] = GENERATION_VERSION
header['seed'] = SEED
header = header[['transaction_id','tanggal','jumlah_menu_berbeda','total_quantity','total_omzet_rp',
                 'ada_minuman','data_origin','is_synthetic','generation_version','seed','split']]
daily = detail.groupby(['tanggal','menu_id'],as_index=False).agg(
    jumlah_terjual=('quantity','sum'),omzet_hitung_rp=('omzet_hitung_rp','sum'))
daily['data_origin'] = 'SINTETIS'
calendar = pd.DataFrame({'tanggal':pd.date_range(START_DATE,END_DATE)})
day_names = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu']
month_names = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
calendar['hari'] = calendar.tanggal.dt.dayofweek.map(dict(enumerate(day_names)))
calendar['bulan'] = calendar.tanggal.dt.month
calendar['nama_bulan'] = calendar.bulan.map(dict(enumerate(month_names,1)))
calendar['tahun'] = calendar.tanggal.dt.year
calendar['tahun_bulan'] = calendar.tanggal.dt.strftime('%Y-%m')
basket = pd.crosstab(detail.transaction_id,detail.menu_id).gt(0).astype('int8')
basket = basket.reindex(columns=master.menu_id.tolist(),fill_value=0).reset_index()
basket.columns.name = None
log('turunan','bentuk_header_rekap_kalender_basket',len(detail),len(detail),0,'Turunan konsisten; tidak membuat transaksi tambahan.')
print(header.head().to_string(index=False))
print('Split pesanan:',header.split.value_counts().to_dict())


checks=[]
def check(name,condition,evidence):
    checks.append({'pemeriksaan':name,'status':'LULUS' if bool(condition) else 'GAGAL','bukti':str(evidence)})
check('Jumlah pesanan unik tepat target',header.transaction_id.nunique()==N_TRANSACTIONS and len(header)==N_TRANSACTIONS,len(header))
check('Target minimal 10.000 pesanan',len(header)>=10000,len(header))
check('ID baris unik',detail.line_id.is_unique,len(detail))
check('Satu menu hanya sekali per pesanan',not detail.duplicated(['transaction_id','menu_id']).any(),0)
check('Satu tanggal per pesanan',detail.groupby('transaction_id').tanggal.nunique().eq(1).all(),'Tanggal konsisten')
check('Rentang tanggal sesuai',detail.tanggal.between(START_DATE,END_DATE).all(),f'{detail.tanggal.min().date()} – {detail.tanggal.max().date()}')
check('Menu per pesanan 1–3',header.jumlah_menu_berbeda.between(1,3).all(),header.jumlah_menu_berbeda.value_counts().sort_index().to_dict())
check('Quantity per item integer 1–5',detail.quantity.between(1,5).all() and detail.quantity.mod(1).eq(0).all(),f'{detail.quantity.min()}–{detail.quantity.max()}')
check('Total quantity pesanan maksimal 15',header.total_quantity.between(1,15).all(),header.total_quantity.max())
check('Tidak ada nilai wajib kosong',not detail.isna().any().any() and not header.isna().any().any(),'Semua kolom detail/header terisi')
check('Referensi menu valid',detail.menu_id.isin(master.menu_id).all(),'16 menu master')
check('Harga sama dengan master',detail.harga_satuan_rp.eq(detail.menu_id.map(master.set_index('menu_id').harga_menu_rp)).all(),'Harga konstan dari referensi')
check('Omzet baris benar',detail.omzet_hitung_rp.eq(detail.quantity*detail.harga_satuan_rp).all(),'quantity × harga')
check('Semua transaksi berlabel sintetis',detail.data_origin.eq('SINTETIS').all() and detail.is_synthetic.eq(True).all() and header.data_origin.eq('SINTETIS').all(),'SINTETIS / True')
check('Asal angka bukan rekap aktual',detail.asal_angka.eq('SINTETIS').all() and detail.asal_transaksi.eq('SINTETIS').all(),'Seluruh angka transaksi baru buatan')
check('Tidak ada ID tercampur sumber lama',not set(header.transaction_id)&set(source['Transaksi_Detail_Analitik'].transaction_id),'Prefiks SYN-LADZ')
check('Rekonsiliasi omzet detail–header–harian',detail.omzet_hitung_rp.sum()==header.total_omzet_rp.sum()==daily.omzet_hitung_rp.sum(),int(detail.omzet_hitung_rp.sum()))
check('Rekonsiliasi unit detail–header–harian',detail.quantity.sum()==header.total_quantity.sum()==daily.jumlah_terjual.sum(),int(detail.quantity.sum()))
check('Rekonsiliasi setiap pesanan',header.set_index('transaction_id').total_omzet_rp.eq(detail.groupby('transaction_id').omzet_hitung_rp.sum()).all(),'Semua ID cocok')
check('Rekap tanggal-menu unik',not daily.duplicated(['tanggal','menu_id']).any(),len(daily))
check('Kalender lengkap',len(calendar)==(pd.Timestamp(END_DATE)-pd.Timestamp(START_DATE)).days+1 and calendar.tanggal.is_unique,len(calendar))
drink_lines=detail.assign(drink=detail.kategori_menu.eq('Minuman')).groupby('transaction_id').drink.sum()
check('Maksimal satu jenis minuman per pesanan',drink_lines.le(1).all(),int(drink_lines.max()))
has_main=detail.kategori_menu.isin(['Ayam','Paket','Nasi Cokot']).groupby(detail.transaction_id).any()
food_slots=header.set_index('transaction_id').jumlah_menu_berbeda-drink_lines
check('Slot makanan memuat menu utama',has_main[food_slots.gt(0)].all(),'Add-on tidak menjadi satu-satunya makanan')
observed_drink_rate=float(header.ada_minuman.mean())
drink_tolerance=max(1/N_TRANSACTIONS,6*np.sqrt(DRINK_PROBABILITY*(1-DRINK_PROBABILITY)/N_TRANSACTIONS))
check('Proporsi minuman dalam toleransi sampling',abs(observed_drink_rate-DRINK_PROBABILITY)<=drink_tolerance,
      f'target={DRINK_PROBABILITY:.4f}; aktual={observed_drink_rate:.4f}; toleransi={drink_tolerance:.4f}')
check('Header ada_minuman sesuai detail',header.set_index('transaction_id').ada_minuman.eq(drink_presence).all(),'Kehadiran dihitung dari kategori')
check('Basket biner 0/1',basket.drop(columns='transaction_id').isin([0,1]).all().all(),'Quantity tidak menjadi bobot kehadiran')
check('Basket mencakup setiap pesanan',len(basket)==N_TRANSACTIONS and basket.transaction_id.is_unique,len(basket))
check('Jumlah menu basket cocok header',basket.set_index('transaction_id').sum(axis=1).eq(header.set_index('transaction_id').jumlah_menu_berbeda).all(),'Semua keranjang cocok')
check('Split tidak membagi satu pesanan',detail.groupby('transaction_id').split.nunique().eq(1).all(),'train/validation/test di tingkat pesanan')
check('Ukuran split sesuai',header.split.value_counts().to_dict()=={'train':n_train,'validation':n_validation,'test':N_TRANSACTIONS-n_train-n_validation},header.split.value_counts().to_dict())
repeat=generate_raw(master,N_TRANSACTIONS,SEED,DRINK_PROBABILITY)
check('Reproduksibilitas seed',raw.equals(repeat),'Generator diulang dengan parameter yang sama')
for probability in [0.0,1.0]:
    boundary=generate_raw(master,120,SEED,probability)
    presence=boundary.menu_id.isin(master.loc[master.kategori_menu.eq('Minuman'),'menu_id'])
    by_order=presence.groupby(boundary.transaction_id).any()
    check(f'Uji batas peluang minuman {probability}',by_order.eq(bool(probability)).all(),f'120 pesanan, proporsi={by_order.mean():.1f}')
check('Workbook sumber tidak berubah',hashlib.sha256(SOURCE_PATH.read_bytes()).hexdigest()==source_hash,source_hash)
validation=pd.DataFrame(checks)
print(validation.to_string(index=False))
assert validation.status.eq('LULUS').all(), 'Validasi gagal; perbaiki sebelum ekspor.'
print(f'\nSemua {len(validation)} pemeriksaan LULUS.')


summary={'pesanan_unik':int(len(header)), 'baris_detail':int(len(detail)),
         'jumlah_menu_master':int(len(master)), 'total_unit_sintetis':int(detail.quantity.sum()),
         'omzet_sintetis_rp':int(detail.omzet_hitung_rp.sum()),
         'pesanan_dengan_minuman':int(header.ada_minuman.sum()),
         'proporsi_minuman':observed_drink_rate,
         'distribusi_jumlah_menu':{str(k):int(v) for k,v in header.jumlah_menu_berbeda.value_counts().sort_index().items()},
         'jumlah_tanggal_terisi':int(header.tanggal.nunique()),
         'tanggal_min':str(header.tanggal.min().date()),'tanggal_max':str(header.tanggal.max().date()),
         'jumlah_validasi_lulus':int(validation.status.eq('LULUS').sum()),
         'execution_environment':EXECUTION_ENVIRONMENT}
print(json.dumps(summary,indent=2))
fig,axes=plt.subplots(1,3,figsize=(15,4.5))
count_dist=header.jumlah_menu_berbeda.value_counts().sort_index()
axes[0].bar(count_dist.index.astype(str),count_dist.values,color='#9E2A2B')
axes[0].set(title='Jumlah menu per pesanan',xlabel='Menu berbeda',ylabel='Pesanan sintetis')
axes[1].bar(['Tanpa minuman','Dengan minuman'],[(~header.ada_minuman).sum(),header.ada_minuman.sum()],color=['#587B7F','#D4A373'])
axes[1].set(title=f'Pesanan dengan minuman: {observed_drink_rate:.2%}',ylabel='Pesanan sintetis')
monthly=header.groupby(header.tanggal.dt.to_period('M')).size()
axes[2].bar([str(p) for p in monthly.index],monthly.values,color='#587B7F')
axes[2].tick_params(axis='x',rotation=60)
axes[2].set(title='Sebaran bulan simulasi',ylabel='Pesanan sintetis')
fig.suptitle('Dapur Ladziz — diagnostik data SINTETIS',fontweight='bold')
fig.tight_layout()
fig.savefig(OUTPUT_DIR/'grafik/diagnostik_sintetis.png',dpi=160,bbox_inches='tight')
plt.show()


tables={
    'data/master_menu.csv':master,
    'data/kalender.csv':calendar,
    'data/transaksi_header_sintetis.csv':header,
    'data/transaksi_detail_sintetis.csv':detail,
    'data/penjualan_harian_sintetis.csv':daily,
    'data/basket_biner_sintetis.csv':basket,
    'referensi/penjualan_harian_aktual.csv':source_sales,
    'referensi/pengeluaran_aktual.csv':source_expense,
    'raw/transaksi_detail_generated_raw.csv':raw,
}
definitions={
 'menu_id':'ID menu dari Master_Menu; identitas M001–M016 dipertahankan.',
 'nama_menu':'Nama menu pada workbook sumber.',
 'kategori_menu':'Ayam, Paket, Add-on, Nasi Cokot, atau Minuman.',
 'ukuran':'Kategori ukuran dari sumber; Reguler (ASUMSI_DUMMY) untuk es teh tetap merupakan asumsi.',
 'harga_menu_rp':'Harga jual referensi dalam rupiah; dianggap konstan sepanjang simulasi.',
 'tanggal':'Tanggal kalender/kejadian, ISO YYYY-MM-DD; tanggal sintetis bukan tanggal transaksi aktual.',
 'hari':'Nama hari dalam bahasa Indonesia, diturunkan dari tanggal.',
 'bulan':'Nomor bulan 1–12.', 'nama_bulan':'Nama bulan dalam bahasa Indonesia.',
 'tahun':'Tahun empat digit.', 'tahun_bulan':'Kunci bulan YYYY-MM.',
 'transaction_id':'ID satu pesanan; berulang pada detail, unik pada header dan basket.',
 'line_id':'ID unik satu item pesanan; transaction_id diikuti -LNN.',
 'jumlah_menu_berbeda':'Jumlah menu_id berbeda dalam pesanan (1–3).',
 'total_quantity':'Jumlah seluruh unit dalam pesanan; rentang 1–15, bukan batas 5 per pesanan.',
 'total_omzet_rp':'Jumlah omzet_hitung_rp seluruh item dalam pesanan sintetis.',
 'ada_minuman':'True jika sedikitnya satu item dalam pesanan berkategori Minuman.',
 'quantity':'Unit menu pada satu baris pesanan; integer 1–5.',
 'harga_satuan_rp':'Harga satuan; di detail sintetis berasal dari harga master, di pengeluaran merupakan harga beli tercatat.',
 'omzet_hitung_rp':'Detail: quantity × harga_satuan_rp. Harian: jumlah omzet tiap tanggal-menu. Sumber aktual tetap nominal sumber.',
 'jumlah_terjual':'Jumlah unit per tanggal-menu; satuan berbeda dari jumlah pesanan.',
 'asal_angka':'SINTETIS: quantity dan nominal transaksi baru dibuat generator, bukan alokasi rekap aktual.',
 'asal_transaksi':'SINTETIS: komposisi pesanan dibuat generator.',
 'data_origin':'SINTETIS untuk data buatan; AKTUAL hanya pada referensi rekap aktual.',
 'is_synthetic':'True menandai data buatan. CSV memakai literal True/False.',
 'generation_version':'Versi aturan generator untuk penelusuran hasil.',
 'seed':'Seed generator pesanan. Split menggunakan seed + 1.',
 'split':'train, validation atau test; pembagian opsional 80/10/10 berdasarkan ID pesanan, bukan baris.',
 'actual_record_id':'ID unik rekap aktual dari sumber; tidak dipakai untuk pesanan sintetis baru.',
 'expense_id':'ID unik pengeluaran aktual dari sumber.',
 'kategori_pengeluaran':'Kategori pengeluaran yang tercatat pada sumber.',
 'nama_pengeluaran':'Nama bahan, kemasan atau kebutuhan usaha yang dibeli.',
 'jumlah':'Jumlah pembelian sesuai satuan; dapat berupa desimal.',
 'satuan':'Satuan pembelian, misalnya kg, liter, paket atau tabung.',
 'total_pengeluaran_rp':'Jumlah pembelian × harga satuan; nominal aktual sumber, bukan biaya sintetis.',
 'source_reference':'Rujukan file, sheet dan baris asal catatan pengeluaran.',
}
key_map={
 'data/master_menu.csv':{'menu_id':'PK'},'data/kalender.csv':{'tanggal':'PK'},
 'data/transaksi_header_sintetis.csv':{'transaction_id':'PK','tanggal':'FK Kalender'},
 'data/transaksi_detail_sintetis.csv':{'line_id':'PK','transaction_id':'FK Header','menu_id':'FK Master_Menu','tanggal':'FK Kalender'},
 'data/penjualan_harian_sintetis.csv':{'tanggal':'PK gabungan + FK Kalender','menu_id':'PK gabungan + FK Master_Menu'},
 'data/basket_biner_sintetis.csv':{'transaction_id':'PK + FK Header'},
 'referensi/penjualan_harian_aktual.csv':{'actual_record_id':'PK','menu_id':'FK Master_Menu'},
 'referensi/pengeluaran_aktual.csv':{'expense_id':'PK'},
 'raw/transaksi_detail_generated_raw.csv':{'line_id':'PK','transaction_id':'Kunci pesanan','menu_id':'FK Master_Menu'}
}
dictionary=[]
for filename,df in tables.items():
    export=df.copy()
    for col in export.columns:
        if pd.api.types.is_datetime64_any_dtype(export[col]):
            export[col]=export[col].dt.strftime('%Y-%m-%d')
    export.to_csv(OUTPUT_DIR/filename,index=False,encoding='utf-8-sig',lineterminator='\n')
    for col in df.columns:
        binary=filename=='data/basket_biner_sintetis.csv' and col!='transaction_id'
        assert col in definitions or (binary and col in master.menu_id.tolist()),col
        desc=f'Kehadiran menu {col} dalam pesanan: 1 ada, 0 tidak; bukan quantity.' if binary else definitions[col]
        series=df[col]
        dtype='date' if col=='tanggal' else 'boolean' if pd.api.types.is_bool_dtype(series) else 'integer' if pd.api.types.is_integer_dtype(series) else 'decimal' if pd.api.types.is_float_dtype(series) else 'string'
        origin=('AKTUAL_REFERENSI' if filename.startswith('referensi/') else 'MASTER_SUMBER' if filename.endswith('master_menu.csv') else 'TURUNAN_KALENDER' if filename.endswith('kalender.csv') else 'SINTETIS')
        dictionary.append(dict(file=filename,kolom=col,tipe_data=dtype,wajib='Ya',
                               peran_kunci=key_map.get(filename,{}).get(col,'Atribut'),
                               definisi=desc,asal_data=origin,contoh=str(export[col].iloc[0])))
data_dictionary=pd.DataFrame(dictionary)
data_dictionary.to_csv(OUTPUT_DIR/'dokumentasi/data_dictionary.csv',index=False,encoding='utf-8-sig')
pd.DataFrame(wrangling_log).to_csv(OUTPUT_DIR/'dokumentasi/log_wrangling.csv',index=False,encoding='utf-8-sig')

# Uji file hasil ekspor, bukan hanya DataFrame di memori.
csv_header=pd.read_csv(OUTPUT_DIR/'data/transaksi_header_sintetis.csv')
csv_detail=pd.read_csv(OUTPUT_DIR/'data/transaksi_detail_sintetis.csv')
csv_basket=pd.read_csv(OUTPUT_DIR/'data/basket_biner_sintetis.csv')
check('CSV hasil ekspor dapat dibaca ulang',len(csv_header)==N_TRANSACTIONS and len(csv_detail)==len(detail) and len(csv_basket)==N_TRANSACTIONS,'Jumlah baris cocok')
check('CSV mempertahankan nilai dan ID',csv_detail.line_id.tolist()==detail.line_id.tolist() and csv_detail.omzet_hitung_rp.sum()==detail.omzet_hitung_rp.sum(),'ID dan total omzet cocok')
check('CSV tanggal ISO',csv_detail.tanggal.str.fullmatch(r'\d{4}-\d{2}-\d{2}').all(),'YYYY-MM-DD')
check('CSV tidak berisi kolom indeks tambahan',not any(c.startswith('Unnamed:') for c in csv_detail.columns),'index=False')
check('Kamus data mencakup semua kolom',len(data_dictionary)==sum(len(df.columns) for df in tables.values()),len(data_dictionary))
# Periksa semua CSV, termasuk referensi aktual, sesudah ekspor.
for name, frame in tables.items():
    reread = pd.read_csv(OUTPUT_DIR/name)
    blanks = reread.select_dtypes(include=['object','string']).apply(lambda col: col.astype(str).str.strip().eq('').any()).any()
    check(f'Seluruh kolom wajib terisi: {name}', not reread.isna().any().any() and not blanks, len(reread))
    if 'tanggal' in reread:
        check(f'Tanggal ekspor ISO: {name}', reread.tanggal.astype(str).str.fullmatch(r'\d{4}-\d{2}-\d{2}').all(), 'YYYY-MM-DD')
validation=pd.DataFrame(checks)
assert validation.status.eq('LULUS').all()
validation.to_csv(OUTPUT_DIR/'dokumentasi/hasil_validasi.csv',index=False,encoding='utf-8-sig')
summary['jumlah_validasi_lulus']=len(validation)
summary['data_dictionary_entries']=len(data_dictionary)
manifest={'config':CONFIG,'source_workbook':SOURCE_NAME,'source_sha256':source_hash,
          'generated_raw_sha256':raw_hash,'versions':VERSIONS,'summary':summary,
          'files':{name:{'rows':len(df),'columns':list(df.columns),
                         'sha256':hashlib.sha256((OUTPUT_DIR/name).read_bytes()).hexdigest()}
                   for name,df in tables.items()}}
(OUTPUT_DIR/'dokumentasi/manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
(OUTPUT_DIR/'dokumentasi/requirements_tested.txt').write_text('\n'.join(f'{k}=={v}' for k,v in VERSIONS.items() if k!='python')+'\n',encoding='utf-8')
print(f'Ekspor selesai: {len(tables)} CSV data, {len(data_dictionary)} definisi kolom, {len(validation)} validasi LULUS.')


readme=f"""# Paket Dapur Ladziz — data SINTETIS

## Hasil
- Pesanan unik: {len(header):,}
- Baris detail: {len(detail):,}
- Periode: {START_DATE} sampai {END_DATE}
- Pesanan dengan minuman: {int(header.ada_minuman.sum()):,} ({observed_drink_rate:.2%}); peluang generator {DRINK_PROBABILITY:.3f}.
- Validasi: {len(validation)} LULUS.
- Lingkungan eksekusi: {EXECUTION_ENVIRONMENT}.

## Berkas
- data/master_menu.csv: 16 menu dari workbook sumber.
- data/kalender.csv: kalender lengkap periode simulasi.
- data/transaksi_header_sintetis.csv: satu baris per pesanan.
- data/transaksi_detail_sintetis.csv: satu baris per menu dalam pesanan.
- data/penjualan_harian_sintetis.csv: agregat tanggal-menu dari detail.
- data/basket_biner_sintetis.csv: transaction_id dan kolom M001–M016 bernilai 0/1.
- raw/: hasil generator sebelum wrangling dan pengayaan master.
- referensi/: rekap penjualan dan pengeluaran aktual yang terpisah dari data sintetis.
- dokumentasi/: kamus data, log wrangling, hasil validasi, parameter, versi dan hash.
- grafik/: diagnostik distribusi sintetis.

## Aturan dan batas pemakaian
Quantity maksimal 5 berlaku PER MENU, sehingga total pesanan dapat mencapai 15 unit.
Jumlah menu 1–3 dipilih dengan peluang sama besar. Minuman dipilih dengan Bernoulli 0,400
di tingkat pesanan; hasil tidak harus tepat 40%. Pesanan terpilih memuat tepat satu jenis
minuman. Makanan memiliki minimal satu menu utama; add-on hanya tambahan. Pesanan minuman
saja diperbolehkan. Menu dan harga berasal dari master, dengan asumsi harga tetap untuk
seluruh periode. Tidak dibuat pola musim, hari libur usaha, atau pasangan favorit.

Seluruh {N_TRANSACTIONS:,} pesanan adalah buatan, bukan tambahan histori pelanggan. Pesanan dummy
lama tidak digabung. Rekap aktual 652 unit dan Rp5.490.000 serta pengeluaran aktual
Rp3.144.890 tetap terpisah. Jangan mengurangkan biaya aktual delapan hari dari omzet
sintetis sebelas bulan. Tidak ada pengeluaran sintetis, HPP atau laba simulasi yang dibuat.
Ukuran es teh Reguler (ASUMSI_DUMMY) tetap merupakan asumsi dari master.

## Wrangling
Master diperiksa dari segi kolom wajib, teks, ID dan harga. Detail diperiksa dari segi
duplikat identik, kunci unik, tanggal, quantity serta referensi menu; kemudian diperkaya
dengan nama/kategori/harga melalui join many-to-one. Omzet dihitung ulang. Header,
rekap harian, kalender, basket dan split diturunkan secara konsisten. Data tidak sengaja
dikotori: bila jumlah duplikat yang dibuang nol, hal itu dilaporkan apa adanya.

## Cara memakai untuk model
Untuk Apriori/FP-Growth atau metode keranjang lain, ambil hanya kolom M001–M016 dari
basket. quantity tidak menjadi bobot support. Ambil ID train dari header (80% train,
10% validation, 10% test) lalu filter basket/detail berdasarkan ID, sehingga item satu
pesanan tidak tersebar ke beberapa split. Split bersifat opsi eksperimen; semua split
tetap berasal dari aturan generator yang sama. Evaluasi tidak membuktikan generalisasi
ke pelanggan nyata. Tidak disediakan target supervised atau label rekomendasi aktual.

## Menjalankan ulang di Colab
Unggah notebook, jalankan berurutan, unggah workbook saat diminta. Sel akhir mengunduh
ZIP hasil; simpan juga notebook dengan outputnya. Gunakan seed, kode, workbook dan
versi paket yang sama untuk pengulangan identik. Lihat manifest untuk parameter lengkap.

## Sumber
Workbook pengguna: {SOURCE_NAME}, terutama Master_Menu.
Google Colab FAQ: https://research.google.com/colaboratory/faq.html
NumPy Generator: https://numpy.org/doc/stable/reference/random/generator.html
"""
(OUTPUT_DIR/'README.md').write_text(readme,encoding='utf-8')
train_ids=header.loc[header.split.eq('train'),'transaction_id']
train_basket=basket.loc[basket.transaction_id.isin(train_ids)].set_index('transaction_id').astype(bool)
print('Contoh input model train:',train_basket.shape)
print(train_basket.head(3).to_string())
print('Notebook selesai. Selanjutnya unduh paket hasil.')


archive_path=Path(shutil.make_archive(str(OUTPUT_DIR),'zip',root_dir=OUTPUT_DIR))
print('ZIP:',archive_path.name)
print('Ukuran byte:',archive_path.stat().st_size)
if IN_COLAB:
    from google.colab import files
    files.download(str(archive_path))
else:
    print('Gagal menjalankan pada Google Colab.')
