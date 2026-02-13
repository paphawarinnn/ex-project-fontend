import React, { useState, useEffect, useCallback, useContext } from "react";
import { useNavigate } from 'react-router-dom';
import "../components/ProductCard.css";
import "./ProductBrowser.css";
import { Heart, Bell, ExternalLink, TrendingDown, ShoppingCart } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

function ProductBrowser() {
  const { isLoggedIn, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [allProducts, setAllProducts] = useState([]);
  const [groupedProducts, setGroupedProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [sortBy, setSortBy] = useState("name");
  const [filterBy, setFilterBy] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [alertedIds, setAlertedIds] = useState([]);

 const extractProductCore = (name) => {
  if (!name || typeof name !== 'string') return { core: '', type: 'other', series: '', capacity: '' };

  let normalized = name.toLowerCase();
  normalized = normalized.replace(/\([^)]*\)/g, ' ');

  const colors = [
    'black', 'lavender', 'mist blue', 'sage', 'white', 'gray', 'dark blue',
    'cosmic orange', 'sky blue', 'light gold', 'cloud white', 'space black',
    'midnight', 'starlight', 'blue', 'red', 'green', 'purple', 'pink',
    'silver', 'gold', 'space gray', 'rose gold', 'product red', 'coral',
    'yellow', 'graphite', 'sierra blue', 'alpine green', 'deep purple',
    'pacific blue', 'deep blue', 'space grey', 'storm blue', 'midnight green',
    'champagne', 'jet black', 'matte black', 'natural titanium', 'titanium',
    'natural', 'moonlight', 'sunlight'
  ];

  colors.forEach(color => {
    const regex = new RegExp(`\\s*-?\\s*${color}\\s*`, 'gi');
    normalized = normalized.replace(regex, ' ');
  });

  // ลบคำที่ไม่จำเป็น
  normalized = normalized.replace(/\b(apple|new|official|genuine|authentic|original|edition|gen|generation)\b/gi, ' ');

  normalized = normalized.replace(/(\d+)\s*(gb|tb|mb|ssd|w)/gi, '$1$2');

  normalized = normalized.replace(/\b(pro max|promax|pro|plus|max|mini|ultra|air|watch|series)\b/gi, match => match.toLowerCase());

  normalized = normalized.replace(/[-_.;,:!@#$%^&*()+=[\]{}|\\<>?/~`'"]/g, ' ');

  normalized = normalized.replace(/\s+/g, ' ').trim();

  const lower = normalized;
  let type = 'other';

  if (lower.includes('iphone')) type = 'iphone';
  else if (lower.includes('ipad')) type = 'ipad';
  else if (lower.includes('macbook')) type = 'macbook';
  else if (lower.includes('watch') || lower.includes('series')) type = 'watch';
  else if (lower.includes('airpods')) type = 'airpods';
  else if (lower.includes('case')) type = 'case';
  else if (lower.includes('charger') || lower.includes('cable') || lower.includes('สายชาร์จ')) type = 'charger';
  else if (lower.includes('keyboard') || lower.includes('adapter') || lower.includes('cover')) type = 'accessory';

  let series = '';

  // iPhone / iPad / Apple Watch series - จับครั้งเดียว ครอบคลุมรุ่นย่อย iPhone 17 Pro Max, Pro, Ultra ฯลฯ
  const mobileMatch = lower.match(/(iphone|ipad|watch)\s*(\d+)?\s*(th|rd|nd|st)?\s*(pro max|promax|pro|plus|max|mini|ultra|air)?/i);
  if (mobileMatch) {
    const base = mobileMatch[1];                // iphone, ipad, watch
    const version = mobileMatch[2] || '';      // 17, 6, etc.
    const suffixNum = mobileMatch[3] || '';    // th, rd, etc.
    const modelSuffix = mobileMatch[4] || '';  // pro max, pro, mini, etc.

    series = `${base} ${version}${suffixNum}${modelSuffix ? ' ' + modelSuffix : ''}`.trim();
  }

  // MacBook series
  if (!series && lower.includes('macbook')) {
    const macMatch = lower.match(/macbook\s*(air|pro)?\s*(m\d+)?\s*(\d+(-inch)?)?\s*(202\d)?/i);
    if (macMatch) {
      const model = macMatch[1] || '';
      const chip = macMatch[2] || '';
      const size = macMatch[3] || '';
      const year = macMatch[5] || '';
      series = `macbook${model ? ' ' + model : ''}${chip ? ' ' + chip : ''}${size ? ' ' + size : ''}${year ? ' ' + year : ''}`.trim();
    }
  }

  // ความจุ
  let capacity = '';
  const capMatch = lower.match(/(\d+)(gb|tb|mb|ssd|w)/i);
  if (capMatch) {
    capacity = capMatch[0].toLowerCase();
  }

  return {
    core: normalized,
    type,
    series: series.trim(),
    capacity
  };
};

  const detectCategory = (name) => {
  const lowerName = name.toLowerCase();

  // ตรวจคำว่าเคสก่อน เพื่อไม่ให้ไปจับว่าเป็น iPad หรืออื่น
  if (lowerName.includes('เคส') || lowerName.includes('case')) return 'case';

  // ตรวจประเภทอื่นๆ ตามลำดับความสำคัญ
  if (lowerName.includes('iphone')) return 'iphone';
  if (lowerName.includes('ipad')) return 'ipad';
  if (lowerName.includes('macbook')) return 'macbook';
  if (lowerName.includes('airpods')) return 'airpods';
  if (lowerName.includes('charger') || lowerName.includes('สายชาร์จ')) return 'charger';
  // เพิ่มเติมได้ตามต้องการ

  // ถ้าไม่เจอประเภทข้างต้น ให้ใช้ category จากรายการเดิมหรือ 'other'
  const priorityTypes = ['phone', 'mobile', 'cable', 'film', 'stand', 'earphone', 'speaker',
    'โทรศัพท์', 'มือถือ', 'ฟิล์ม', 'แท่นวาง', 'หูฟัง', 'ลำโพง'];

  for (const category of priorityTypes) {
    if (lowerName.includes(category)) return category;
  }

  return 'other';
};

  const cleanText = text => text.replace(/[^\w\s]/g, '').toLowerCase();

  const isSameProductModel = (name1, name2) => {
  const category1 = detectCategory(name1);
  const category2 = detectCategory(name2);
  if (category1 !== category2) return false;

  const core1 = extractProductCore(name1);
  const core2 = extractProductCore(name2);
  if (!core1 || !core2) return false;

  // ถ้า series หรือรุ่นย่อยตรงกัน AND capacity ตรงกัน ให้ถือว่าเป็นรุ่นเดียวกัน
  if (
    core1.series && core2.series &&
    core1.series.toLowerCase() === core2.series.toLowerCase() &&
    core1.capacity.toLowerCase() === core2.capacity.toLowerCase()
  ) {
    return true;
  }

  // fallback: เปรียบเทียบ core ตามเดิม (คำสำคัญ)
  const words1 = cleanText(core1.core).split(/\s+/).filter(w => w.length > 1);
  const words2 = cleanText(core2.core).split(/\s+/).filter(w => w.length > 1);

  if (words1.length === 0 || words2.length === 0) return false;

  const coreWords1 = words1.slice(0, 4);
  const coreWords2 = words2.slice(0, 4);

  const matchingWords = coreWords1.filter(w => coreWords2.includes(w));
  const minWords = Math.min(coreWords1.length, coreWords2.length);

  return matchingWords.length >= Math.ceil(minWords * 0.8);
};


  // ฟังก์ชันจัดกลุ่มสินค้าที่ปรับปรุงใหม่
  const groupProductsByExactMatch = (products) => {
    const grouped = new Map();
    const processed = new Set();

    products.forEach((product) => {
      if (processed.has(product.id)) return;

      // หาสินค้าที่เป็นรุ่นเดียวกัน
      const sameModelProducts = products.filter((p) => {
        if (processed.has(p.id)) return false;
        return isSameProductModel(product.name, p.name);
      });

      // เพิ่ม ID ของสินค้าที่ match ใน processed set
      sameModelProducts.forEach(p => processed.add(p.id));

      if (sameModelProducts.length > 1) {
        // มีสินค้ารุ่นเดียวกันหลายตัว - จัดกลุ่มเปรียบเทียบ
        const sortedByPrice = sameModelProducts.sort((a, b) => a.price - b.price);

        // สร้างชื่อกลุ่มจากชื่อที่สั้นที่สุดและชัดเจนที่สุด
        const groupName = generateGroupName(sameModelProducts.map(p => p.name));
        const groupKey = `group_${extractProductCore(product.name)}_${Date.now()}`;

        grouped.set(groupKey, {
          id: groupKey,
          type: 'comparison',
          productName: groupName,
          variants: sortedByPrice,
          lowestPrice: sortedByPrice[0].price,
          highestPrice: sortedByPrice[sortedByPrice.length - 1].price,
          platformCount: [...new Set(sortedByPrice.map(p => p.platform))].length,
          savings: sortedByPrice[sortedByPrice.length - 1].price - sortedByPrice[0].price,
          bestDeal: sortedByPrice[0],
          image: sortedByPrice[0].image || sortedByPrice.find(p => p.image)?.image
        });
      } else {
        // สินค้าเดี่ยว
        grouped.set(product.id, {
          id: product.id,
          type: 'single',
          productName: product.name,
          variants: [product],
          lowestPrice: product.price,
          highestPrice: product.price,
          platformCount: 1,
          savings: 0,
          bestDeal: product,
          image: product.image
        });
      }
    });

    return Array.from(grouped.values());
  };

  // ฟังก์ชันสร้างชื่อกลุ่มที่ดี
  const generateGroupName = (names) => {
    if (!names || names.length === 0) return 'สินค้า';

    // หาคำที่ปรากฏในทุกชื่อ
    const commonWords = [];
    const firstNameWords = extractProductCore(names[0]).core.split(/\s+/);


    firstNameWords.forEach(word => {
      if (word.length > 1) {
        const appearsInAll = names.every(name =>
          extractProductCore(name).core.toLowerCase().includes(word.toLowerCase())
        );

        if (appearsInAll) {
          commonWords.push(word);
        }
      }
    });

    if (commonWords.length > 0) {
      return commonWords.slice(0, 4).join(' ').trim();
    }

    // fallback: ใช้ชื่อแรกที่ตัดแต่งแล้ว
    return extractProductCore(names[0]) || names[0];
  };


  // โหลดสินค้า
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const [adviceRes, bananaRes] = await Promise.all([
          axios.get("http://localhost:5000/api/products/advice"),
          axios.get("http://localhost:5000/api/banana?q=")
        ]);

        const combined = [...adviceRes.data, ...bananaRes.data];
        setAllProducts(combined);

        const grouped = groupProductsByExactMatch(combined);
        setGroupedProducts(grouped);
        setFilteredProducts(grouped);

        console.log('Grouped products:', grouped);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("ไม่สามารถโหลดสินค้าได้");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // โหลด favorites และ alerts ของ user
  useEffect(() => {
    if (!isLoggedIn || !user?.token) return;

    const fetchUserData = async () => {
      try {
        const [favRes, alertRes] = await Promise.all([
          axios.get("/api/favorites", { headers: { Authorization: `Bearer ${user.token}` } }),
          axios.get("/api/alerts", { headers: { Authorization: `Bearer ${user.token}` } }),
        ]);

        const favoriteProductIds = favRes.data.map(f => f.productId || f.product_id);
        const alertProductIds = alertRes.data.map(a => a.productId || a.product_id);

        setFavoriteIds(favoriteProductIds);
        setAlertedIds(alertProductIds);
      } catch (err) {
        console.error("โหลด favorites/alerts ผิดพลาด:", err);
      }
    };
    fetchUserData();
  }, [isLoggedIn, user]);

  // ปรับปรุงการกรองตามแพลตฟอร์ม
  const handleFilter = useCallback(
    (platform) => {
      setFilterBy(platform);
      let filtered;

      if (platform === "all") {
        filtered = groupedProducts;
      } else {
        // กรองเฉพาะสินค้าที่มีในแพลตฟอร์มที่เลือก
        filtered = groupedProducts
          .map(group => {
            const platformVariants = group.variants.filter(p => p.platform === platform);

            if (platformVariants.length === 0) {
              return null; // ไม่มีสินค้าในแพลตฟอร์มนี้
            }

            return {
              ...group,
              variants: platformVariants,
              lowestPrice: Math.min(...platformVariants.map(p => p.price)),
              highestPrice: Math.max(...platformVariants.map(p => p.price)),
              platformCount: [...new Set(platformVariants.map(p => p.platform))].length,
              bestDeal: platformVariants.reduce((best, current) =>
                current.price < best.price ? current : best
              )
            };
          })
          .filter(group => group !== null); // เอาเฉพาะกลุ่มที่มีสินค้า
      }

      setFilteredProducts(filtered);
    },
    [groupedProducts]
  );

  // ปรับปรุงการค้นหา - เคารพการกรองแพลตฟอร์ม
  const handleSearch = useCallback(
    (query) => {
      setSearchQuery(query);

      if (!query.trim()) {
        handleFilter(filterBy);
        return;
      }

      let baseProducts = groupedProducts;

      // ถ้าเลือกแพลตฟอร์มเฉพาะ ให้กรองก่อน
      if (filterBy !== "all") {
        baseProducts = groupedProducts
          .map(group => {
            const platformVariants = group.variants.filter(p => p.platform === filterBy);

            if (platformVariants.length === 0) {
              return null;
            }

            return {
              ...group,
              variants: platformVariants,
              lowestPrice: Math.min(...platformVariants.map(p => p.price)),
              highestPrice: Math.max(...platformVariants.map(p => p.price)),
              platformCount: [...new Set(platformVariants.map(p => p.platform))].length,
              bestDeal: platformVariants.reduce((best, current) =>
                current.price < best.price ? current : best
              )
            };
          })
          .filter(group => group !== null);
      }

      // ค้นหาในชื่อสินค้า
      const filtered = baseProducts.filter((group) =>
        group.productName.toLowerCase().includes(query.toLowerCase())
      );

      setFilteredProducts(filtered);
    },
    [groupedProducts, filterBy, handleFilter]
  );

  const handleSort = (sortType) => {
    setSortBy(sortType);
    const sorted = [...filteredProducts].sort((a, b) => {
      switch (sortType) {
        case "price-low": return a.lowestPrice - b.lowestPrice;
        case "price-high": return b.highestPrice - a.highestPrice;
        case "name": return a.productName.localeCompare(b.productName);
        case "savings": return b.savings - a.savings;
        case "platforms": return b.platformCount - a.platformCount;
        default: return 0;
      }
    });
    setFilteredProducts(sorted);
  };

  useEffect(() => { handleSearch(searchQuery); }, [searchQuery, handleSearch]);
  useEffect(() => { handleFilter(filterBy); }, [filterBy, handleFilter]);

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
        htmlContainer: 'text-lg text-[#E4E4F4]',
        confirmButton: 'bg-[#EF233C] text-white px-10 py-5 rounded-lg hover:bg-red-600',
        closeButton: 'text-[#E4E4F4] hover:text-white'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        navigate('/login');
      }
    });
  };

  const handleFavoriteToggle = async (productId) => {
    if (!isLoggedIn) {
      showLoginAlert();
      return;
    }

    try {
      const product = allProducts.find(p => p.id === productId);
      if (!product) {
        console.error("Product not found in allProducts");
        return;
      }

      const snapshot = {
        name: product.name || "",
        price: product.price || 0,
        image: product.image || "",
        url: product.url || "",
        platform: product.platform || "Unknown"
      };

      if (favoriteIds.includes(productId)) {
        await axios.delete(`/api/favorites/${encodeURIComponent(productId)}`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setFavoriteIds(prev => prev.filter(id => id !== productId));
        Swal.fire({ title: 'ลบออกจากรายการโปรด', icon: 'success', timer: 1500, showConfirmButton: false });
      } else {
        await axios.post("/api/favorites", {
          productId: String(productId),
          productSnapshot: snapshot
        }, { headers: { Authorization: `Bearer ${user.token}` } });

        setFavoriteIds(prev => [...prev, productId]);
        Swal.fire({ title: 'เพิ่มในรายการโปรด', icon: 'success', timer: 1500, showConfirmButton: false });
      }
    } catch (err) {
      console.error("Favorite API error:", err.response?.data || err.message);
      Swal.fire({
        title: 'ผิดพลาด',
        text: err.response?.data?.message || err.message || 'ไม่สามารถอัปเดตรายการโปรดได้',
        icon: 'error'
      });
    }
  };

  const handleAlertToggle = async (productId) => {
    if (!isLoggedIn) {
      showLoginAlert();
      return;
    }

    try {
      const product = allProducts.find(p => p.id === productId);

      if (alertedIds.includes(productId)) {
        await axios.delete(`/api/alerts/${encodeURIComponent(productId)}`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setAlertedIds(prev => prev.filter(id => id !== productId));

        Swal.fire({
          title: 'ยกเลิกการแจ้งเตือน',
          text: 'การแจ้งเตือนราคาสำหรับสินค้านี้ถูกยกเลิกแล้ว',
          icon: 'info',
          timer: 1500,
          showConfirmButton: false,
          background: '#232c4cd5',
          color: '#E4E4F4'
        });
      } else {
        const { value: targetPrice } = await Swal.fire({
          title: 'ตั้งค่าการแจ้งเตือนราคา',
          html: `
            <p style="margin-bottom: 15px;">สินค้า: ${product.name}</p>
            <p style="margin-bottom: 15px;">ราคาปัจจุบัน: ฿${product.price.toLocaleString()}</p>
            <input id="target-price" class="swal2-input" placeholder="ราคาที่ต้องการ" type="number" min="1" max="${product.price}">
            <p style="margin-top: 10px; font-size: 12px; color: #8D99AE;">เราจะแจ้งเตือนเมื่อราคาลดลงถึงหรือต่ำกว่าราคาที่คุณตั้งไว้</p>
          `,
          focusConfirm: false,
          showCancelButton: true,
          confirmButtonText: 'ตั้งการแจ้งเตือน',
          cancelButtonText: 'ยกเลิก',
          background: '#232c4cd5',
          color: '#E4E4F4',
          confirmButtonColor: '#EF233C',
          preConfirm: () => {
            const price = document.getElementById('target-price').value;
            if (!price || price <= 0) {
              Swal.showValidationMessage('กรุณาระบุราคาที่ต้องการ');
              return false;
            }
            if (parseFloat(price) >= product.price) {
              Swal.showValidationMessage('ราคาที่ต้องการต้องน้อยกว่าราคาปัจจุบัน');
              return false;
            }
            return parseFloat(price);
          }
        });

        if (targetPrice) {
          await axios.post("/api/alerts", {
            productId: String(productId),
            productSnapshot: product,
            targetPrice
          }, { headers: { Authorization: `Bearer ${user.token}` } });

          setAlertedIds(prev => [...prev, productId]);

          Swal.fire({
            title: 'ตั้งการแจ้งเตือนสำเร็จ',
            text: `เราจะแจ้งเตือนเมื่อราคาลดลงเหลือ ฿${targetPrice.toLocaleString()} หรือต่ำกว่า`,
            icon: 'success',
            timer: 2000,
            showConfirmButton: false,
            background: '#232c4cd5',
            color: '#E4E4F4'
          });
        }
      }
    } catch (err) {
      console.error("Alert API error:", err);
      Swal.fire({
        title: 'ผิดพลาด',
        text: 'ไม่สามารถอัปเดตการแจ้งเตือนได้',
        icon: 'error',
        background: '#232c4cd5',
        color: '#E4E4F4'
      });
    }
  };

  return (
    <div className="search-page-container">
      <header className="search-header">
        <div className="search-bar">
          <input
            type="text"
            placeholder="ค้นหา เช่น iPhone 15 Pro Max"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
            className="search-input"
          />
          <button onClick={() => handleSearch(searchQuery)} className="search-btn">
            🔍ค้นหา
          </button>
        </div>
      </header>

      <div className="filters-container">
        <div className="sort-controls">
          <select id="sort" value={sortBy} onChange={(e) => handleSort(e.target.value)}>
            <option value="name">ชื่อสินค้า</option>
            <option value="price-low">ราคา: น้อย → มาก</option>
            <option value="price-high">ราคา: มาก → น้อย</option>
            <option value="savings">ส่วนลดสูงสุด</option>
            <option value="platforms">จำนวนร้านค้า</option>
          </select>
        </div>

        <div className="filter-controls">
          <select id="filter" value={filterBy} onChange={(e) => setFilterBy(e.target.value)}>
            <option value="all">ร้านค้าทั้งหมด</option>
            <option value="Advice">Advice</option>
            <option value="Banana">Banana</option>
          </select>
        </div>
      </div>

      {loading && <p>กำลังโหลดข้อมูลสินค้า...</p>}
      {error && <p className="error">เกิดข้อผิดพลาดในการโหลดข้อมูล: {error}</p>}

      {searchQuery && (
        <p className="search-result-info">
          ผลการค้นหาสำหรับ: "{searchQuery}"
          {filterBy !== "all" && ` ใน ${filterBy}`}
          ({filteredProducts.length} รายการ)
        </p>
      )}

      {filteredProducts.length === 0 && !loading && (
        <div className="no-results">
          <h3>😔 ไม่พบสินค้า</h3>
          {filterBy !== "all" && searchQuery ? (
            <p>ไม่พบสินค้า "{searchQuery}" ในร้าน {filterBy}</p>
          ) : searchQuery ? (
            <p>ไม่พบสินค้า "{searchQuery}" ในร้านค้าใดๆ</p>
          ) : filterBy !== "all" ? (
            <p>ไม่มีสินค้าในร้าน {filterBy}</p>
          ) : (
            <p>ลองใช้คำค้นหาอื่น หรือเปลี่ยนตัวกรอง</p>
          )}
        </div>
      )}

      <div className="product-grid">
        {filteredProducts.map((productGroup) => (
          <div key={productGroup.id} className="comparison-product-card compact">
            {/* Header Section */}
            <div className="comparison-header">
              <div className="product-image-container">
                <img
                  src={productGroup.image || "/placeholder-image.jpg"}
                  alt={productGroup.productName || "ภาพสินค้า"}
                  className="main-product-image"
                />
                {productGroup.type === 'comparison' && productGroup.savings > 0 && (
                  <div className="savings-badge">
                    <TrendingDown size={16} />
                    ประหยัด ฿{productGroup.savings.toLocaleString()}
                  </div>
                )}
              </div>

              <div className="product-title-section">
                <h2 className="product-title" title={productGroup.productName}>
                  {productGroup.productName}
                </h2>

                {productGroup.type === 'comparison' ? (
                  <div className="price-range-section">
                    <div className="price-comparison-display">
                      <span className="lowest-price">฿{productGroup.lowestPrice.toLocaleString()}</span>
                      {productGroup.lowestPrice !== productGroup.highestPrice && (
                        <>
                          <span className="price-separator">-</span>
                          <span className="highest-price">฿{productGroup.highestPrice.toLocaleString()}</span>
                        </>
                      )}
                    </div>
                    <div className="comparison-info">
                      <ShoppingCart size={14} />
                      เปรียบเทียบราคาจาก {productGroup.platformCount} ร้านค้า
                    </div>
                  </div>
                ) : (
                  <div className="single-price-section">
                    <span className="single-price">฿{productGroup.variants[0].price.toLocaleString()}</span>
                    <div className="single-store-info">
                      {productGroup.variants[0].platform}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Price Comparison Section */}
            {productGroup.type === 'comparison' && (
              <div className="price-comparison-section">
                <div className="comparison-title">💰 เปรียบเทียบราคา</div>

                <div className="variants-list">
                  {productGroup.variants.map((variant, index) => (
                    <div
                      key={variant.id}
                      className={`variant-row ${index === 0 ? 'best-price' : ''}`}
                    >
                      <div className="variant-store-info flex items-center">
                        <img
                          src={variant.image || "/placeholder-image.jpg"}
                          alt={variant.platform}
                          className="w-12 h-15 object-contain rounded mr-2"
                        />

                        {/* ข้อความอยู่ข้างรูป */}
                        <div className="store-text flex flex-col">
                          <div className="store-name">
                            {variant.platform}
                            {index === 0 && (
                              <span className="best-deal-badge ml-1">ราคาดีที่สุด</span>
                            )}
                          </div>

                          <div className="variant-price-display">
                            ฿{variant.price.toLocaleString()}
                            {index > 0 && (
                              <span className="price-difference ml-1">
                                (+฿{(variant.price - productGroup.lowestPrice).toLocaleString()})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="variant-actions">
                        <button
                          className={`action-btn favorite-btn ${favoriteIds.includes(variant.id) ? 'active' : ''}`}
                          onClick={() => handleFavoriteToggle(variant.id)}
                          title="เพิ่มรายการโปรด"
                        >
                          <Heart size={18} />
                        </button>

                        <button
                          className={`action-btn alert-btn ${alertedIds.includes(variant.id) ? 'active' : ''}`}
                          onClick={() => handleAlertToggle(variant.id)}
                          title="แจ้งเตือนราคา"
                        >
                          <Bell size={18} />
                        </button>

                        <a
                          href={variant.url}
                          target="_blank"
                          rel="noreferrer"
                          className="action-btn link-btn"
                          title="ดูสินค้า"
                        >
                          <ExternalLink size={18} />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Single Product Actions */}
            {productGroup.type === 'single' && (
              <div className="single-product-actions">
                <button
                  className={`action-btn favorite-btn ${favoriteIds.includes(productGroup.variants[0].id) ? 'active' : ''}`}
                  onClick={() => handleFavoriteToggle(productGroup.variants[0].id)}
                  title="เพิ่มรายการโปรด"
                >
                  <Heart size={20} />
                  รายการโปรด
                </button>

                <button
                  className={`action-btn alert-btn ${alertedIds.includes(productGroup.variants[0].id) ? 'active' : ''}`}
                  onClick={() => handleAlertToggle(productGroup.variants[0].id)}
                  title="แจ้งเตือนราคา"
                >
                  <Bell size={20} />
                  แจ้งเตือนราคา
                </button>

                <a
                  href={productGroup.variants[0].url}
                  target="_blank"
                  rel="noreferrer"
                  className="action-btn link-btn primary"
                  title="ดูสินค้า"
                >
                  <ExternalLink size={20} />
                  ดูสินค้า
                </a>
              </div>
            )}
          </div>
        ))}
      </div>


      <style jsx>{`
        .search-page-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }

        .search-header {
          margin-bottom: 20px;
        }

        .search-bar {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .search-input {
          flex: 1;
          padding: 14px 18px;
          border: 2px solid #e1e5e9;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.2s ease;
          background: white;
        }

        .search-input:focus {
          outline: none;
          border-color: #EF233C;
          box-shadow: 0 0 0 3px rgba(239, 35, 60, 0.1);
        }

        .search-btn {
          padding: 14px 24px;
          background: linear-gradient(135deg, #EF233C, #d71b3b);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .search-btn:hover {
          background: linear-gradient(135deg, #d71b3b, #c1193b);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(239, 35, 60, 0.3);
        }

        .filters-container {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
          align-items: center;
          flex-wrap: wrap;
        }

        .sort-controls, .filter-controls {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .sort-controls select, .filter-controls select {
          padding: 10px 16px;
          border: 2px solid #e1e5e9;
          border-radius: 8px;
          font-size: 0.95rem;
          background: white;
          cursor: pointer;
          transition: border-color 0.2s ease;
          min-width: 160px;
        }

        .sort-controls select:focus, .filter-controls select:focus {
          outline: none;
          border-color: #EF233C;
        }

        .product-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
          gap: 24px;
          margin-top: 20px;
        }

        .comparison-product-card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          overflow: hidden;
          transition: all 0.3s ease;
          border: 1px solid #f0f0f0;
          height: fit-content;
        }

        .comparison-product-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
        }

        .comparison-header {
          padding: 20px;
          display: flex;
          gap: 20px;
          align-items: flex-start;
        }

        .product-image-container {
          position: relative;
          flex-shrink: 0;
        }

        .main-product-image {
          width: 120px;
          height: 120px;
          object-fit: cover;
          border-radius: 12px;
          border: 1px solid #f0f0f0;
        }

        .savings-badge {
          position: absolute;
          top: -8px;
          right: -8px;
          background: linear-gradient(135deg, #28a745, #20c997);
          color: white;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 4px;
          box-shadow: 0 4px 12px rgba(40, 167, 69, 0.3);
          white-space: nowrap;
        }

        .product-title-section {
          flex: 1;
          min-width: 0;
        }

        .product-title {
          font-size: 1.3rem;
          font-weight: 600;
          color: #333;
          margin: 0 0 12px 0;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .price-range-section {
          margin-top: 8px;
        }

        .price-comparison-display {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          flex-wrap: wrap;
        }

        .lowest-price {
          font-size: 1.6rem;
          font-weight: 700;
          color: #28a745;
        }

        .price-separator {
          font-size: 1.2rem;
          color: #666;
          font-weight: 500;
        }

        .highest-price {
          font-size: 1.2rem;
          color: #666;
          text-decoration: line-through;
        }

        .comparison-info {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #666;
          font-size: 0.9rem;
        }

        .single-price-section {
          margin-top: 8px;
        }

        .single-price {
          font-size: 1.6rem;
          font-weight: 700;
          color: #EF233C;
        }

        .single-store-info {
          margin-top: 6px;
          color: #666;
          font-size: 0.9rem;
        }

        .price-comparison-section {
          background: #f8f9fa;
          border-top: 1px solid #e9ecef;
          padding: 20px;
        }

        .comparison-title {
          font-size: 1.1rem;
          font-weight: 600;
          color: #495057;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .variants-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .variant-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          background: white;
          border-radius: 12px;
          border: 1px solid #e9ecef;
          transition: all 0.2s ease;
        }

        .variant-row:hover {
          border-color: #EF233C;
          box-shadow: 0 2px 8px rgba(239, 35, 60, 0.1);
        }

        .variant-row.best-price {
          border-color: #28a745;
          background: linear-gradient(135deg, #f8fff8, #f0fff4);
        }

        .variant-store-info {
          flex: 1;
          min-width: 0;
        }

        .store-name {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          color: #495057;
          margin-bottom: 4px;
          flex-wrap: wrap;
        }

        .best-deal-badge {
          background: #28a745;
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.7rem;
          font-weight: 600;
          white-space: nowrap;
        }

        .variant-price-display {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 1.2rem;
          font-weight: 700;
          color: #EF233C;
          flex-wrap: wrap;
        }

        .price-difference {
          font-size: 0.9rem;
          color: #dc3545;
          font-weight: 500;
        }

        .variant-actions {
          display: flex;
          gap: 8px;
          align-items: center;
          flex-shrink: 0;
        }

        .action-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 500;
          min-width: 40px;
          height: 40px;
        }

        .favorite-btn {
          background: #fff;
          color: #EF233C;
          border: 1px solid #EF233C;
        }

        .favorite-btn:hover, .favorite-btn.active {
          background: #EF233C;
          color: white;
        }

        .alert-btn {
          background: #fff;
          color: #ffc107;
          border: 1px solid #ffc107;
        }

        .alert-btn:hover, .alert-btn.active {
          background: #ffc107;
          color: #333;
        }

        .link-btn {
          background: #fff;
          color: #007bff;
          border: 1px solid #007bff;
        }

        .link-btn:hover {
          background: #007bff;
          color: white;
        }

        .single-product-actions {
          padding: 20px;
          border-top: 1px solid #e9ecef;
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .single-product-actions .action-btn {
          padding: 12px 20px;
          gap: 8px;
          flex: 1;
          min-width: 140px;
          max-width: 180px;
          height: auto;
        }

        .single-product-actions .link-btn.primary {
          background: #EF233C;
          color: white;
          border-color: #EF233C;
        }

        .single-product-actions .link-btn.primary:hover {
          background: #d71b3b;
        }

        .search-result-info {
          background: linear-gradient(135deg, #e3f2fd, #f3e5f5);
          color: #1565c0;
          padding: 16px 24px;
          border-radius: 12px;
          margin: 16px 0;
          font-weight: 500;
          border-left: 4px solid #2196f3;
          box-shadow: 0 2px 8px rgba(33, 150, 243, 0.1);
        }

        .no-results {
          text-align: center;
          padding: 60px 20px;
          color: #666;
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
          margin: 20px 0;
        }

        .no-results h3 {
          font-size: 1.5rem;
          margin-bottom: 12px;
          color: #999;
        }

        .no-results p {
          font-size: 1.1rem;
          margin: 0;
          line-height: 1.6;
        }

        .error {
          color: #dc3545;
          background: #f8d7da;
          padding: 12px 16px;
          border-radius: 8px;
          border: 1px solid #f5c6cb;
          margin: 16px 0;
        }

        @media (max-width: 768px) {
          .search-page-container {
            padding: 16px;
          }

          .product-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .comparison-header {
            flex-direction: column;
            gap: 16px;
            text-align: center;
          }

          .main-product-image {
            width: 100px;
            height: 100px;
          }

          .product-title {
            font-size: 1.2rem;
          }

          .lowest-price {
            font-size: 1.4rem;
          }

          .variant-row {
            flex-direction: column;
            gap: 12px;
            align-items: flex-start;
          }

          .variant-actions {
            align-self: center;
            width: 100%;
            justify-content: center;
          }

          .single-product-actions {
            flex-direction: column;
          }

          .single-product-actions .action-btn {
            min-width: auto;
            max-width: none;
          }

          .price-comparison-display {
            justify-content: center;
          }

          .search-bar {
            flex-direction: column;
            gap: 8px;
          }

          .search-btn {
            width: 100%;
          }

          .filters-container {
            flex-direction: column;
            gap: 12px;
          }

          .sort-controls, .filter-controls {
            width: 100%;
          }

          .sort-controls select, .filter-controls select {
            width: 100%;
            min-width: auto;
          }
        }

        @media (max-width: 480px) {
          .comparison-product-card {
            border-radius: 12px;
          }

          .comparison-header {
            padding: 16px;
          }

          .price-comparison-section {
            padding: 16px;
          }

          .single-product-actions {
            padding: 16px;
          }

          .variant-row {
            padding: 12px;
          }

          .savings-badge {
            font-size: 0.7rem;
            padding: 4px 8px;
            top: -6px;
            right: -6px;
          }
        }
      `}</style>
    </div>
  );
}

export default ProductBrowser;