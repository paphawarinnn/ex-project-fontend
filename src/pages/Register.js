import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import { Shield, ArrowRight } from 'lucide-react';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [captchaValue, setCaptchaValue] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'กรุณากรอกชื่อ';
    else if (formData.name.trim().length < 2) newErrors.name = 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร';

    if (!formData.email) newErrors.email = 'กรุณากรอกอีเมล';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'รูปแบบอีเมลไม่ถูกต้อง';

    if (!formData.password) newErrors.password = 'กรุณากรอกรหัสผ่าน';
    else if (formData.password.length < 8) newErrors.password = 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) newErrors.password = 'รหัสผ่านต้องมีทั้งตัวพิมพ์เล็ก พิมพ์ใหญ่ และตัวเลข';

    if (!formData.confirmPassword) newErrors.confirmPassword = 'กรุณายืนยันรหัสผ่าน';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'รหัสผ่านไม่ตรงกัน';

    if (!formData.acceptTerms) newErrors.acceptTerms = 'กรุณายอมรับข้อตกลงการใช้งาน';

    if (!captchaValue) newErrors.captcha = 'กรุณายืนยัน CAPTCHA';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.toLowerCase(),
          password: formData.password,
          captchaToken: captchaValue,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ สมัครสมาชิกสำเร็จ!");
        navigate("/login");
      } else {
        setErrors({ general: data.message || "สมัครสมาชิกไม่สำเร็จ" });
      }
    } catch (error) {
      setErrors({ general: "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#343742] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#EF233C] rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#EF233C] rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-[#EF233C] rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-4000"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8 hover:shadow-[#EF233C]/25 transition-all duration-500 hover:scale-105">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-[#EF233C] to-[#8D99AE] rounded-full mb-4 shadow-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">สมัครสมาชิก</h1>
            <p className="text-gray-300">สร้างบัญชีเพื่อใช้งานฟีเจอร์เต็มรูปแบบ</p>
          </div>

          {errors.general && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-200 text-sm animate-shake">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label className="text-sm text-white">ชื่อ</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-3 mt-1 bg-white/10 border ${errors.name ? 'border-red-500' : 'border-white/20'} rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-[#EF233C] focus:outline-none`}
                placeholder="กรอกชื่อของคุณ"
              />
              {errors.name && <p className="text-red-400 text-sm animate-slideIn">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="text-sm text-white">อีเมล</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-3 mt-1 bg-white/10 border ${errors.email ? 'border-red-500' : 'border-white/20'} rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-[#EF233C] focus:outline-none`}
                placeholder="กรอกอีเมลของคุณ"
              />
              {errors.email && <p className="text-red-400 text-sm animate-slideIn">{errors.email}</p>}
            </div>

            <div>
              <label className="text-sm text-white">รหัสผ่าน</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 mt-1 pr-12 bg-white/10 border ${errors.password ? 'border-red-500' : 'border-white/20'} rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-[#EF233C] focus:outline-none`}
                  placeholder="รหัสผ่าน"
                />
                {/** ปุ่มโชว์รหัสแบบไม่มีไอคอนซ้อนแน่นอน */}
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EF233C]"
                >
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-sm animate-slideIn">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="text-sm text-white">ยืนยันรหัสผ่าน</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 mt-1 pr-12 bg-white/10 border ${errors.confirmPassword ? 'border-red-500' : 'border-white/20'} rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-[#EF233C] focus:outline-none`}
                  placeholder="ยืนยันรหัสผ่าน"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EF233C]"
                >

                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-400 text-sm animate-slideIn">{errors.confirmPassword}</p>}
            </div>

            {/* Terms */}
            <div className="flex items-start space-x-2">
              <input
                type="checkbox"
                name="acceptTerms"
                checked={formData.acceptTerms}
                onChange={handleChange}
                className="w-4 h-4 mt-1 text-[#EF233C] border-white/20 rounded focus:ring-[#EF233C]"
              />
              <label className="text-sm text-gray-300">
                ฉันยอมรับ <Link to="/terms" className="underline text-[]">ข้อตกลงการใช้งาน</Link> และ <Link to="/privacy" className="underline text-[]">นโยบายความเป็นส่วนตัว</Link>
              </label>
            </div>
            {errors.acceptTerms && <p className="text-red-400 text-sm animate-slideIn">{errors.acceptTerms}</p>}

            {/* reCAPTCHA */}
            <div>
              <ReCAPTCHA sitekey={process.env.REACT_APP_RECAPTCHA_SITE_KEY} onChange={setCaptchaValue} />
              {errors.captcha && <p className="text-red-400 text-sm animate-slideIn">{errors.captcha}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#EF233C] to-[#8D99AE] text-white py-3 px-4 rounded-lg font-medium hover:from-[#D32134] hover:to-[#7C89A1] focus:outline-none focus:ring-2 focus:ring-[#EF233C] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-[#EF233C]/50 flex items-center justify-center gap-2 group"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  กำลังสมัครสมาชิก...
                </div>
              ) : (
                <>
                  สมัครสมาชิก <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-300 text-sm">
              มีบัญชีแล้ว?{' '}
              <Link to="/login" className="text-[#EF233C] hover:text-red-300 font-medium transition-colors underline">
                เข้าสู่ระบบ
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-gray-400 text-xs">
            Secured with CAPTCHA • Version 2.0
          </p>
        </div>
      </div>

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
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}

export default Register;
