import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);

  const validateEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!email) {
      setErrors({ email: 'กรุณากรอกอีเมล' });
      return;
    }
    
    if (!validateEmail(email)) {
      setErrors({ email: 'รูปแบบอีเมลไม่ถูกต้อง' });
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch("http://localhost:5000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsEmailSent(true);
      } else {
        setErrors({ general: data.message || "เกิดข้อผิดพลาดในการส่งอีเมล" });
      }
    } catch (error) {
      setErrors({ general: "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (errors.email) {
      setErrors({ ...errors, email: '' });
    }
  };

  if (isEmailSent) {
    return (
      <div className="min-h-screen bg-[#343742] flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background circles - same as login */}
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

        {/* Success Card */}
        <div className="relative z-10 w-full max-w-md">
          <div className="bg-[#E4E4F4]/90 backdrop-blur-md rounded-2xl shadow-xl border border-[#8D99AE]/30 p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500 rounded-full mb-6 shadow-lg">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            
            <h1 className="text-2xl font-bold text-[#343742] mb-4">ส่งอีเมลแล้ว!</h1>
            <p className="text-[#555a65] mb-6 leading-relaxed">
              เราได้ส่งลิงก์สำหรับรีเซ็ตรหัสผ่านไปยังอีเมล
              <br />
              <span className="font-medium text-[#343742]">{email}</span>
              <br />
              กรุณาตรวจสอบอีเมลของคุณ
            </p>
            
            <div className="space-y-4">
              <button
                onClick={() => navigate('/login')}
                className="w-full bg-[#8D99AE] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#6f7c93] transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-5 h-5" />
                กลับไปหน้าเข้าสู่ระบบ
              </button>
              
              <button
                onClick={() => setIsEmailSent(false)}
                className="w-full border border-[#8D99AE] text-[#8D99AE] py-3 px-4 rounded-lg font-medium hover:bg-[#8D99AE] hover:text-white transition-all duration-300"
              >
                ส่งอีเมลอีกครั้ง
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#343742] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background circles - same as login */}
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
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#EF233C] rounded-full mb-4 shadow-lg">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-[#343742] mb-2">ลืมรหัสผ่าน</h1>
            <p className="text-[#555a65] leading-relaxed">
              กรอกอีเมลของคุณ เราจะส่งลิงก์
              <br />
              สำหรับรีเซ็ตรหัสผ่านให้คุณ
            </p>
          </div>

          {/* Error Message */}
          {errors.general && (
            <div className="mb-6 p-4 bg-[#EF233C]/20 border border-[#EF233C]/40 rounded-lg text-[#EF233C] text-sm animate-shake">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#343742]">อีเมล</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#8D99AE]" />
                <input
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  className={`w-full pl-10 pr-4 py-3 bg-white border ${
                    errors.email ? 'border-[#EF233C]' : 'border-gray-300'
                  } rounded-lg text-[#343742] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#8D99AE] transition-all duration-300`}
                  placeholder="กรอกอีเมลของคุณ"
                  autoComplete="email"
                />
              </div>
              {errors.email && (
                <p className="text-[#EF233C] text-sm animate-slideIn">{errors.email}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#EF233C] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#d11a32] transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  กำลังส่ง...
                </div>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  ส่งลิงก์รีเซ็ตรหัสผ่าน
                </>
              )}
            </button>
          </form>

          {/* Back to Login */}
          <div className="mt-8 text-center">
            <button
              onClick={() => navigate('/login')}
              className="text-[#8D99AE] hover:text-[#6f7c93] font-medium text-sm flex items-center justify-center gap-2 mx-auto transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              กลับไปหน้าเข้าสู่ระบบ
            </button>
          </div>

          {/* Help Text */}
          <div className="mt-6 pt-6 border-t border-gray-300">
            <div className="text-center">
              <p className="text-[#555a65] text-xs leading-relaxed">
                หากไม่พบอีเมลในกล่องขาเข้า กรุณาตรวจสอบ
                <br />
                โฟลเดอร์ Spam หรือ Junk Mail
              </p>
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
    </div>
  );
}

export default ForgotPassword;