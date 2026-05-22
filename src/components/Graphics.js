import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

function Graphics() {
  const navigate = useNavigate();
  const location = useLocation();
  const [personeller, setPersoneller] = useState([]);
  const [birimler, setBirimler] = useState([]);

  const COLORS = ['#64ffda', '#48bfe3', '#f44336', '#ffeb3b', '#9c27b0', '#ffa726'];

  const userRole = localStorage.getItem('userRole');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const pRes = await api.get('/personel');
        const bRes = await api.get('/personel/birimler');
        setPersoneller(pRes.data);
        setBirimler(bRes.data);
      } catch (err) {
        console.error("Veri çekme hatası:", err);
      }
    };
    fetchData();
  }, []);

  const chartData = birimler.map(b => ({
    name: b.BirimAdi,
    kisiSayisi: personeller.filter(p => p.BirimId === b.ID).length
  })).filter(item => item.kisiSayisi > 0);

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
          <p onClick={() => navigate('/profil')} style={{ ...styles.menuItem, ...(location.pathname === '/profil' ? styles.activeMenuItem : {}) }}>👤 Profilim</p>
          <p onClick={() => { localStorage.clear(); navigate('/login'); }} style={{ ...styles.menuItem, color: '#ff4d4d', marginTop: '20px', borderTop: '1px solid #233554' }}>🚪 Çıkış Yap</p>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.welcomeBanner}>
          <h2 style={{ color: '#64ffda', margin: 0 }}>Hoş Geldiniz!</h2>
          <p style={{ color: '#8892b0', marginTop: '5px' }}>Sistemdeki güncel durum ve personel dağılımı aşağıdadır.</p>
        </div>

        <div style={styles.cardGrid}>
          <div style={styles.statCard}>
            <h4 style={{ color: '#8892b0', margin: 0 }}>Toplam Personel</h4>
            <p style={styles.statNumber}>{personeller.length}</p>
          </div>
          <div style={styles.statCard}>
            <h4 style={{ color: '#8892b0', margin: 0 }}>Aktif Birim Sayısı</h4>
            <p style={styles.statNumber}>{birimler.length}</p>
          </div>
        </div>

        <div style={styles.chartSection}>
          <div style={styles.chartBox}>
            <h4 style={{ textAlign: 'center', color: '#ccd6f6', marginBottom: '15px' }}>Birim Dağılımı</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#233554" vertical={false} />
                <XAxis dataKey="name" stroke="#8892b0" fontSize={12} />
                <YAxis stroke="#8892b0" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#112240', border: '1px solid #233554', borderRadius: '8px' }} itemStyle={{ color: '#64ffda' }} />
                <Bar dataKey="kisiSayisi" name="Kişi Sayısı" fill="#64ffda" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={styles.chartBox}>
            <h4 style={{ textAlign: 'center', color: '#ccd6f6', marginBottom: '15px' }}>Personel Yüzdesi</h4>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={chartData} dataKey="kisiSayisi" nameKey="name" cx="50%" cy="45%" outerRadius={80} innerRadius={40} paddingAngle={5}>
                  {chartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#112240', border: '1px solid #233554' }} />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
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
  welcomeBanner: { backgroundColor: '#112240', padding: '25px', borderRadius: '12px', marginBottom: '25px', borderLeft: '4px solid #64ffda' },
  cardGrid: { display: 'flex', gap: '20px', marginBottom: '30px' },
  statCard: { backgroundColor: '#112240', padding: '20px', borderRadius: '12px', flex: 1, border: '1px solid #233554', textAlign: 'center' },
  statNumber: { fontSize: '36px', color: '#64ffda', fontWeight: 'bold', margin: '5px 0' },
  chartSection: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' },
  chartBox: { backgroundColor: '#112240', padding: '20px', borderRadius: '12px', border: '1px solid #233554' }
};

export default Graphics;