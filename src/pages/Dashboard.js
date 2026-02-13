// Dashboard.js
import { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Bell, Search, Trash2, ExternalLink, Plus} from 'lucide-react';
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import Swal from 'sweetalert2';

function Dashboard() {
  const navigate = useNavigate();
  const { isLoggedIn, user, logout } = useContext(AuthContext);

  const [isLoading, setIsLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [priceAlerts, setPriceAlerts] = useState([]);
 
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('favorites');

  favorites.map(item => {
    const product = item.product || item.productSnapshot || item;
    return (
      <div key={product.id}>
        <h3>{product.name}</h3>
        <img src={product.image} alt={product.name} />
        <p>฿{product.price}</p>
      </div>
    );
  });

  const loadDashboardData = useCallback(async () => {
    if (!user?.token) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${user.token}` };
      const [favoritesRes, alertsRes, notificationsRes] = await Promise.all([
        axios.get('/api/favorites', { headers }).catch(() => ({ data: [] })),
        axios.get('/api/alerts', { headers }).catch(() => ({ data: [] })),
        axios.get('/api/user/search-history', { headers }).catch(() => ({ data: [] })),
        axios.get('/api/user/notifications', { headers }).catch(() => ({ data: [] }))
      ]);

      setFavorites(favoritesRes.data || []);
      setPriceAlerts(alertsRes.data || []);
      setNotifications(notificationsRes.data || []);
    } catch (err) {
      console.error(err);
      Swal.fire({
        title: 'ข้อผิดพลาด',
        text: 'ไม่สามารถโหลดข้อมูลได้',
        icon: 'error',
        background: '#232c4cd5',
        color: '#E4E4F4'
      });
    } finally {
      setIsLoading(false);
    }
  }, [user?.token]);



  useEffect(() => {
    if (!isLoggedIn) {
      setIsLoading(false);
      navigate('/login');
    } else {
      loadDashboardData();
    }
  }, [isLoggedIn, navigate, loadDashboardData]);

  const handleLogout = () => {
    setIsLoading(false); // ป้องกันค้างที่ loading
    if (typeof logout === 'function') {
      logout();
    }
    navigate('/login');
  };
 

  const togglePriceAlert = async (productId, enabled) => {
    try {
      await axios.patch(`/api/alerts/${productId}`, { active: enabled }, { headers: { Authorization: `Bearer ${user.token}` } });
      setPriceAlerts(prev => prev.map(alert => alert.productId === productId ? { ...alert, active: enabled } : alert));
      Swal.fire({
        title: enabled ? 'เปิดการแจ้งเตือน' : 'ปิดการแจ้งเตือน',
        text: `การแจ้งเตือนราคา${enabled ? 'เปิด' : 'ปิด'}แล้ว`,
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
        background: '#232c4cd5',
        color: '#E4E4F4'
      });
    } catch (err) { console.error(err); }
  };
  const removeAlert = async (productId) => {
    try {
      await axios.delete(`/api/alerts/${encodeURIComponent(productId)}`, { headers: { Authorization: `Bearer ${user.token}` } });
      setPriceAlerts(prev => prev.filter(alert => alert.productId !== productId));
      Swal.fire({ title: 'ลบสำเร็จ', text: 'ลบการแจ้งเตือนแล้ว', icon: 'success', timer: 1500, showConfirmButton: false, background: '#232c4cd5', color: '#E4E4F4' });
    } catch (err) {
      console.error(err);
      Swal.fire({ title: 'ข้อผิดพลาด', text: 'ไม่สามารถลบการแจ้งเตือนได้', icon: 'error', background: '#232c4cd5', color: '#E4E4F4' });
    }
  };
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#E4E4F4' }}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 mx-auto mb-4" style={{ borderColor: '#EF233C' }}></div>
        <p style={{ color: '#343742' }}>กำลังโหลดข้อมูล...</p>
      </div>
    </div>
  );

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ backgroundColor: '#E4E4F4' }}>
        <h1 className="text-3xl font-bold mb-6" style={{ color: '#343742' }}>
          กรุณาเข้าสู่ระบบเพื่อเข้าถึง Dashboard
        </h1>
        <button
          className="px-8 py-4 rounded-lg text-white font-bold hover:opacity-90 transition-all"
          style={{ backgroundColor: '#EF233C' }}
          onClick={() => navigate('/login')}
        >
          เข้าสู่ระบบ
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#E4E4F4' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border" style={{ borderColor: '#8D99AE' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                  style={{ backgroundColor: '#EF233C' }}>
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <h1 className="text-3xl font-bold mb-2" style={{ color: '#343742' }}>
                    👋 สวัสดี {user?.name || 'ผู้ใช้'}!
                  </h1>
                  <p style={{ color: '#8D99AE' }}>จัดการสินค้าโปรด การแจ้งเตือน และดูประวัติการใช้งาน</p>
                </div>
              </div>
              <div className="hidden md:flex items-center space-x-4">
                <div className="text-right">
                  <p className="font-semibold" style={{ color: '#343742' }}>{user?.name}</p>
                  <p className="text-sm" style={{ color: '#8D99AE' }}>{user?.email}</p>
                </div>
                <button onClick={handleLogout} className="px-4 py-2 rounded-lg text-white font-medium hover:opacity-90 transition-all" style={{ backgroundColor: '#EF233C' }}>ออกจากระบบ</button>
              </div>
            </div>
          </div>
        </header>

        {/* Notifications Banner */}
        {notifications.length > 0 && (
          <div className="mb-8">
            <div className="rounded-2xl shadow-lg p-6 text-white" style={{ backgroundColor: '#EF233C' }}>
              <div className="flex items-center mb-4">
                <Bell className="w-6 h-6 mr-2" />
                <h3 className="text-xl font-bold">การแจ้งเตือนใหม่ ({notifications.length})</h3>
              </div>
              <div className="space-y-2">
                {notifications.slice(0, 3).map((notification, index) => (
                  <div key={notification.id || index} className="bg-white bg-opacity-20 rounded-lg p-3 backdrop-blur-sm">
                    {notification.message}
                  </div>
                ))}
              </div>
              {notifications.length > 3 && (
                <button className="mt-4 text-red-100 hover:text-white underline">
                  ดูทั้งหมด
                </button>
              )}
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border hover:shadow-xl transition-shadow"
            style={{ borderColor: '#8D99AE' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium mb-1" style={{ color: '#8D99AE' }}>สินค้าโปรด</p>
                <p className="text-3xl font-bold" style={{ color: '#EF233C' }}>{favorites.length}</p>
              </div>
              <Heart className="w-8 h-8" style={{ color: '#EF233C' }} />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border hover:shadow-xl transition-shadow"
            style={{ borderColor: '#8D99AE' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium mb-1" style={{ color: '#8D99AE' }}>การแจ้งเตือน</p>
                <p className="text-3xl font-bold" style={{ color: '#EF233C' }}>{priceAlerts.length}</p>
              </div>
              <Bell className="w-8 h-8" style={{ color: '#EF233C' }} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg border overflow-hidden" style={{ borderColor: '#8D99AE' }}>
          <div className="border-b" style={{ borderColor: '#8D99AE' }}>
            <nav className="flex">
              <button className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${activeTab === 'favorites' ? 'border-b-2 text-white' : 'hover:bg-gray-50'}`}
                style={activeTab === 'favorites' ? { borderColor: '#EF233C', color: '#EF233C', backgroundColor: '#FEF2F2' } : { color: '#8D99AE' }}
                onClick={() => setActiveTab('favorites')}>
                <Heart className="w-4 h-4 inline mr-2" /> สินค้าโปรด ({favorites.length})
              </button>
              <button className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${activeTab === 'alerts' ? 'border-b-2 text-white' : 'hover:bg-gray-50'}`}
                style={activeTab === 'alerts' ? { borderColor: '#EF233C', color: '#EF233C', backgroundColor: '#FEF2F2' } : { color: '#8D99AE' }}
                onClick={() => setActiveTab('alerts')}>
                <Bell className="w-4 h-4 inline mr-2" /> การแจ้งเตือน ({priceAlerts.length})
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'favorites' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold flex items-center" style={{ color: '#343742' }}>
                    <Heart className="w-6 h-6 mr-2" style={{ color: '#EF233C' }} />
                    สินค้าที่สนใจ
                  </h2>
                  <button
                    className="text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-all shadow-lg"
                    style={{ backgroundColor: '#EF233C' }}
                    onClick={() => navigate('/products')}
                  >
                    <Search className="w-4 h-4 inline mr-2" />
                    ค้นหาสินค้า
                  </button>
                </div>

                {favorites.length === 0 ? (
                  <div className="text-center py-12">
                    <Heart className="w-16 h-16 mx-auto mb-4" style={{ color: '#8D99AE' }} />
                    <p className="mb-4" style={{ color: '#8D99AE' }}>ยังไม่มีสินค้าโปรด</p>
                    <p className="text-sm mb-6" style={{ color: '#8D99AE' }}>
                      เพิ่มสินค้าที่สนใจในหน้าค้นหาสินค้าเพื่อติดตามได้ง่าย
                    </p>
                    <button
                      className="text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-all shadow-lg"
                      style={{ backgroundColor: '#EF233C' }}
                      onClick={() => navigate('/products')}
                    >
                      ค้นหาสินค้า
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {favorites.map(item => {
                      const product = item.productSnapshot || {};
                      const productId = item.productId;
                      return (
                        <div
                          key={productId}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: '#fff',
                            borderRadius: 16,
                            boxShadow: '0 2px 8px #0001',
                            padding: 12,
                            gap: 16,
                            minHeight: 80
                          }}
                        >
                          <img
                            src={product.image || "/placeholder-image.jpg"}
                            alt={product.name || "ภาพสินค้า"}
                            style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 12, background: '#eee' }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: 16, color: '#343742', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</div>
                            <div style={{ color: '#EF233C', fontWeight: 700, fontSize: 18 }}>฿{(product.price || 0).toLocaleString()}</div>
                            <div style={{ color: '#8D99AE', fontSize: 13 }}>📱 {product.platform}</div>
                          </div>
                          <button
                            className="btn-favorite active"
                            onClick={async () => {
                              try {
                                await axios.delete(`/api/favorites/${encodeURIComponent(productId)}`, {
                                  headers: { Authorization: `Bearer ${user.token}` }
                                });

                                // อัปเดต state ทันทีหลังลบ
                                setFavorites(prev => prev.filter(item => item.productId !== productId));

                                Swal.fire({
                                  title: 'ลบสำเร็จ',
                                  text: 'ลบออกจากรายการโปรดแล้ว',
                                  icon: 'success',
                                  timer: 1500,
                                  showConfirmButton: false,
                                  background: '#232c4cd5',
                                  color: '#E4E4F4'
                                });
                              } catch (err) {
                                console.error('removeFavorite error', err);
                                Swal.fire({
                                  title: 'ข้อผิดพลาด',
                                  text: 'ไม่สามารถลบรายการโปรดได้',
                                  icon: 'error',
                                  background: '#232c4cd5',
                                  color: '#E4E4F4'
                                });
                              }
                            }}
                            aria-label="ลบรายการโปรด"
                            style={{ marginRight: 8 }}
                          >
                            <Heart className="w-5 h-5" style={{ color: '#EF233C', fill: '#EF233C' }} />
                          </button>
                          <a
                            href={product.url}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-link"
                            style={{ fontSize: 13, padding: '6px 12px', background: '#EF233C', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 500 }}
                          >
                            🔗 ดูสินค้า
                          </a>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'alerts' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold flex items-center" style={{ color: '#343742' }}>
                    <Bell className="w-6 h-6 mr-2" style={{ color: '#EF233C' }} />
                    การแจ้งเตือนราคา
                  </h2>
                  <button
                    className="text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-all shadow-lg"
                    style={{ backgroundColor: '#EF233C' }}
                    onClick={() => navigate('/products')}
                  >
                    <Plus className="w-4 h-4 inline mr-2" />
                    ตั้งค่าแจ้งเตือนใหม่
                  </button>
                </div>

                {priceAlerts.length === 0 ? (
                  <div className="text-center py-12">
                    <Bell className="w-16 h-16 mx-auto mb-4" style={{ color: '#8D99AE' }} />
                    <p className="mb-4" style={{ color: '#8D99AE' }}>ยังไม่มีการแจ้งเตือนราคา</p>
                    <p className="text-sm mb-6" style={{ color: '#8D99AE' }}>
                      ตั้งค่าการแจ้งเตือนในหน้าค้นหาสินค้าเพื่อให้เราแจ้งเตือนเมื่อราคาลดลง
                    </p>
                    <button
                      className="text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-all shadow-lg"
                      style={{ backgroundColor: '#EF233C' }}
                      onClick={() => navigate('/products')}
                    >
                      ตั้งค่าแจ้งเตือน
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {priceAlerts.map(alert => {
                      const product = alert.productSnapshot || {};
                      
                      const productId = alert.productId;
                      const isActive = alert.active;
                      return (
                        <div key={productId} className="rounded-xl p-6 border hover:shadow-lg transition-shadow"
                          style={{ backgroundColor: '#E4E4F4', borderColor: '#8D99AE' }}>
                          <div className="flex items-start justify-between">
                            {/* Product Info */}
                            <div className="flex-1 bg-white p-4 rounded-lg mr-4">
                              <div className="flex items-start justify-between mb-3">
                                <h4 className="font-bold flex-1 mr-4" style={{ color: '#343742' }}>
                                  {product.name}
                                </h4>
                                <button
                                  onClick={() => removeAlert(productId)}
                                  className="p-1 rounded-full hover:bg-red-50 transition-colors"
                                  style={{ color: '#EF233C' }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="grid grid-cols-2 gap-4 mb-3">
                                <div>
                                  <p className="text-sm" style={{ color: '#8D99AE' }}>ราคาปัจจุบัน</p>
                                  <p className="text-xl font-bold" style={{ color: '#EF233C' }}>
                                    ฿{(product.price || 0).toLocaleString()}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm" style={{ color: '#8D99AE' }}>ราคาที่ต้องการ</p>
                                  <p className="text-xl font-bold" style={{ color: '#343742' }}>
                                    ฿{(alert.targetPrice || 0).toLocaleString()}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <div className={`w-3 h-3 rounded-full mr-2`} style={{ backgroundColor: isActive ? '#10B981' : '#EF233C' }}></div>
                                  <span className="text-sm font-medium" style={{ color: isActive ? '#10B981' : '#EF233C' }}>
                                    {isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                                  </span>
                                </div>
                                <a
                                  href={product.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm px-3 py-1 rounded-lg hover:opacity-80 transition-colors flex items-center"
                                  style={{ color: '#EF233C', border: '1px solid #EF233C' }}
                                >
                                  <ExternalLink className="w-3 h-3 mr-1" />
                                  ดูสินค้า
                                </a>
                              </div>
                            </div>

                            {/* Toggle Alert */}
                            <div className="flex flex-col space-y-2">
                              <button
                                onClick={() => togglePriceAlert(productId, !isActive)}
                                className="px-4 py-2 rounded-lg font-medium transition-all text-white min-w-[80px]"
                                style={{ backgroundColor: isActive ? '#EF233C' : '#10B981' }}
                              >
                                {isActive ? 'ปิด' : 'เปิด'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;