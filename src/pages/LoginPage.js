import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

function LoginPage() {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false); // Şifre görünürlük durumu
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', {
        KullaniciAdi: user,
        Sifre: pass
      });

      if (res.data) {
        localStorage.setItem('userRole', res.data.Rol);
        localStorage.setItem('userId', res.data.ID);

        if (res.data.Rol === 'Admin') {
          navigate('/dashboard');
        } else {
          navigate('/profil');
        }
      }
    } catch (err) {
      console.error("Giriş Hatası:", err);
      alert("Kullanıcı adı veya şifre hatalı!");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Personel Takip Sistemi</h2>
        <form onSubmit={handleLogin}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Kullanıcı Adı:</label>
            <input
              type="text"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              style={styles.input}
              placeholder="Kullanıcı adınızı girin"
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Şifre:</label>
            <div style={styles.passwordWrapper}>
              <input
                type={showPass ? "text" : "password"} // Duruma göre type değişiyor
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                style={styles.inputWithToggle}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={styles.toggleButton}
              >
                {showPass ? "👁️‍🗨️" : "👁️"}
              </button>
            </div>
          </div>

          <button type="submit" style={styles.button}>Giriş Yap</button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#0a192f', fontFamily: '"Segoe UI", sans-serif' },
  card: { padding: '40px', backgroundColor: '#112240', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', width: '350px', textAlign: 'center', color: '#e6f1ff' },
  title: { marginBottom: '30px', color: '#64ffda', fontSize: '24px', fontWeight: '600' },
  inputGroup: { marginBottom: '20px', textAlign: 'left' },
  label: { display: 'block', marginBottom: '8px', fontSize: '14px', color: '#8892b0' },

  // Şifre inputu ve butonunu yan yana tutan kapsayıcı
  passwordWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },

  input: { width: '100%', padding: '12px', marginTop: '5px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #233554', backgroundColor: '#0a192f', color: 'white', outline: 'none' },

  inputWithToggle: {
    width: '100%',
    padding: '12px',
    paddingRight: '45px', // Butonun üzerine binmemesi için sağdan boşluk
    boxSizing: 'border-box',
    borderRadius: '4px',
    border: '1px solid #233554',
    backgroundColor: '#0a192f',
    color: 'white',
    outline: 'none'
  },

  toggleButton: {
    position: 'absolute',
    right: '10px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '18px',
    color: '#64ffda',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0',
    outline: 'none'
  },

  button: { width: '100%', padding: '12px', marginTop: '10px', backgroundColor: '#64ffda', color: '#0a192f', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', transition: '0.3s' }
};

export default LoginPage;