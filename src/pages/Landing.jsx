import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ArrowRight, Sparkles, Camera, Brain, Box, ChevronRight, ScanLine, BookCheck, Gamepad2, Globe, FileText, Bot, Monitor } from 'lucide-react'
import './Landing.css'

export default function Landing() {
  const { user } = useAuth()

  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb hero-orb-1"></div>
          <div className="hero-orb hero-orb-2"></div>
          <div className="hero-orb hero-orb-3"></div>
        </div>

        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot"></span>
            Nền tảng AI Giáo dục STEM
          </div>

          <h1>
            Biến Mỗi Chiếc Điện Thoại Thành{' '}
            <span className="highlight">Phòng Thí Nghiệm Bỏ Túi</span>
          </h1>

          <p className="hero-description">
            AuraSTEM kết hợp Trí tuệ Nhân tạo, Computer Vision và Đồ họa 3D
            để biến những công thức khô khan thành trải nghiệm thị giác sống động.
            Quét công thức — nhận mô hình 3D tương tác ngay lập tức.
          </p>

          <div className="hero-actions">
            <Link
              to={user ? '/bang-dieu-khien' : '/dang-nhap'}
              className="btn btn-primary"
            >
              <Sparkles size={20} />
              Bắt đầu miễn phí
              <ArrowRight size={20} />
            </Link>
            <a href="#tinh-nang" className="btn btn-secondary">
              Tìm hiểu thêm
            </a>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <div className="stat-number">20+</div>
              <div className="stat-label">Mô hình 3D</div>
            </div>
            <div className="hero-stat">
              <div className="stat-number">AI</div>
              <div className="stat-label">DeepSeek R1</div>
            </div>
            <div className="hero-stat">
              <div className="stat-number">100%</div>
              <div className="stat-label">Miễn phí</div>
            </div>
            <div className="hero-stat">
              <div className="stat-number stat-flag">VN</div>
              <div className="stat-label">Tiếng Việt</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="tinh-nang">
        <div className="features-header">
          <h2>
            Tính năng <span className="gradient-text">đột phá</span>
          </h2>
          <p>
            Công nghệ AI tiên tiến phục vụ giáo dục STEM cho học sinh Việt Nam
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon"><ScanLine size={28} /></div>
            <h3>Quét & Nhận diện</h3>
            <p>
              Hướng camera vào công thức hóa học hoặc phương trình vật lý trong sách.
              AI nhận diện tức thì với độ chính xác cao nhờ công nghệ OCR tiên tiến.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon"><Brain size={28} /></div>
            <h3>AI Thông minh</h3>
            <p>
              Trợ lý AI chạy cục bộ bằng DeepSeek R1, trả lời câu hỏi STEM bằng tiếng Việt.
              Mọi kiến thức được truy xuất từ nguồn đáng tin cậy, không tự sinh nội dung.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon"><Box size={28} /></div>
            <h3>Mô hình 3D Tương tác</h3>
            <p>
              Xem phân tử hóa học trong không gian 3D. Xoay, phóng to, tương tác
              với mô hình trực tiếp trên trình duyệt. Không cần cài đặt thêm.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon"><BookCheck size={28} /></div>
            <h3>Kiến thức Kiểm duyệt</h3>
            <p>
              Toàn bộ dữ liệu được biên soạn và kiểm duyệt bởi chuyên gia giáo dục,
              đảm bảo chính xác theo chuẩn Bộ GD&ĐT. Không có rủi ro "hallucination".
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon"><Gamepad2 size={28} /></div>
            <h3>Game hóa Học tập</h3>
            <p>
              Triết lý "Gamification" — học sinh được đặt vào trung tâm trải nghiệm tương tác,
              biến thông số khô khan thành biến số có thể điều chỉnh trực quan.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon"><Globe size={28} /></div>
            <h3>Chạy trên Mọi Thiết bị</h3>
            <p>
              Ứng dụng web chạy trực tiếp trên trình duyệt. Không cần tải app,
              không cần thiết bị VR đắt tiền. Chỉ cần một chiếc điện thoại thông minh.
            </p>
          </div>
        </div>
      </section>

      {/* Pipeline Section */}
      <section className="pipeline-section">
        <div className="features-header">
          <h2>
            Luồng xử lý <span className="gradient-text">dữ liệu</span>
          </h2>
          <p>Từ ảnh chụp đến mô hình 3D chỉ trong vài giây</p>
        </div>

        <div className="pipeline-steps">
          <div className="pipeline-step">
            <div className="pipeline-step-icon"><Camera size={24} /></div>
            <div className="pipeline-step-label">Camera Input</div>
          </div>
          <div className="pipeline-arrow"><ChevronRight size={24} /></div>
          <div className="pipeline-step">
            <div className="pipeline-step-icon"><FileText size={24} /></div>
            <div className="pipeline-step-label">OCR Parse</div>
          </div>
          <div className="pipeline-arrow"><ChevronRight size={24} /></div>
          <div className="pipeline-step">
            <div className="pipeline-step-icon"><Bot size={24} /></div>
            <div className="pipeline-step-label">AI / NLP</div>
          </div>
          <div className="pipeline-arrow"><ChevronRight size={24} /></div>
          <div className="pipeline-step">
            <div className="pipeline-step-icon"><Box size={24} /></div>
            <div className="pipeline-step-label">3D Render</div>
          </div>
          <div className="pipeline-arrow"><ChevronRight size={24} /></div>
          <div className="pipeline-step">
            <div className="pipeline-step-icon"><Monitor size={24} /></div>
            <div className="pipeline-step-label">Giao diện</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="cta-card">
          <h2>
            Sẵn sàng <span className="gradient-text">khám phá</span>?
          </h2>
          <p>
            Tham gia AuraSTEM ngay hôm nay và biến cách bạn học STEM mãi mãi.
          </p>
          <Link
            to={user ? '/bang-dieu-khien' : '/dang-nhap'}
            className="btn btn-primary btn-lg"
          >
            <Sparkles size={20} />
            Bắt đầu ngay
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 AuraSTEM — Nhóm HTL, Trường ĐH Khoa học Tự nhiên, ĐHQG-HCM</p>
        <p className="footer-tagline">"Khai phóng tư duy khoa học — Mở cửa tương lai STEM"</p>
      </footer>
    </div>
  )
}
