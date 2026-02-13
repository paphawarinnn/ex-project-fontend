// src/components/ProductCard.js

import "./ProductCard.css";

function ProductCard({ product }) {
  return (
    <div className="product-card">
      <h2 className="product-name">{product.name}</h2>
      <p className="product-price">{product.price}</p>
      <a
        href={product.url}
        target="_blank"
        rel="noopener noreferrer"
        className="product-link"
      >
        ดูสินค้า
      </a>
    </div>
  );
}

export default ProductCard;
