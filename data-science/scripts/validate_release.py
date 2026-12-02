"""Audit independen atas CSV di disk, termasuk sumber aktual. Tidak membuat transaksi."""
from pathlib import Path
import argparse
import hashlib
import json
import pandas as pd
import numpy as np

ROOT = Path(__file__).resolve().parents[1]


def audit(dataset):
    results = []
    def check(name, condition, evidence=''):
        results.append({'pemeriksaan': name, 'status': 'LULUS' if bool(condition) else 'GAGAL', 'bukti': str(evidence)})
    manifest = json.loads((dataset/'dokumentasi/manifest.json').read_text())
    tables = {name: pd.read_csv(dataset/name) for name in manifest['files']}
    for name, df in tables.items():
        meta = manifest['files'][name]
        check('SHA256: '+name, hashlib.sha256((dataset/name).read_bytes()).hexdigest()==meta['sha256'])
        check('Skema dan baris: '+name, list(df.columns)==meta['columns'] and len(df)==meta['rows'], len(df))
        text = df.select_dtypes(include=['object','string'])
        empty = text.apply(lambda s: s.astype(str).str.strip().eq('').any()).any()
        check('Kolom wajib lengkap: '+name, not df.isna().any().any() and not empty)
        check('Tidak ada baris identik: '+name, not df.duplicated().any())
        if 'tanggal' in df:
            parsed = pd.to_datetime(df.tanggal, errors='coerce')
            check('Tanggal ISO sah: '+name, df.tanggal.astype(str).str.fullmatch(r'\d{4}-\d{2}-\d{2}').all() and parsed.notna().all())
    m=tables['data/master_menu.csv']; h=tables['data/transaksi_header_sintetis.csv']; d=tables['data/transaksi_detail_sintetis.csv']
    b=tables['data/basket_biner_sintetis.csv']; a=tables['data/penjualan_harian_sintetis.csv']; cal=tables['data/kalender.csv']
    s=tables['referensi/penjualan_harian_aktual.csv']; e=tables['referensi/pengeluaran_aktual.csv']; raw=tables['raw/transaksi_detail_generated_raw.csv']
    def same(left,right,keys):
        try:
            pd.testing.assert_frame_equal(left.sort_values(keys).reset_index(drop=True),right.sort_values(keys).reset_index(drop=True),check_dtype=False)
            return True
        except AssertionError:return False
    for name,df,keys in [('master',m,['menu_id']),('header',h,['transaction_id']),('detail',d,['line_id']),('item',d,['transaction_id','menu_id']),('harian',a,['tanggal','menu_id']),('aktual',s,['actual_record_id']),('pengeluaran',e,['expense_id']),('basket',b,['transaction_id'])]:
        check('Kunci unik '+name, not df.duplicated(keys).any())
    n=manifest['config']['n_transactions']
    check('Pesanan unik minimal 10.000 dan sesuai config',h.transaction_id.nunique()==n and n>=10000,n)
    check('Relasi detail-header lengkap',set(d.transaction_id)==set(h.transaction_id))
    check('Relasi detail dan aktual ke master',d.menu_id.isin(m.menu_id).all() and s.menu_id.isin(m.menu_id).all())
    check('Referensi tanggal ke kalender', all(df.tanggal.isin(cal.tanggal).all() for df in [d,h,a,s,e]))
    check('Satu tanggal dan split per pesanan',d.groupby('transaction_id')[['tanggal','split']].nunique().eq(1).all().all())
    check('Menu 1–3 dan quantity integer 1–5',h.jumlah_menu_berbeda.between(1,3).all() and d.quantity.between(1,5).all() and d.quantity.mod(1).eq(0).all())
    check('Harga dan nominal setiap item',d.harga_satuan_rp.eq(d.menu_id.map(m.set_index('menu_id').harga_menu_rp)).all() and d.omzet_hitung_rp.eq(d.quantity*d.harga_satuan_rp).all())
    grouped=d.groupby('transaction_id',as_index=False).agg(tanggal=('tanggal','first'),jumlah_menu_berbeda=('menu_id','nunique'),total_quantity=('quantity','sum'),total_omzet_rp=('omzet_hitung_rp','sum'),split=('split','first'))
    check('Seluruh header sama hasil detail',same(grouped,h[grouped.columns],['transaction_id']))
    daily=d.groupby(['tanggal','menu_id'],as_index=False).agg(jumlah_terjual=('quantity','sum'),omzet_hitung_rp=('omzet_hitung_rp','sum'))
    check('Seluruh rekap tanggal-menu sesuai detail',same(daily,a[daily.columns],['tanggal','menu_id']))
    presence=pd.crosstab(d.transaction_id,d.menu_id).gt(0).astype(int).reindex(columns=m.menu_id.tolist(),fill_value=0).reset_index()
    presence.columns.name=None
    check('Semua sel basket sama kehadiran detail',same(presence,b,['transaction_id']))
    drinks=d.assign(drink=d.kategori_menu.eq('Minuman')).groupby('transaction_id').drink.sum()
    check('Minuman header sesuai detail dan maksimum satu jenis',h.set_index('transaction_id').ada_minuman.eq(drinks.gt(0)).all() and drinks.le(1).all())
    p=manifest['config']['drink_probability'];obs=float(h.ada_minuman.mean());tol=max(1/n,6*np.sqrt(p*(1-p)/n))
    check('Proporsi minuman sesuai toleransi sampling',abs(obs-p)<=tol,obs)
    check('Label sintetis konsisten',all(df.data_origin.eq('SINTETIS').all() for df in [raw,d,h,a]) and all(df.is_synthetic.eq(True).all() for df in [raw,d,h]) and d.asal_angka.eq('SINTETIS').all() and d.asal_transaksi.eq('SINTETIS').all())
    check('Raw mempertahankan ID menu quantity dan tanggal',same(raw[d.columns.intersection(raw.columns)],d[d.columns.intersection(raw.columns)],['line_id']))
    check('Split sesuai hitungan parameter',h.split.value_counts().to_dict()=={'train':int(n*.8),'validation':int(n*.1),'test':n-int(n*.8)-int(n*.1)})
    check('Kalender lengkap', cal.tanggal.tolist()==pd.date_range(manifest['config']['start_date'],manifest['config']['end_date']).strftime('%Y-%m-%d').tolist())
    workbook=ROOT/'input/Dataset_Awal_Berlabel_Final_Fix.xlsx'
    source=pd.read_excel(workbook,sheet_name=None)
    check('SHA256 workbook sumber',hashlib.sha256(workbook.read_bytes()).hexdigest()==manifest['source_sha256'])
    for sheet,df in [('Master_Menu',m),('Penjualan_Harian_Aktual',s),('Pengeluaran',e)]:
        original=source[sheet].copy()
        if 'tanggal' in original:original['tanggal']=pd.to_datetime(original.tanggal).dt.strftime('%Y-%m-%d')
        check('Seluruh nilai sesuai workbook '+sheet,same(original,df,[df.columns[0]]))
    check('ID sintetis tidak memakai pesanan lama',not set(h.transaction_id)&set(source['Transaksi_Detail_Analitik'].transaction_id))
    check('Aktual 104 baris 652 unit 5.490.000 rupiah',len(s)==104 and s.jumlah_terjual.sum()==652 and s.omzet_hitung_rp.sum()==5490000)
    check('Biaya 71 baris 3.144.890 rupiah',len(e)==71 and np.isclose(e.total_pengeluaran_rp.sum(),3144890))
    check('Nominal setiap pengeluaran',np.allclose(e.jumlah*e.harga_satuan_rp,e.total_pengeluaran_rp))
    check('Tanggal penjualan dan biaya sesuai delapan tanggal',set(s.tanggal)==set(e.tanggal) and s.tanggal.nunique()==8)
    check('Estimasi laba sederhana aktual 2.345.110',np.isclose(s.omzet_hitung_rp.sum()-e.total_pengeluaran_rp.sum(),2345110))
    dic=pd.read_csv(dataset/'dokumentasi/data_dictionary.csv',keep_default_na=False)
    expected={(name,col) for name,df in tables.items() for col in df.columns}
    check('Kamus mencakup tepat semua kolom',set(zip(dic.file,dic.kolom))==expected and len(dic)==len(expected),len(dic))
    check('Kamus seluruh isian termasuk contoh lengkap',not dic.astype(str).apply(lambda col:col.str.strip().eq('').any()).any())
    validation=pd.read_csv(dataset/'dokumentasi/hasil_validasi.csv')
    check('Pemeriksaan generator seluruhnya lulus',validation.status.eq('LULUS').all(),len(validation))
    return pd.DataFrame(results)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--dataset',type=Path,default=ROOT/'dataset')
    args=parser.parse_args()
    result=audit(args.dataset.resolve())
    path=args.dataset/'dokumentasi/audit_independen.csv'
    result.to_csv(path,index=False,encoding='utf-8-sig')
    print(result.to_string(index=False))
    print(f'{result.status.eq("LULUS").sum()}/{len(result)} pemeriksaan LULUS')
    if not result.status.eq('LULUS').all():raise SystemExit(1)
