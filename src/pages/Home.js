import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';
import { Heart, Bell } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import React, { useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";


function Home() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [popularKeywords, setPopularKeywords] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);

  const [favoriteIds, setFavoriteIds] = useState([]);
  const [alertedIds, setAlertedIds] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    setIsLoggedIn(!!token);
    loadPopularKeywords();
    loadProducts();
  }, []);

  const loadPopularKeywords = async () => {
    try {
      const response = await fetch('/api/popular-keywords');
      const data = await response.json();
      setPopularKeywords(data);
    } catch (error) {
      console.error('Error loading popular keywords:', error);
    }
  };

  const loadProducts = async () => {
    try {
      // ดึงจาก Advice + Banana พร้อมกัน
      const [adviceRes, bananaRes] = await Promise.all([
        fetch("http://localhost:5000/api/products/advice"),
        fetch("http://localhost:5000/api/banana?q=iphone") // หรือ query อื่นที่คุณต้องการ
      ]);

      const [adviceData, bananaData] = await Promise.all([
        adviceRes.json(),
        bananaRes.json()
      ]);

      // รวมสินค้าจากสองแหล่ง
      const combined = [...adviceData, ...bananaData];

      setProducts(combined);
    } catch (error) {
      console.error("โหลดสินค้าล้มเหลว:", error);
      setProducts([]);
    }
  };

  const handleSearch = (keyword = searchTerm) => {
    if (keyword.trim()) {
      if (isLoggedIn) saveSearchHistory(keyword);
      setSearchQuery(keyword);
      const results = products.filter(product =>
        product.name.toLowerCase().includes(keyword.toLowerCase())
      );
      setFilteredProducts(results);
    }
  };
  const { user } = useContext(AuthContext);

  const addFavorite = async (product) => {
    try {
      await axios.post(
        "/api/favorites",
        {
          productId: product.id,
          productSnapshot: {
            name: product.name,
            price: product.price,
            image: product.image,
            url: product.url,
            platform: product.platform,
          },
        },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      Swal.fire("เพิ่มแล้ว!", "บันทึกในรายการโปรดแล้ว", "success");
    } catch (err) {
      Swal.fire("ผิดพลาด", "ไม่สามารถเพิ่มรายการโปรดได้", "error");
    }
  };

  const addAlert = async (product) => {
    try {
      await axios.post(
        "/api/alerts",
        {
          productId: product.id,
          productSnapshot: {
            name: product.name,
            price: product.price,
            image: product.image,
            url: product.url,
            platform: product.platform,
          },
          targetPrice: product.targetPrice, // 👈 ใช้ค่าที่กรอกจาก popup
        },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      Swal.fire("ตั้งแจ้งเตือนแล้ว!", `จะแจ้งเตือนเมื่อราคาลดถึง ฿${product.targetPrice}`, "success");
    } catch (err) {
      Swal.fire("ผิดพลาด", "ไม่สามารถตั้งแจ้งเตือนได้", "error");
    }
  };


  const saveSearchHistory = async (keyword) => {
    try {
      await fetch('/api/search-history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ keyword }),
      });
    } catch (error) {
      console.error('Error saving search history:', error);
    }
  };

  const showLoginAlert = () => {
    Swal.fire({
      title: 'กรุณาเข้าสู่ระบบ',
      text: 'คุณต้องเข้าสู่ระบบก่อนเพื่อใช้งานฟีเจอร์นี้',
      icon: 'warning',
      background: '#232c4cd5',
      color: '#E4E4F4',
      confirmButtonColor: '#EF233C',
      showConfirmButton: true,
      confirmButtonText: 'เข้าสู่ระบบ',
      showCloseButton: true,
      allowOutsideClick: true,
      customClass: {
        popup: 'rounded-xl shadow-lg',
        title: 'text-4xl font-semibold text-[#E4E4F4]',
        htmlContainer: 'text-lg text-[##E4E4F4] ',
        confirmButton: 'bg-[#EF233C] text-white px-10 py-5 rounded-lg hover:bg-red-600',
        closeButton: 'text-[#E4E4F4] hover:text-white'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        navigate('/login');
      }
    });
  };

  return (
    <div className="home-container">
      <header className="hero-section">
        <h1>🛒 ระบบเปรียบเทียบราคาสินค้า</h1>
        <p>ค้นหาและเปรียบเทียบราคาสินค้าจากหลายแพลตฟอร์มในที่เดียว</p>
        <div className="search-bar">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="ค้นหาสินค้า เช่น iPhone 15"
            className="search-input"
          />
          <button onClick={() => handleSearch()} className="search-btn">🔍 ค้นหา</button>
        </div>

        {popularKeywords.length > 0 && (
          <div className="popular-keywords">
            <h4>🔥 คำค้นยอดนิยม:</h4>
            <div className="keyword-tags">
              {popularKeywords.map((keyword, index) => (
                <button key={index} onClick={() => handleSearch(keyword)} className="keyword-tag">
                  {keyword}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {searchQuery && (
        <section className="search-results">
          <p className="search-result-info">
            ผลการค้นหาสำหรับ: "{searchQuery}" ({filteredProducts.length} รายการ)
          </p>

          <div className="product-grid">
            {filteredProducts.length === 0 ? (
              <div className="no-results">
                <h3>😔 ไม่พบสินค้าที่ค้นหา</h3>
                <p>ลองใช้คำค้นหาอื่น หรือเปลี่ยนตัวกรอง</p>
              </div>
            ) : (
              filteredProducts.map((product, index) => {
                const productId = product.id || product.url || product.name + index;

                return (
                  <div key={productId} className="product-card">
                    <div className="product-image">
                      <img
                        src={product.image || "/placeholder-image.jpg"}
                        alt={product.name || "ภาพสินค้า"}
                      />
                      {product.discount && (
                        <div className="discount-badge">-{product.discount}%</div>
                      )}
                    </div>
                    <div className="product-info">
                      <h2 title={product.name}>{product.name}</h2>
                      <div className="price-info">
                        <span className="current-price">
                          ฿{product.price.toLocaleString()}
                        </span>
                        {product.originalPrice && (
                          <span className="original-price">
                            ฿{product.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <p className="platform">📱 {product.platform}</p>

                      <div className="product-buttons">
                        {/* ปุ่มเพิ่มรายการโปรด */}
                        <button
                          className="btn-favorite"
                          onClick={() => {
                            if (!isLoggedIn) {
                              showLoginAlert();
                              return;
                            }
                            addFavorite(product); // ✅ เชื่อม backend
                            setFavoriteIds((prev) =>
                              prev.includes(productId)
                                ? prev.filter((id) => id !== productId)
                                : [...prev, productId]
                            );
                          }}
                          aria-label="เพิ่มรายการโปรด"
                        >
                          <Heart
                            className="w-6 h-6"
                            style={{
                              color: favoriteIds.includes(productId) ? '#EF233C' : '#EF233C',
                              fill: favoriteIds.includes(productId) ? '#EF233C' : '#fefeff',
                            }}
                          />
                        </button>

                        {/* ปุ่มแจ้งเตือนราคา */}
                        <button
                          className="btn-alert"
                          onClick={async () => {
                            if (!isLoggedIn) {
                              showLoginAlert();
                              return;
                            }

                            // ✅ popup ให้ผู้ใช้กรอกราคาเอง
                            const { value: targetPrice } = await Swal.fire({
                              title: "ตั้งราคาแจ้งเตือน",
                              input: "number",
                              inputLabel: "กรอกราคาที่คุณต้องการให้แจ้งเตือน",
                              inputValue: product.price,
                              showCancelButton: true,
                              confirmButtonText: "บันทึก",
                              cancelButtonText: "ยกเลิก",
                            });

                            if (!targetPrice) return;

                            addAlert({ ...product, targetPrice }); // ✅ ส่งไป backend

                            setAlertedIds((prev) =>
                              prev.includes(productId)
                                ? prev.filter((id) => id !== productId)
                                : [...prev, productId]
                            );
                          }}
                          aria-label="แจ้งเตือนราคา"
                        >
                          <Bell
                            className="w-6 h-6"
                            style={{
                              color: alertedIds.includes(productId) ? '#e8cb0b' : '#e8cb0b',
                              fill: alertedIds.includes(productId) ? '#e8cb0b' : '#fefeff',
                            }}
                          />
                        </button>

                      </div>

                      {product.rating && (
                        <div className="rating">
                          ⭐ {product.rating}/5 ({product.reviewCount} รีวิว)
                        </div>
                      )}
                    </div>

                    <div className="product-actions">
                      <a
                        href={product.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-link"
                      >
                        🔗 ดูสินค้าต้นทาง
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      <section className="features">
        <div className="feature-card">
          <h3>⚡ เปรียบเทียบราคาเรียลไทม์</h3>
          <p>ดึงข้อมูลราคาล่าสุดจากหลายแพลตฟอร์ม</p>
        </div>
        <div className="feature-card">
          <h3>🔔 แจ้งเตือนราคา</h3>
          <p>ติดตามสินค้าและแจ้งเตือนเมื่อราคาลด</p>
        </div>
        <div className="feature-card">
          <h3>❤️ บันทึกสินค้าที่สนใจ</h3>
          <p>เก็บรายการสินค้าโปรดไว้ดูในภายหลัง</p>
        </div>
      </section>

      {!isLoggedIn && (
        <section className="cta-section">
          <h3>เริ่มใช้งานเลย!</h3>
          <p>สมัครสมาชิกเพื่อบันทึกสินค้าและรับแจ้งเตือนราคา</p>
          <div className="cta-buttons">
            <button className="btn btn-secondary" onClick={() => navigate("/login")}>เข้าสู่ระบบ</button>
          </div>
        </section>
      )}
    </div>
  );
}

export default Home;