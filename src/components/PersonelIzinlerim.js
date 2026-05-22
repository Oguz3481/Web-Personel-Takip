import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

const PersonelIzinlerim = () => {
  const [izinler, setIzinler] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchMyIzinler = async () => {
      try {
        const userId = localStorage.getItem('userId');
        const response = await api.get(`/personel/izin/listem/${userId}`);
        setIzinler(response.data);
      } catch (err) {
        console.error("İzinler getirilemedi", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyIzinler();
  }, []);

  return (
    <div style={styles.container}>
      {/* SIDEBAR */}
      <div style={styles.sidebar}>
        <h2 style={{ color: '#64ffda', textAlign: 'center', marginBottom: '30px' }}>P-TAKİP</h2>
        <div style={{ marginTop: '20px' }}>
          <p onClick={() => navigate('/profil')} style={{ ...styles.menuItem, ...(location.pathname === '/profil' ? styles.activeMenuItem : {}) }}>👤 Profilim</p>
          <p onClick={() => navigate('/izin-talep')} style={{ ...styles.menuItem, ...(location.pathname === '/izin-talep' ? styles.activeMenuItem : {}) }}>📝 İzin Talebi Oluştur</p>
          <p onClick={() => navigate('/izinlerim')} style={{ ...styles.menuItem, ...(location.pathname === '/izinlerim' ? styles.activeMenuItem : {}) }}>📅 İzinlerim</p>
          <p onClick={() => { localStorage.clear(); navigate('/login'); }} style={{ ...styles.menuItem, color: '#ff4d4d', borderTop: '1px solid #233554', marginTop: '20px' }}>🚪 Çıkış Yap</p>
        </div>
      </div>

      {/* İÇERİK */}
      <div style={styles.content}>
        <h2 style={styles.title}>İzin Taleplerim</h2>
        {loading ? (
          <div style={{ color: '#64ffda' }}>Yükleniyor...</div>
        ) : (
          <div style={styles.list}>
            {izinler.length === 0 ? (
              <p style={{ color: '#8892b0' }}>Henüz bir izin talebiniz bulunmuyor.</p>
            ) : (
              izinler.map((item) => (
                <div key={item.ID} style={styles.card}>
                  <p style={styles.tarih}>
                    {item.BaslangicTarihi.split('T')[0]} - {item.BitisTarihi.split('T')[0]}
                  </p>
                  <p style={styles.aciklama}>{item.Aciklama}</p>
                  <div style={{
                    ...styles.badge,
                    backgroundColor: item.Durum === 'Beklemede' ? '#ff9800' :
                      item.Durum === 'Onaylandı' ? '#4caf50' : '#f44336'
                  }}>
                    <span style={styles.badgeText}>{item.Durum}</span>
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
  container: { display: 'flex', minHeight: '100vh', backgroundColor: '#0a192f', color: '#ccd6f6' },
  sidebar: { width: '260px', backgroundColor: '#112240', padding: '30px 20px', borderRight: '1px solid #233554', position: 'sticky', top: 0, height: '100vh' },
  menuItem: { padding: '14px 16px', cursor: 'pointer', borderRadius: '8px', marginBottom: '8px', color: '#8892b0', transition: '0.3s', fontWeight: '500' },
  activeMenuItem: { color: '#64ffda', backgroundColor: 'rgba(100, 255, 218, 0.1)' },
  content: { flex: 1, padding: '40px', overflowY: 'auto' },
  title: { color: '#64ffda', fontSize: '22px', fontWeight: 'bold', marginBottom: '20px' },
  card: { backgroundColor: '#112240', padding: '15px', borderRadius: '10px', marginBottom: '10px', border: '1px solid #233554' },
  tarih: { color: '#ccd6f6', fontWeight: 'bold', margin: '0 0 5px 0' },
  aciklama: { color: '#8892b0', margin: '5px 0', fontSize: '14px' },
  badge: { display: 'inline-block', padding: '4px 8px', borderRadius: '4px', marginTop: '10px' },
  badgeText: { color: 'white', fontSize: '12px', fontWeight: 'bold' }
};

export default PersonelIzinlerim;