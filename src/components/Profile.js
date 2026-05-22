import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';

function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const userId = localStorage.getItem('userId');
  const userRole = localStorage.getItem('userRole');

  const [yeniSifre, setYeniSifre] = useState({ mevcutSifre: '', yeniSifre: '', yeniSifreTekrar: '' });
  const [sifreDegisiyor, setSifreDegisiyor] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get(`/auth/profile/${userId}`);
        setUserData(res.data);
      } catch (err) {
        console.error("Profil bilgileri yüklenemedi:", err);
      } finally {
        setLoading(false);
      }
    };
    if (userId) fetchProfile();
  }, [userId]);

  const handleSifreGuncelle = async (e) => {
    e.preventDefault();
    if (yeniSifre.yeniSifre !== yeniSifre.yeniSifreTekrar) return alert("Yeni şifreler eşleşmiyor!");
    if (yeniSifre.yeniSifre.length < 4) return alert("Şifre en az 4 karakter olmalıdır!");

    try {
      setSifreDegisiyor(true);
      await api.put(`/auth/change-password/${userId}`, {
        oldPassword: yeniSifre.mevcutSifre,
        newPassword: yeniSifre.yeniSifre
      });
      alert("Şifreniz başarıyla güncellendi!");
      setYeniSifre({ mevcutSifre: '', yeniSifre: '', yeniSifreTekrar: '' });
    } catch (err) {
      alert(err.response?.data?.message || "Hata oluştu.");
    } finally {
      setSifreDegisiyor(false);
    }
  };

  if (loading) return <div style={{ backgroundColor: '#0a192f', color: 'white', height: '100vh', padding: '20px' }}>Yükleniyor...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <h2 style={{ color: '#64ffda', textAlign: 'center', marginBottom: '30px' }}>P-TAKİP</h2>
        <div style={{ marginTop: '20px' }}>
          {/* SADECE ADMİN MENÜSÜ */}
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

          {/* SADECE PERSONEL MENÜSÜ (İzin işlerini buraya taşıdık) */}
          {userRole === 'Personel' && (
            <>
              <p onClick={() => navigate('/izin-talep')} style={{ ...styles.menuItem, ...(location.pathname === '/izin-talep' ? styles.activeMenuItem : {}) }}>📝 İzin Talebi Oluştur</p>
              <p onClick={() => navigate('/izinlerim')} style={{ ...styles.menuItem, ...(location.pathname === '/izinlerim' ? styles.activeMenuItem : {}) }}>📅 İzinlerim</p>
            </>
          )}

          {/* HERKESİN GÖRDÜĞÜ ORTAK ALAN */}
          <p onClick={() => navigate('/profil')} style={{ ...styles.menuItem, ...(location.pathname === '/profil' ? styles.activeMenuItem : {}) }}>👤 Profilim</p>
          <p onClick={() => { localStorage.clear(); navigate('/login'); }} style={{ ...styles.menuItem, color: '#ff4d4d', borderTop: '1px solid #233554', marginTop: '20px' }}>🚪 Çıkış Yap</p>
        </div>
      </div>

      <div style={styles.content}>
        <h2 style={{ color: '#64ffda', marginBottom: '30px' }}>👤 Kişisel Bilgilerim</h2>
        {userData ? (
          <>
            <div style={styles.profileCard}>
              <div style={styles.avatarSection}>
                <div style={styles.avatarPlaceholder}>{userData.Ad?.charAt(0).toUpperCase()}</div>
                <h3 style={{ color: '#ccd6f6', marginTop: '15px' }}>{userData.Ad} {userData.Soyad}</h3>
                <span style={styles.roleBadge}>{userRole?.toUpperCase()}</span>
              </div>
              <div style={styles.infoGrid}>
                <div style={styles.infoBox}>
                  <label style={styles.label}>TC Kimlik No</label>
                  <p style={styles.value}>{userData.TcNo || 'Belirtilmemiş'}</p>
                </div>
                <div style={styles.infoBox}>
                  <label style={styles.label}>Ad Soyad</label>
                  <p style={styles.value}>{userData.Ad} {userData.Soyad}</p>
                </div>
                <div style={styles.infoBox}>
                  <label style={styles.label}>Maaş</label>
                  <p style={{ ...styles.value, color: '#64ffda' }}>{userData.Maas ? userData.Maas.toLocaleString('tr-TR') + ' ₺' : '0 ₺'}</p>
                </div>
                <div style={styles.infoBox}>
                  <label style={styles.label}>E-Posta</label>
                  <p style={styles.value}>{userData.Email || 'Belirtilmemiş'}</p>
                </div>
              </div>
            </div>

            <div style={{ ...styles.profileCard, marginTop: '30px', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ color: '#64ffda', margin: 0 }}>🔑 Şifre Değiştir</h3>
              <form onSubmit={handleSifreGuncelle} style={styles.passwordForm}>
                <div style={styles.infoBox}>
                  <label style={styles.label}>Mevcut Şifre</label>
                  <input type="password" style={styles.input} required value={yeniSifre.mevcutSifre} onChange={e => setYeniSifre({ ...yeniSifre, mevcutSifre: e.target.value })} />
                </div>
                <div style={styles.infoBox}>
                  <label style={styles.label}>Yeni Şifre</label>
                  <input type="password" style={styles.input} required value={yeniSifre.yeniSifre} onChange={e => setYeniSifre({ ...yeniSifre, yeniSifre: e.target.value })} />
                </div>
                <div style={styles.infoBox}>
                  <label style={styles.label}>Yeni Şifre (Tekrar)</label>
                  <input type="password" style={styles.input} required value={yeniSifre.yeniSifreTekrar} onChange={e => setYeniSifre({ ...yeniSifre, yeniSifreTekrar: e.target.value })} />
                </div>
                <button type="submit" disabled={sifreDegisiyor} style={{ ...styles.updateBtn, opacity: sifreDegisiyor ? 0.5 : 1 }}>
                  {sifreDegisiyor ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
                </button>
              </form>
            </div>
          </>
        ) : <p style={{ color: '#8892b0' }}>Veri bulunamadı.</p>}
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', height: '100vh', backgroundColor: '#0a192f', color: '#e6f1ff', fontFamily: 'sans-serif' },
  sidebar: { width: '260px', backgroundColor: '#112240', padding: '30px 20px', borderRight: '1px solid #233554' },
  menuItem: { padding: '14px 16px', cursor: 'pointer', borderRadius: '8px', marginBottom: '8px', color: '#8892b0', transition: '0.3s', fontWeight: '500' },
  activeMenuItem: { color: '#64ffda', backgroundColor: 'rgba(100, 255, 218, 0.1)' },
  content: { flex: 1, padding: '40px', overflowY: 'auto' },
  profileCard: { backgroundColor: '#112240', borderRadius: '12px', padding: '40px', border: '1px solid #233554', display: 'flex', gap: '50px' },
  avatarSection: { flex: '0 0 150px', textAlign: 'center' },
  avatarPlaceholder: { width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#64ffda', color: '#0a192f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 'bold', margin: '0 auto' },
  roleBadge: { backgroundColor: 'rgba(100, 255, 218, 0.1)', color: '#64ffda', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', marginTop: '10px', display: 'inline-block' },
  infoGrid: { flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' },
  infoBox: { borderBottom: '1px solid #233554', paddingBottom: '10px' },
  label: { display: 'block', color: '#8892b0', fontSize: '13px', marginBottom: '5px' },
  value: { fontSize: '16px', color: '#ccd6f6', margin: 0 },
  passwordForm: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', alignItems: 'end' },
  input: { width: '100%', padding: '10px', backgroundColor: '#0a192f', border: '1px solid #233554', color: '#ccd6f6', borderRadius: '4px', outline: 'none' },
  updateBtn: { backgroundColor: '#64ffda', color: '#0a192f', border: 'none', padding: '12px 20px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }
};

export default Profile;