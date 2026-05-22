import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Sayfa ve Bileşen Importları
import Login from './pages/LoginPage';
import Dashboard from './components/Dashboard';
import Birimler from './components/Birimler';
import Unvanlar from './components/Unvanlar';
import Graphics from './components/Graphics';
import Profile from './components/Profile';
import UserManagement from './components/UserManagement';

// YENİ EKLENEN İZİN BİLEŞENLERİ (Bunları src/components içine oluşturmalısın)
import AdminIzinYonetimi from './components/AdminIzinYonetimi';
import IzinTalep from './components/IzinTalep';
import PersonelIzinlerim from './components/PersonelIzinlerim';

function App() {
  return (
    <Router>
      <Routes>
        {/* 1. Giriş Ekranı */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />

        {/* 2. Admin Paneli: Grafikler ve Analiz */}
        <Route path="/dashboard" element={<Graphics />} />

        {/* 3. Admin Paneli: Personel Listesi ve Yönetimi */}
        <Route path="/personeller" element={<Dashboard />} />

        {/* 4. Birim ve Unvan Yönetimi */}
        <Route path="/birimler" element={<Birimler />} />
        <Route path="/unvanlar" element={<Unvanlar />} />

        {/* 5. Kullanıcı Hesap Yönetimi */}
        <Route path="/kullanicilar" element={<UserManagement />} />

        {/* --- İZİN YÖNETİMİ ROTALARI --- */}

        {/* Admin için: Tüm bekleyen izinleri gör/onayla/ret */}
        <Route path="/admin-izinler" element={<AdminIzinYonetimi />} />

        {/* Personel için: Yeni talep oluşturma */}
        <Route path="/izin-talep" element={<IzinTalep />} />

        {/* Personel için: Kendi geçmiş izinlerini görme */}
        <Route path="/izinlerim" element={<PersonelIzinlerim />} />

        {/* --- ORTAK ROTALAR --- */}
        <Route path="/profil" element={<Profile />} />

        {/* Geçersiz link girilirse Login'e yönlendir */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;