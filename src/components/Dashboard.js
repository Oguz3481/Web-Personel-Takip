import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [personeller, setPersoneller] = useState([]);
  const [birimler, setBirimler] = useState([]);
  const [unvanlar, setUnvanlar] = useState([]);
  const [duzenlemeModu, setDuzenlemeModu] = useState(false);
  const [guncellenecekId, setGuncellenecekId] = useState(null);
  const [aramaMetni, setAramaMetni] = useState('');

  const [yeniPersonel, setYeniPersonel] = useState({
    Ad: '', Soyad: '', TC: '', Telefon: '', Eposta: '', BirimID: '', UnvanID: ''
  });

  const userRole = localStorage.getItem('userRole');

  const filtrelenenPersoneller = personeller.filter(p => {
    const tcDegeri = p.TcNo ? String(p.TcNo).trim() : '';
    const ad = p.Ad ? p.Ad.toLowerCase().trim() : '';
    const soyad = p.Soyad ? p.Soyad.toLowerCase().trim() : '';
    const arama = aramaMetni.toLowerCase().trim();
    return ad.includes(arama) || soyad.includes(arama) || tcDegeri.includes(arama);
  });

  useEffect(() => {
    verileriGetir();
  }, []);

  const verileriGetir = async () => {
    try {
      const pRes = await api.get('/personel');
      const bRes = await api.get('/personel/birimler');
      const uRes = await api.get('/personel/unvanlar');
      setPersoneller(pRes.data);
      setBirimler(bRes.data);
      setUnvanlar(uRes.data);
    } catch (error) {
      console.error("Veri çekilirken hata oluştu:", error);
    }
  };

  const handleKaydet = async (e) => {
    e.preventDefault();
    if (yeniPersonel.TC && yeniPersonel.TC.length !== 11) return alert("TC Kimlik No 11 hane olmalıdır!");
    if (yeniPersonel.Telefon && yeniPersonel.Telefon.length < 10) return alert("Lütfen geçerli bir telefon giriniz!");

    try {
      if (duzenlemeModu) {
        await api.put(`/personel/${guncellenecekId}`, yeniPersonel);
        alert("Güncellendi!");
      } else {
        await api.post('/personel', yeniPersonel);
        alert("Eklendi!");
      }
      formuTemizle();
      verileriGetir();
    } catch (error) {
      alert("İşlem başarısız!");
    }
  };

  const handleSil = async (id) => {
    if (window.confirm("Silmek istediğinize emin misiniz?")) {
      try {
        await api.delete(`/personel/${id}`);
        verileriGetir();
      } catch (error) {
        alert("Silme başarısız!");
      }
    }
  };

  const handleDuzenleHazirlik = (p) => {
    setDuzenlemeModu(true);
    setGuncellenecekId(p.Id);
    setYeniPersonel({
      Ad: p.Ad, Soyad: p.Soyad, TC: p.TcNo || '',
      Telefon: p.Telefon || '', Eposta: p.Email || '',
      BirimID: p.BirimId || '', UnvanID: p.UnvanId || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formuTemizle = () => {
    setYeniPersonel({ Ad: '', Soyad: '', TC: '', Telefon: '', Eposta: '', BirimID: '', UnvanID: '' });
    setDuzenlemeModu(false);
    setGuncellenecekId(null);
  };

  return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <h2 style={{ color: '#64ffda', textAlign: 'center', marginBottom: '30px' }}>P-TAKİP</h2>
        <div style={{ marginTop: '20px' }}>
          {userRole === 'Admin' && (
            <>
              <p onClick={() => navigate('/dashboard')} style={{ ...styles.menuItem, ...(location.pathname === '/dashboard' ? styles.activeMenuItem : {}) }}>🏠 Genel Özet</p>
              <p onClick={() => navigate('/personeller')} style={{ ...styles.menuItem, ...(location.pathname === '/personeller' ? styles.activeMenuItem : {}) }}>📊 Personel Yönetimi</p>
              <p onClick={() => navigate('/birimler')} style={{ ...styles.menuItem, ...(location.pathname === '/birimler' ? styles.activeMenuItem : {}) }}>📂 Birimler</p>
              <p onClick={() => navigate('/unvanlar')} style={{ ...styles.menuItem, ...(location.pathname === '/unvanlar' ? styles.activeMenuItem : {}) }}>🎖️ Unvanlar</p>
              <p onClick={() => navigate('/kullanicilar')} style={{ ...styles.menuItem, ...(location.pathname === '/kullanicilar' ? styles.activeMenuItem : {}) }}>🔑 Kullanıcı Ayarları</p>
              <p onClick={() => navigate('/admin-izinler')} style={{ ...styles.menuItem, ...(location.pathname === '/admin-izinler' ? styles.activeMenuItem : {}) }}>📅 İzin Yönetimi</p>
            </>
          )}

          {userRole === 'Personel' && (
            <>
              <p onClick={() => navigate('/izin-talep')} style={{ ...styles.menuItem, ...(location.pathname === '/izin-talep' ? styles.activeMenuItem : {}) }}>✍️ İzin Talebi Oluştur</p>
              <p onClick={() => navigate('/izinlerim')} style={{ ...styles.menuItem, ...(location.pathname === '/izinlerim' ? styles.activeMenuItem : {}) }}>📋 İzinlerim</p>
            </>
          )}

          <p onClick={() => navigate('/profil')} style={{ ...styles.menuItem, ...(location.pathname === '/profil' ? styles.activeMenuItem : {}) }}>👤 Profilim</p>
          <p onClick={() => { localStorage.clear(); navigate('/login'); }} style={{ ...styles.menuItem, color: '#ff4d4d', marginTop: '20px', borderTop: '1px solid #233554' }}>🚪 Çıkış Yap</p>
        </div>
      </div>

      <div style={styles.content}>
        {userRole === 'Admin' ? (
          <>
            <div style={styles.addCard}>
              <h3 style={{ color: '#64ffda', marginTop: 0 }}>{duzenlemeModu ? "Güncelle" : "Yeni Personel"}</h3>
              <form onSubmit={handleKaydet} style={styles.formGrid}>
                <input placeholder="Ad" value={yeniPersonel.Ad} onChange={e => setYeniPersonel({ ...yeniPersonel, Ad: e.target.value })} style={styles.input} required />
                <input placeholder="Soyad" value={yeniPersonel.Soyad} onChange={e => setYeniPersonel({ ...yeniPersonel, Soyad: e.target.value })} style={styles.input} required />
                <input placeholder="TC No" maxLength="11" value={yeniPersonel.TC} onChange={e => setYeniPersonel({ ...yeniPersonel, TC: e.target.value.replace(/\D/g, '') })} style={styles.input} />
                <input placeholder="Telefon" maxLength="11" value={yeniPersonel.Telefon} onChange={e => setYeniPersonel({ ...yeniPersonel, Telefon: e.target.value.replace(/\D/g, '') })} style={styles.input} />
                <input placeholder="E-posta" type="email" value={yeniPersonel.Eposta} onChange={e => setYeniPersonel({ ...yeniPersonel, Eposta: e.target.value })} style={styles.input} required />
                <select value={yeniPersonel.BirimID} onChange={e => setYeniPersonel({ ...yeniPersonel, BirimID: e.target.value })} style={styles.input} required>
                  <option value="">Birim Seçin</option>
                  {birimler.map(b => <option key={b.ID} value={b.ID}>{b.BirimAdi}</option>)}
                </select>
                <select value={yeniPersonel.UnvanID} onChange={e => setYeniPersonel({ ...yeniPersonel, UnvanID: e.target.value })} style={styles.input} required>
                  <option value="">Unvan Seçin</option>
                  {unvanlar.map(u => <option key={u.ID} value={u.ID}>{u.UnvanAdi}</option>)}
                </select>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" style={styles.addButton}>{duzenlemeModu ? "Güncelle" : "Kaydet"}</button>
                  {duzenlemeModu && <button type="button" onClick={formuTemizle} style={styles.cancelButton}>İptal</button>}
                </div>
              </form>
            </div>
            <div style={styles.tableCard}>
              <div style={styles.tableHeaderSection}>
                <h4 style={{ color: '#64ffda', margin: 0 }}>Personel Listesi</h4>
                <input placeholder="Ara..." value={aramaMetni} onChange={(e) => setAramaMetni(e.target.value)} style={styles.searchInput} />
              </div>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tableHeader}>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>Ad Soyad</th>
                    <th style={styles.th}>Birim/Unvan</th>
                    <th style={styles.th}>İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrelenenPersoneller.map(p => (
                    <tr key={p.Id} style={styles.tableRow}>
                      <td style={styles.tdId}>{p.Id}</td>
                      <td style={styles.td}>{p.Ad} {p.Soyad}</td>
                      <td style={styles.td}>{p.BirimAdi} / {p.UnvanAdi}</td>
                      <td style={styles.td}>
                        <button onClick={() => handleDuzenleHazirlik(p)} style={styles.editBtn}>Düzenle</button>
                        <button onClick={() => handleSil(p.Id)} style={styles.deleteBtn}>Sil</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div style={styles.welcomeCard}>
            <h2 style={{ color: '#64ffda' }}>Hoş Geldiniz!</h2>
            <p style={{ color: '#8892b0' }}>İzin taleplerinizi yönetmek için soldaki menüyü kullanabilirsiniz.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', height: '100vh', backgroundColor: '#0a192f', color: '#e6f1ff', fontFamily: 'Inter, sans-serif' },
  sidebar: { width: '260px', backgroundColor: '#112240', padding: '30px 20px', borderRight: '1px solid #233554' },
  menuItem: { padding: '14px 16px', cursor: 'pointer', borderRadius: '8px', fontSize: '15px', fontWeight: '500', marginBottom: '8px', color: '#8892b0', transition: '0.3s' },
  activeMenuItem: { color: '#64ffda', backgroundColor: 'rgba(100, 255, 218, 0.1)' },
  content: { flex: 1, padding: '40px', overflowY: 'auto' },
  addCard: { backgroundColor: '#112240', padding: '25px', borderRadius: '12px', marginBottom: '35px', border: '1px solid #233554' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' },
  input: { padding: '12px 16px', borderRadius: '6px', border: '1px solid #233554', backgroundColor: '#0a192f', color: '#ccd6f6', outline: 'none' },
  searchInput: { padding: '10px 15px', borderRadius: '6px', border: '1px solid #233554', backgroundColor: '#0a192f', color: '#ccd6f6', width: '250px' },
  tableHeaderSection: { padding: '20px', borderBottom: '1px solid #233554', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  addButton: { backgroundColor: '#64ffda', color: '#0a192f', border: 'none', borderRadius: '6px', padding: '12px', fontWeight: '700', cursor: 'pointer' },
  cancelButton: { backgroundColor: 'transparent', color: '#8892b0', border: '1px solid #8892b0', borderRadius: '6px', padding: '12px', cursor: 'pointer' },
  tableCard: { backgroundColor: '#112240', borderRadius: '12px', overflow: 'hidden', border: '1px solid #233554' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { backgroundColor: '#1d2d50', textAlign: 'left', color: '#64ffda' },
  tableRow: { borderBottom: '1px solid #233554' },
  th: { padding: '15px 20px' },
  td: { padding: '15px 20px', color: '#8892b0' },
  tdId: { padding: '15px 20px', color: '#64ffda', fontWeight: 'bold' },
  editBtn: { marginRight: '10px', backgroundColor: 'rgba(100, 255, 218, 0.1)', color: '#64ffda', border: '1px solid #64ffda', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' },
  deleteBtn: { backgroundColor: 'rgba(255, 77, 77, 0.1)', color: '#ff4d4d', border: '1px solid #ff4d4d', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' },
  welcomeCard: { textAlign: 'center', marginTop: '100px' }
};

export default Dashboard;