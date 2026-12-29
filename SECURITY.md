# 🔒 Security Policy

## Supported Versions

移动端请使用 Flutter 版本：[beaver-flutter](https://github.com/beaver-im/beaver-flutter)。以下为 Beaver IM UniApp 历史实现的安全支持范围。

| Version | Supported          |
| ------- | ------------------ |
| 3.1.x   | :white_check_mark: |
| < 3.1   | :x:                |

## Reporting a Vulnerability

We take security vulnerabilities seriously. If you discover a security vulnerability in Beaver IM UniApp, please follow these steps:

### 🚨 Immediate Actions

1. **DO NOT** create a public GitHub issue for the vulnerability
2. **DO NOT** discuss the vulnerability in public forums or social media
3. **DO** report it privately to our security team

### 📧 How to Report

**Primary Contact:**
- **Email**: [751135385@qq.com](mailto:751135385@qq.com)
- **Subject**: `[SECURITY] Beaver IM UniApp Vulnerability Report`

**Alternative Contact:**
- **QQ Group**: [1013328597](https://qm.qq.com/q/82rbf7QBzO) (Private message to admin)

### 📋 Vulnerability Report Template

Please include the following information in your report:

```markdown
## Vulnerability Report

**Title**: [Brief description of the vulnerability]

**Severity**: [Critical/High/Medium/Low]

**Component**: [Which part of the application is affected]

**Description**: [Detailed description of the vulnerability]

**Steps to Reproduce**:
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Behavior**: [What should happen]

**Actual Behavior**: [What actually happens]

**Environment**:
- Version: [Beaver UniApp version]
- OS: [Operating system]
- Device: [Mobile device type]
- Other relevant details

**Impact**: [What could an attacker do with this vulnerability]

**Suggested Fix**: [If you have any suggestions]

**Additional Information**: [Any other relevant details]
```

## 🔍 Security Features

### Authentication & Authorization

- **User Authentication**
  - Secure login/logout functionality
  - Password strength validation
  - Session management
  - Token-based authentication

- **Data Protection**
  - Input validation and sanitization
  - XSS prevention
  - CSRF protection
  - Secure data transmission

### Network Security

- **API Security**
  - HTTPS/TLS encryption
  - Request validation
  - Rate limiting
  - Secure WebSocket connections

- **Data Privacy**
  - User data protection
  - Secure storage practices
  - Privacy compliance features

### Client-Side Security

- **Input Validation**
  - Client-side form validation
  - Data sanitization
  - Malicious input prevention

- **Secure Storage**
  - Secure local storage practices
  - Sensitive data encryption
  - Secure session handling

## 🛡️ Security Best Practices

### For Developers

1. **Code Security**
   - Regular security audits
   - Dependency vulnerability scanning
   - Secure coding guidelines

2. **Testing**
   - Security testing
   - Penetration testing
   - Vulnerability scanning

3. **Deployment**
   - Secure configuration management
   - Environment isolation
   - Access control implementation

### For Users

1. **Account Security**
   - Use strong, unique passwords
   - Enable two-factor authentication if available
   - Regularly update your password

2. **Device Security**
   - Keep your device updated
   - Use antivirus software
   - Avoid public Wi-Fi for sensitive operations

3. **Data Protection**
   - Be cautious with shared information
   - Report suspicious activities
   - Use secure networks

## 🔄 Security Update Process

### Timeline

1. **Initial Response**: Within 24 hours
2. **Assessment**: 1-3 business days
3. **Fix Development**: 1-7 days (depending on severity)
4. **Testing**: 1-3 days
5. **Release**: Immediate for critical issues

### Communication

- **Private**: Direct communication with reporter
- **Public**: Security advisory after fix is available
- **CVE**: Request CVE assignment for significant vulnerabilities

## 📚 Security Resources

### Documentation
- [Security Architecture](https://beaver-im.github.io/beaver-docs/security/)
- [API Security Guide](https://beaver-im.github.io/beaver-docs/api/security)
- [Mobile Security Best Practices](https://beaver-im.github.io/beaver-docs/security/mobile)
- [Flutter Security Guide](https://beaver-im.github.io/beaver-docs/security/flutter)

### Tools
- [Security Scanner](https://github.com/beaver-im/beaver-security-tools)
- [Vulnerability Database](https://github.com/beaver-im/beaver-vulndb)

### Training
- [Security Best Practices](https://beaver-im.github.io/beaver-docs/security/best-practices)
- [Developer Security Guide](https://beaver-im.github.io/beaver-docs/security/developer-guide)
- [Flutter Developer Security Guide](https://beaver-im.github.io/beaver-docs/security/flutter-developer-guide)

## 🏆 Security Acknowledgments

We would like to thank the security researchers and community members who have helped improve Beaver IM UniApp's security:

- [Security Hall of Fame](https://github.com/beaver-im/beaver-uniapp/security/hall-of-fame)
- [Bug Bounty Program](https://github.com/beaver-im/beaver-uniapp/security/bounty)

## 📞 Contact Information

- **Security Team**: [751135385@qq.com](mailto:751135385@qq.com)
- **Emergency Contact**: [QQ Group](https://qm.qq.com/q/82rbf7QBzO)
- **PGP Key**: [Security PGP Key](https://github.com/beaver-im/beaver-uniapp/security/pgp-key)

---

**Thank you for helping keep Beaver IM UniApp secure! 🔒**