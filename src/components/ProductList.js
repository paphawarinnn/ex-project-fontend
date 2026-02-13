import { useState, useEffect } from 'react';

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/products/advice');
      if (!response.ok) throw new Error('Failed to fetch products');
      
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">กำลังโหลดสินค้า...</div>;
  if (error) return <div className="error">เกิดข้อผิดพลาด: {error}</div>;

  return (
    <div className="product-list">
      <h2>🔥 สินค้าแนะนำ</h2>
      <div className="featured-products">
        {products.slice(0, 6).map(product => (
          <div key={product.id} className="featured-product-card">
            <img src={product.image} alt={product.name} />
            <h3>{product.name}</h3>
            <p className="price">฿{product.price?.toLocaleString()}</p>
            <span className="platform">{product.platform}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductList;