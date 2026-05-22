import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

function UserManagement() {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const userRole = localStorage.getItem('userRole');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      console.error("Kullanıcı listesi alınamadı:", err);
    }
  };

  // --- YENİ KULLANICI EKLEME FONKSİYONU ---
  const handleAddUser = async () => {
    const username = prompt("Yeni Kullanıcı Adı:");
    if (!username) return;

    const password = prompt("Şifre Belirleyin:");
    if (!password) return;

    const role = prompt("Rol (Admin / Personel):", "Personel");
    const personId = prompt("Bağlı Personel ID (Yoksa boş bırakın):", "");

    try {
      const newUser = {
        KullaniciAdi: username,
        Sifre: password,
        Rol: role || "Personel",
        PersonelId: personId ? parseInt(personId) : null
      };

      await api.post('/auth/register', newUser);
      alert("Yeni kullanıcı başarıyla eklendi!");
      fetchUsers();
    } catch (err) {
      console.error("Ekleme hatası:", err.response?.data || err.message);
      alert("Hata: " + (err.response?.data?.error || "Kullanıcı eklenemedi."));
    }
  };

  // --- GÜNCELLEME FONKSİYONU ---
  const handleUpdate = async (user) => {
    const newUsername = prompt("Yeni kullanıcı adını girin:", user.KullaniciAdi);
    if (newUsername === null) return;

    const newPass = prompt(`${newUsername} için şifre:`, user.Sifre);
    if (newPass === null) return;

    const newRol = prompt("Yeni Rol (Admin/Personel):", user.Rol);
    const newMaasInput = prompt("Yeni Maaş:", user.Maas || 0);

    const parsedMaas = parseFloat(newMaasInput.toString().replace(',', '.'));

    try {
      const updateData = {
        ID: user.ID,
        KullaniciAdi: newUsername,
        Sifre: newPass,
        Rol: newRol,
        Maas: isNaN(parsedMaas) ? user.Maas : parsedMaas
      };

      await api.put('/auth/update-user', updateData);
      alert("Başarıyla güncellendi!");
      await fetchUsers();
    } catch (err) {
      alert("Hata oluştu: " + (err.response?.data?.error || "İşlem tamamlanamadı."));
    }
  };

  // --- SİLME FONKSİYONU ---
  const handleDelete = async (id, name) => {
    if (window.confirm(`${name} isimli kullanıcıyı silmek istediğinize emin misiniz?`)) {
      try {
        await api.delete(`/auth/delete-user/${id}`);
        alert("Kullanıcı silindi.");
        fetchUsers(); // Listeyi yenile
      } catch (err) {
        console.error("Silme hatası:", err.response?.data || err.message);
        alert("Hata: " + (err.response?.data?.error || "Silme işlemi başarısız."));
      }
    }
  };

  return (
    <div style={styles.container}>
      {/* SIDEBAR */}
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

      {/* İÇERİK ALANI */}
      <div style={styles.content}>
        <div style={styles.headerRow}>
          <h2 style={styles.title}>🔑 Kullanıcı Hesap Yönetimi</h2>
          <button onClick={handleAddUser} style={styles.addButton}>+ Yeni Kullanıcı Ekle</button>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.th}>Kullanıcı Adı</th>
                <th style={styles.th}>Personel ID</th>
                <th style={styles.th}>Rol</th>
                <th style={styles.th}>Maaş</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.ID} style={styles.tableRow}>
                  <td style={styles.td}>{u.KullaniciAdi}</td>
                  <td style={styles.td}>{u.PersonelId || 'Sistem'}</td>
                  <td style={styles.td}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      backgroundColor: u.Rol === 'Admin' ? 'rgba(100, 255, 218, 0.1)' : 'rgba(136, 146, 176, 0.1)',
                      color: u.Rol === 'Admin' ? '#64ffda' : '#8892b0'
                    }}>
                      {u.Rol}
                    </span>
                  </td>
                  <td style={styles.td}>{u.Maas ? u.Maas.toLocaleString('tr-TR') + ' ₺' : '0 ₺'}</td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>
                    <button onClick={() => handleUpdate(u)} style={styles.editButton}>Düzenle</button>
                    <button onClick={() => handleDelete(u.ID, u.KullaniciAdi)} style={styles.deleteButton}>Sil</button>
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
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  title: { color: '#64ffda', margin: 0 },
  addButton: { backgroundColor: '#64ffda', color: '#0a192f', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' },
  tableWrapper: { backgroundColor: '#112240', borderRadius: '12px', overflow: 'hidden', border: '1px solid #233554', boxShadow: '0 10px 30px -15px rgba(2,12,27,0.7)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { backgroundColor: '#1d2d50', color: '#64ffda', textAlign: 'left' },
  tableRow: { borderBottom: '1px solid #233554', transition: '0.2s' },
  th: { padding: '18px 15px', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' },
  td: { padding: '15px', color: '#ccd6f6', fontSize: '15px' },
  editButton: { backgroundColor: 'transparent', color: '#64ffda', border: '1px solid #64ffda', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', transition: '0.3s', marginRight: '10px' },
  deleteButton: { backgroundColor: 'transparent', color: '#ff4d4d', border: '1px solid #ff4d4d', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', transition: '0.3s' }
};

export default UserManagement;