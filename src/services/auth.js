const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const router = express.Router();

// Rate limiting สำหรับการล็อกอิน
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 นาที
  max: 5, // จำกัด 5 ครั้งต่อ IP
  message: 'มีการพยายามเข้าสู่ระบบมากเกินไป กรุณาลองใหม่ใน 15 นาที',
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting สำหรับการสมัครสมาชิก
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 ชั่วโมง
  max: 3, // จำกัด 3 ครั้งต่อ IP
  message: 'มีการสมัครสมาชิกมากเกินไป กรุณาลองใหม่ใน 1 ชั่วโมง'
});

// Validation rules
const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('รูปแบบอีเมลไม่ถูกต้อง'),
  body('password').isLength({ min: 8 }).withMessage('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'),
  body('name').trim().isLength({ min: 2 }).withMessage('ชื่อต้องมีอย่างน้อย 2 ตัวอักษร')
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('รูปแบบอีเมลไม่ถูกต้อง'),
  body('password').notEmpty().withMessage('กรุณากรอกรหัสผ่าน')
];

// สมัครสมาชิก
router.post('/register', registerLimiter, registerValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'ข้อมูลไม่ถูกต้อง',
        errors: errors.array()
      });
    }

    const { name, email, password, captchaToken } = req.body;

    // ตรวจสอบ reCAPTCHA
    const captchaResponse = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${captchaToken}`
    });
    
    const captchaData = await captchaResponse.json();
    if (!captchaData.success) {
      return res.status(400).json({
        success: false,
        message: 'การยืนยัน CAPTCHA ไม่สำเร็จ'
      });
    }

    // ตรวจสอบว่าอีเมลมีอยู่แล้วหรือไม่
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'อีเมลนี้ถูกใช้งานแล้ว'
      });
    }

    // เข้ารหัสรหัสผ่าน
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // สร้างผู้ใช้ใหม่
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      isVerified: false,
      role: 'user'
    });

    await user.save();

    // ส่งอีเมลยืนยัน (ต้องติดตั้ง nodemailer)
    // await sendVerificationEmail(user.email, user._id);

    res.status(201).json({
      success: true,
      message: 'สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี',
      userId: user._id
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในระบบ'
    });
  }
});

// เข้าสู่ระบบ
router.post('/login', loginLimiter, loginValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'ข้อมูลไม่ถูกต้อง',
        errors: errors.array()
      });
    }

    const { email, password, captchaToken } = req.body;

    // ตรวจสอบ reCAPTCHA
    const captchaResponse = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${captchaToken}`
    });
    
    const captchaData = await captchaResponse.json();
    if (!captchaData.success) {
      return res.status(400).json({
        success: false,
        message: 'การยืนยัน CAPTCHA ไม่สำเร็จ'
      });
    }

    // ค้นหาผู้ใช้
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
      });
    }

    // ตรวจสอบรหัสผ่าน
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
      });
    }

    // ตรวจสอบว่าบัญชียืนยันแล้วหรือไม่
    if (!user.isVerified) {
      return res.status(401).json({
        success: false,
        message: 'กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ'
      });
    }

    // สร้าง JWT token
    const token = jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // บันทึก login log
    await user.updateOne({
      $push: {
        loginHistory: {
          timestamp: new Date(),
          ip: req.ip,
          userAgent: req.get('User-Agent')
        }
      },
      lastLogin: new Date()
    });

    res.json({
      success: true,
      message: 'เข้าสู่ระบบสำเร็จ',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในระบบ'
    });
  }
});

// ลืมรหัสผ่าน
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // ไม่แจ้งว่าไม่พบผู้ใช้เพื่อความปลอดภัย
      return res.json({
        success: true,
        message: 'หากอีเมลนี้มีอยู่ในระบบ เราจะส่งลิงก์รีเซ็ตรหัสผ่านให้คุณ'
      });
    }

    // สร้าง reset token
    const resetToken = jwt.sign(
      { userId: user._id, purpose: 'password-reset' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // บันทึก reset token
    await user.updateOne({
      resetPasswordToken: resetToken,
      resetPasswordExpires: new Date(Date.now() + 3600000) // 1 ชั่วโมง
    });

    // ส่งอีเมลรีเซ็ตรหัสผ่าน
    // await sendPasswordResetEmail(user.email, resetToken);

    res.json({
      success: true,
      message: 'หากอีเมลนี้มีอยู่ในระบบ เราจะส่งลิงก์รีเซ็ตรหัสผ่านให้คุณ'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในระบบ'
    });
  }
});

module.exports = router;