import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

function Unvanlar() {
  const navigate = useNavigate();
  const location = useLocation();
  const userRole = localStorage.getItem('userRole');

  const [unvanlar, setUnvanlar] = useState([]);
  const [yeniUnvanAdi, setYeniUnvanAdi] = useState('');
  const [duzenlemeModu, setDuzenlemeModu] = useState(false);
  const [guncellenecekId, setGuncellenecekId] = useState(null);

  useEffect(() => {
    unvanlariGetir();
  }, []);

  const unvanlariGetir = async () => {
    try {
      const res = await api.get('/personel/unvanlar');
      setUnvanlar(res.data);
    } catch (error) {
      console.error("Unvanlar çekilirken hata:", error);
    }
  };

  const handleKaydet = async (e) => {
    e.preventDefault();
    try {
      if (duzenlemeModu) {
        await api.put(`/personel/unvanlar/${guncellenecekId}`, { UnvanAdi: yeniUnvanAdi });
        alert("Unvan güncellendi!");
      } else {
        await api.post('/personel/unvanlar', { UnvanAdi: yeniUnvanAdi });
        alert("Yeni unvan eklendi!");
      }
      setYeniUnvanAdi('');
      setDuzenlemeModu(false);
      unvanlariGetir();
    } catch (error) {
      alert("İşlem başarısız!");
    }
  };

  const handleSil = async (id) => {
    if (window.confirm("Bu unvanı silmek istediğinize emin misiniz?")) {
      try {
        await api.delete(`/personel/unvanlar/${id}`);
        alert("Unvan silindi!");
        unvanlariGetir();
      } catch (error) {
        alert("Silme hatası: Bu unvana sahip personeller olabilir.");
      }
    }
  };

  return (
    <div style={styles.container}>
      {/* SIDEBAR BAŞLANGIÇ */}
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
          <p onClick={() => navigate('/profil')} style={{ ...styles.menuItem, ...(location.pathname === '/profil' ? styles.activeMenuItem : {}) }}>👤 Profilim</p>
          <p onClick={() => { localStorage.clear(); navigate('/login'); }} style={{ ...styles.menuItem, color: '#ff4d4d', borderTop: '1px solid #233554', marginTop: '20px' }}>🚪 Çıkış Yap</p>
        </div>
      </div>
      {/* SIDEBAR BİTİŞ */}

      <div style={styles.content}>
        <div style={styles.addCard}>
          <h3 style={{ color: '#64ffda', marginTop: 0 }}>
            {duzenlemeModu ? "Unvanı Güncelle" : "Yeni Unvan Ekle"}
          </h3>
          <form onSubmit={handleKaydet} style={{ display: 'flex', gap: '15px' }}>
            <input
              placeholder="Unvan Adı (Örn: Kıdemli Geliştirici)"
              value={yeniUnvanAdi}
              onChange={e => setYeniUnvanAdi(e.target.value)}
              style={styles.input}
              required
            />
            <button type="submit" style={styles.addButton}>
              {duzenlemeModu ? "Güncelle" : "Ekle"}
            </button>
            {duzenlemeModu && (
              <button type="button" onClick={() => { setDuzenlemeModu(false); setYeniUnvanAdi(''); }} style={styles.cancelButton}>
                İptal
              </button>
            )}
          </form>
        </div>

        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.th}>Unvan Adı</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {unvanlar.map(u => (
                <tr key={u.ID} style={styles.tableRow}>
                  <td style={styles.td}>{u.UnvanAdi}</td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>
                    <button onClick={() => { setDuzenlemeModu(true); setGuncellenecekId(u.ID); setYeniUnvanAdi(u.UnvanAdi); }} style={styles.editBtn}>Düzenle</button>
                    <button onClick={() => handleSil(u.ID)} style={styles.deleteBtn}>Sil</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', minHeight: '100vh', backgroundColor: '#0a192f', color: '#e6f1ff', fontFamily: 'sans-serif' },
  sidebar: { width: '260px', backgroundColor: '#112240', padding: '30px 20px', borderRight: '1px solid #233554' },
  menuItem: { padding: '14px 16px', cursor: 'pointer', borderRadius: '8px', marginBottom: '8px', color: '#8892b0', transition: '0.3s', fontWeight: '500' },
  activeMenuItem: { color: '#64ffda', backgroundColor: 'rgba(100, 255, 218, 0.1)' },
  content: { flex: 1, padding: '40px', overflowY: 'auto' },
  addCard: { backgroundColor: '#112240', padding: '25px', borderRadius: '12px', marginBottom: '35px', border: '1px solid #233554' },
  input: { flex: 1, padding: '12px 16px', borderRadius: '6px', border: '1px solid #233554', backgroundColor: '#0a192f', color: '#ccd6f6', outline: 'none' },
  addButton: { backgroundColor: '#64ffda', color: '#0a192f', border: 'none', borderRadius: '6px', padding: '12px 25px', fontWeight: '700', cursor: 'pointer' },
  cancelButton: { backgroundColor: 'transparent', color: '#8892b0', border: '1px solid #8892b0', borderRadius: '6px', padding: '12px', cursor: 'pointer' },
  tableCard: { backgroundColor: '#112240', borderRadius: '12px', overflow: 'hidden', border: '1px solid #233554' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { backgroundColor: '#1d2d50', textAlign: 'left', color: '#64ffda' },
  tableRow: { borderBottom: '1px solid #233554' },
  th: { padding: '15px 20px' },
  td: { padding: '15px 20px', color: '#8892b0' },
  editBtn: { backgroundColor: 'rgba(100, 255, 218, 0.1)', color: '#64ffda', border: '1px solid #64ffda', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', marginRight: '8px' },
  deleteBtn: { backgroundColor: 'rgba(255, 77, 77, 0.1)', color: '#ff4d4d', border: '1px solid #ff4d4d', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }
};

export default Unvanlar;