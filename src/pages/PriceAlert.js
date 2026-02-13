import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function PriceAlert() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [alertType, setAlertType] = useState('below'); // below, above, exact
  const [notificationMethod, setNotificationMethod] = useState(['email']);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [existingAlerts, setExistingAlerts] = useState([]);

  const location = useLocation();

  useEffect(() => {
    loadProducts();
    loadExistingAlerts();

    const urlParams = new URLSearchParams(location.search);
    const productId = urlParams.get('product');
    if (productId) {
      setSelectedProduct(productId);
    }
  }, [location]);

  const loadProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const loadExistingAlerts = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch('/api/user/price-alerts', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setExistingAlerts(data);
    } catch (error) {
      console.error('Error loading existing alerts:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProduct || !targetPrice) {
      setMessage('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch('/api/user/price-alerts', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: selectedProduct,
          target_price: parseFloat(targetPrice),
          alert_type: alertType,
          notification_methods: notificationMethod,
        }),
      });

      if (response.ok) {
        setMessage('✅ ตั้งค่าแจ้งเตือนสำเร็จ!');
        loadExistingAlerts();
        setSelectedProduct('');
        setTargetPrice('');
        setAlertType('below');
        setNotificationMethod(['email']);
      } else {
        const error = await response.json();
        setMessage(`❌ เกิดข้อผิดพลาด: ${error.message}`);
      }
    } catch (error) {
      setMessage('❌ เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAlert = async (id) => {
    const userConfirmed = window.confirm('คุณแน่ใจหรือไม่ที่จะลบการแจ้งเตือนนี้?');
    if (!userConfirmed) return;

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`/api/user/price-alerts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setMessage('✅ ลบการแจ้งเตือนสำเร็จ');
        loadExistingAlerts();
      } else {
        setMessage('❌ ลบการแจ้งเตือนไม่สำเร็จ');
      }
    } catch (error) {
      setMessage('❌ เกิดข้อผิดพลาดในการลบ');
    }
  };

  const toggleAlert = async (alertId, enabled) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      await fetch(`/api/user/price-alerts/${alertId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ enabled }),
      });

      loadExistingAlerts();
    } catch (error) {
      console.error('Error toggling alert:', error);
    }
  };

  const handleNotificationMethodChange = (method) => {
    setNotificationMethod((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
  };

  

  return (
    <div className="max-w-xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">ตั้งค่าการแจ้งเตือนราคา</h2>

      {message && (
        <div
          className={`mb-4 p-3 rounded ${
            message.startsWith('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 border p-4 rounded shadow">
        <div>
          <label className="block mb-1 font-medium">สินค้า</label>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="w-full p-2 border rounded"
            required
          >
            <option value="">-- เลือกสินค้า --</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-1 font-medium">ราคาเป้าหมาย (บาท)</label>
          <input
            type="number"
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            className="w-full p-2 border rounded"
            min="0"
            step="0.01"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">ประเภทการแจ้งเตือน</label>
          <select
            value={alertType}
            onChange={(e) => setAlertType(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="below">ราคาต่ำกว่าหรือเท่ากับ</option>
            <option value="above">ราคาสูงกว่าหรือเท่ากับ</option>
            <option value="exact">ราคาเท่ากับ</option>
          </select>
        </div>

        <div>
          <label className="block mb-1 font-medium">วิธีการแจ้งเตือน</label>
          <label className="inline-flex items-center mr-4">
            <input
              type="checkbox"
              checked={notificationMethod.includes('email')}
              onChange={() => handleNotificationMethodChange('email')}
              className="mr-2"
            />
            Email
          </label>
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              checked={notificationMethod.includes('sms')}
              onChange={() => handleNotificationMethodChange('sms')}
              className="mr-2"
            />
            SMS
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'กำลังบันทึก...' : 'ตั้งค่าแจ้งเตือน'}
        </button>
      </form>

      <h3 className="mt-8 mb-4 text-xl font-semibold">รายการแจ้งเตือนของคุณ</h3>

      {existingAlerts.length === 0 ? (
        <p>ยังไม่มีการแจ้งเตือน</p>
      ) : (
        <ul className="space-y-2">
          {existingAlerts.map((alert) => (
            <li
              key={alert.id}
              className="flex items-center justify-between border p-3 rounded shadow-sm"
            >
              <div>
                <p className="font-semibold">
                  {alert.product_name} - {alert.target_price} บาท
                </p>
                <p className="text-sm text-gray-600">
                  ประเภท: {alert.alert_type} | วิธีแจ้งเตือน: {alert.notification_methods.join(', ')}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <label className="flex items-center space-x-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={alert.enabled}
                    onChange={(e) => toggleAlert(alert.id, e.target.checked)}
                  />
                  <span>เปิด</span>
                </label>
                <button
                  onClick={() => deleteAlert(alert.id)}
                  className="text-red-600 hover:text-red-800"
                  title="ลบการแจ้งเตือน"
                >
                  ลบ
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default PriceAlert;
