import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="bg-[#343742] text-[#E4E4F4] shadow-md px-6 py-4 flex items-center justify-between">
      {/* โลโก้ */}
      <Link to="/" className="text-xl font-bold text-[#E4E4F4] hover:text-[#8D99AE] transition-colors">
        📊 PriceCompare
      </Link>

      {/* ลิงก์เมนู */}
      <div className="flex space-x-6 text-sm">
        <Link to="/" className="hover:text-[#8D99AE] transition-colors">หน้าแรก</Link>
        <Link to="/products" className="hover:text-[#8D99AE] transition-colors">สินค้า</Link>
        <Link to="/dashboard" className="hover:text-[#8D99AE] transition-colors">บัญชี</Link>
      </div>
    </nav>
  );
}

export default Navbar;
