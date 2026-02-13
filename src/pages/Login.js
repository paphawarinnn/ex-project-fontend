import { useState } from 'react';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import ReCAPTCHA from 'react-google-recaptcha'; // ✅ เพิ่มการนำเข้า
import { Mail, Lock, Shield, ArrowRight } from 'lucide-react';
import { Eye, EyeOff } from 'lucide-react';
import Swal from 'sweetalert2';

function Login() {
  const { setIsLoggedIn, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [captchaValue, setCaptchaValue] = useState(null); // ✅ เพิ่ม state สำหรับ CAPTCHA

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'กรุณากรอกอีเมล';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'รูปแบบอีเมลไม่ถูกต้อง';
    }
    if (!formData.password) {
      newErrors.password = 'กรุณากรอกรหัสผ่าน';
    }
    if (!captchaValue) {
      newErrors.captcha = 'กรุณายืนยันว่าไม่ใช่บอท'; // ✅ ตรวจสอบ CAPTCHA
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          captchaToken: captchaValue, // ✅ ส่งค่า CAPTCHA
        }),
      });

      const data = await response.json();

      // หลังจาก login สำเร็จ
      if (response.ok) {
        setIsLoggedIn(true);
        // รวม token เข้าไปใน user object
        const userWithToken = { ...data.user, token: data.token };
        setUser(userWithToken);
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(userWithToken));
        Swal.fire({
          icon: 'success',
          title: 'เข้าสู่ระบบสำเร็จ!',
          showConfirmButton: false,
          timer: 1500 // ข้อความหายเองหลัง 1.5 วินาที
        });
        alert("✅ เข้าสู่ระบบสำเร็จ!");
        navigate("/dashboard");
      } else {
        setErrors({ general: data.message || "เข้าสู่ระบบไม่สำเร็จ" });
      }

    } catch (error) {
      setErrors({ general: "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์" });
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#343742] flex items-center justify-center p-4 relative overflow-hidden">
      {/* วงกลม background softer */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#8D99AE] rounded-full blur-2xl opacity-30"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#EF233C] rounded-full blur-2xl opacity-30"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-[#E4E4F4] rounded-full blur-2xl opacity-20"></div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full opacity-10 animate-ping"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          ></div>
        ))}
      </div>

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-[#E4E4F4]/90 backdrop-blur-md rounded-2xl shadow-xl border border-[#8D99AE]/30 p-8 transition-all duration-500 hover:scale-105">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#8D99AE] rounded-full mb-4 shadow-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-[#343742] mb-2">ยินดีต้อนรับกลับ</h1>
            <p className="text-[#555a65]">เข้าสู่ระบบเพื่อเริ่มต้นการใช้งาน</p>
          </div>

          {errors.general && (
            <div className="mb-6 p-4 bg-[#EF233C]/20 border border-[#EF233C]/40 rounded-lg text-[#EF233C] text-sm animate-shake">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#343742]">อีเมล</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#8D99AE]" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 bg-white border ${errors.email ? 'border-[#EF233C]' : 'border-gray-300'
                    } rounded-lg text-[#343742] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#8D99AE] transition-all duration-300`}
                  placeholder="กรอกอีเมลของคุณ"
                  autoComplete="username"
                />
              </div>
              {errors.email && (
                <p className="text-[#EF233C] text-sm animate-slideIn">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#343742]">รหัสผ่าน</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#8D99AE]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-12 py-3 bg-white border ${errors.password ? 'border-[#EF233C]' : 'border-gray-300'
                    } rounded-lg text-[#343742] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#8D99AE] transition-all duration-300`}
                  placeholder="กรอกรหัสผ่าน"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#8D99AE] hover:text-[#343742] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[#EF233C] text-sm animate-slideIn">{errors.password}</p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 text-[#8D99AE] border-gray-300 rounded focus:ring-[#8D99AE]"
                />
                <span className="text-sm text-[#343742]">จดจำการเข้าสู่ระบบ</span>
              </label>
              <button
                type="button"
                onClick={() => window.open('/forgot-password', '_self')}
                className="text-sm text-[#EF233C] hover:underline"
              >
                ลืมรหัสผ่าน?
              </button>
            </div>

            {/* ✅ CAPTCHA */}
            <ReCAPTCHA
              sitekey="6LdU4pUrAAAAAFCD72KqbqVEs5g_gdvoZEstOlSQ"
              onChange={(value) => setCaptchaValue(value)}
            />
            {errors.captcha && (
              <p className="text-[#EF233C] text-sm animate-slideIn">{errors.captcha}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#8D99AE] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#6f7c93] transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  กำลังเข้าสู่ระบบ...
                </div>
              ) : (
                <>
                  เข้าสู่ระบบ
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-[#343742] text-sm">
              ยังไม่มีบัญชี?{' '}
              <button
                onClick={() => window.open('/register', '_self')}
                className="text-[#EF233C] hover:underline font-medium"
              >
                สมัครสมาชิกใหม่
              </button>
            </p>
          </div>

          {/* Social Login */}
          <div className="mt-6 pt-6 border-t border-gray-300">
            <p className="text-center text-[#555a65] text-sm mb-4">หรือเข้าสู่ระบบด้วย</p>
            <div className="flex gap-3">
              <button className="flex-1 bg-white border border-gray-300 rounded-lg py-2 px-4 text-[#343742] text-sm font-medium hover:bg-gray-100 transition">
                Google
              </button>
              <button className="flex-1 bg-white border border-gray-300 rounded-lg py-2 px-4 text-[#343742] text-sm font-medium hover:bg-gray-100 transition">
                Facebook
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Info */}
        <div className="text-center mt-8">
          <p className="text-[#555a65] text-xs">
            Protected by advanced security • Version 2.0
          </p>
        </div>
      </div>

      {/* Animation Styles */}
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }

        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </div >
  );
}

export default Login;
