import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

const IzinTalep = () => {
  const [baslangic, setBaslangic] = useState('');
  const [bitis, setBitis] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const id = localStorage.getItem('userId');
    setUserId(id);
  }, []);

  const handleTalepGonder = async (e) => {
    e.preventDefault();
    if (!baslangic || !bitis || !aciklama) {
      alert("Lütfen tüm alanları doldurun.");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/personel/izin/talep', {
        PersonelId: userId,
        BaslangicTarihi: baslangic,
        BitisTarihi: bitis,
        Aciklama: aciklama
      });

      if (response.data.success) {
        alert("Başarılı: İzin talebiniz yöneticiye iletildi.");
        navigate('/izinlerim');
      }
    } catch (err) {
      alert("Hata: Talep gönderilemedi.");
    } finally {
      setLoading(false);
    }
  };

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
        <div style={styles.header}>
          <h2 style={styles.title}>Yeni İzin Talebi</h2>
        </div>

        <form onSubmit={handleTalepGonder} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Başlangıç Tarihi</label>
            <input type="date" style={styles.input} value={baslangic} onChange={(e) => setBaslangic(e.target.value)} required />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Bitiş Tarihi</label>
            <input type="date" style={styles.input} value={bitis} onChange={(e) => setBitis(e.target.value)} required />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>İzin Nedeni / Açıklama</label>
            <textarea
              style={{ ...styles.input, height: '100px', resize: 'none' }}
              placeholder="İzin alma sebebinizi yazınız..."
              value={aciklama}
              onChange={(e) => setAciklama(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? "Gönderiliyor..." : "Talebi Gönder"}
          </button>
        </form>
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
  header: { marginBottom: '30px' },
  title: { fontSize: '22px', fontWeight: 'bold', color: '#64ffda', margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '500px' },
  field: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { color: '#64ffda', fontSize: '14px' },
  input: { backgroundColor: '#112240', color: '#ccd6f6', padding: '15px', borderRadius: '10px', border: '1px solid #233554', outline: 'none' },
  submitBtn: { backgroundColor: '#64ffda', padding: '18px', borderRadius: '10px', border: 'none', color: '#0a192f', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }
};

export default IzinTalep;