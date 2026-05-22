import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminIzinYonetimi = () => {
  const [talepler, setTalepler] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const userRole = localStorage.getItem('userRole');

  useEffect(() => {
    fetchTalepler();
  }, []);

  const fetchTalepler = async () => {
    try {
      setLoading(true);
      const response = await api.get('/personel/izin/hepsi');
      setTalepler(response.data);
    } catch (err) {
      console.error("İzinler çekilemedi:", err);
      alert("İzin talepleri listelenirken bir sorun oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleKarar = async (id, karar) => {
    if (!window.confirm(`Bu talebi ${karar} olarak işaretlemek istediğinize emin misiniz?`)) return;

    try {
      const response = await api.put(`/personel/izin/durum/${id}`, { durum: karar });
      if (response.data.success) {
        setTalepler(prev => prev.filter(item => item.ID !== id));
        alert(`Talep ${karar.toLowerCase()} ve listeden kaldırıldı.`);
      }
    } catch (err) {
      alert("Sunucuya ulaşılamadı.");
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
              {/* İzin Yönetimi Sekmesi */}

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
        <div style={styles.headerArea}>
          <h2 style={styles.title}>Gelen İzin Talepleri</h2>
          <p style={{ color: '#8892b0' }}>Personellerden onay bekleyen tüm izin istekleri.</p>
        </div>

        {loading ? (
          <div style={styles.center}>Yükleniyor...</div>
        ) : (
          <div style={styles.listContent}>
            {talepler.length === 0 ? (
              <p style={styles.emptyText}>Bekleyen izin talebi bulunmuyor.</p>
            ) : (
              talepler.map((item) => (
                <div key={item.ID} style={styles.card}>
                  <div style={styles.cardHeader}>
                    <span style={styles.personelAd}>{item.Ad} {item.Soyad}</span>
                    <div style={styles.badge}>
                      <span style={styles.badgeText}>{item.Durum}</span>
                    </div>
                  </div>

                  <p style={styles.tarihText}>
                    📅 {item.BaslangicTarihi.split('T')[0]} ➔ {item.BitisTarihi.split('T')[0]}
                  </p>
                  <p style={styles.aciklama}>{item.Aciklama || "Açıklama belirtilmemiş."}</p>

                  <div style={styles.buttonGroup}>
                    <button
                      style={{ ...styles.btn, ...styles.onayBtn }}
                      onClick={() => handleKarar(item.ID, 'Onaylandı')}
                    >
                      Onayla
                    </button>
                    <button
                      style={{ ...styles.btn, ...styles.redBtn }}
                      onClick={() => handleKarar(item.ID, 'Reddedildi')}
                    >
                      Reddet
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', minHeight: '100vh', backgroundColor: '#0a192f', color: '#e6f1ff', fontFamily: 'sans-serif' },
  sidebar: { width: '260px', backgroundColor: '#112240', padding: '30px 20px', borderRight: '1px solid #233554', position: 'sticky', top: 0, height: '100vh' },
  menuItem: { padding: '14px 16px', cursor: 'pointer', borderRadius: '8px', marginBottom: '8px', color: '#8892b0', transition: '0.3s', fontWeight: '500' },
  activeMenuItem: { color: '#64ffda', backgroundColor: 'rgba(100, 255, 218, 0.1)' },
  content: { flex: 1, padding: '40px', overflowY: 'auto' },
  headerArea: { marginBottom: '30px' },
  title: { color: '#64ffda', fontSize: '24px', fontWeight: 'bold', margin: 0 },
  center: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px', color: '#64ffda' },
  listContent: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' },
  card: { backgroundColor: '#112240', borderRadius: '12px', padding: '20px', border: '1px solid #233554', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '15px', alignItems: 'center' },
  personelAd: { color: '#64ffda', fontSize: '18px', fontWeight: 'bold' },
  badge: { backgroundColor: 'rgba(100, 255, 218, 0.1)', padding: '4px 10px', borderRadius: '4px' },
  badgeText: { color: '#64ffda', fontSize: '12px', fontWeight: 'bold' },
  tarihText: { color: '#ccd6f6', fontSize: '14px', marginBottom: '10px', fontWeight: '500' },
  aciklama: { color: '#8892b0', fontSize: '14px', lineHeight: '1.6', marginBottom: '20px', height: '50px', overflowY: 'auto' },
  buttonGroup: { display: 'flex', gap: '10px' },
  btn: { flex: 1, padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', color: '#fff', transition: '0.2s' },
  onayBtn: { backgroundColor: '#2e7d32' },
  redBtn: { backgroundColor: '#c62828' },
  emptyText: { color: '#8892b0', fontSize: '16px', gridColumn: '1/-1', textAlign: 'center', marginTop: '50px' }
};

export default AdminIzinYonetimi;