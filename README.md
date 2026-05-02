# AuraSTEM — Nền tảng AI Giáo dục STEM

Biến mỗi chiếc điện thoại thành **Phòng Thí Nghiệm Bỏ Túi**. AuraSTEM kết hợp Trí tuệ Nhân tạo, Computer Vision và Đồ họa 3D để biến những công thức khô khan thành trải nghiệm thị giác sống động cho học sinh Việt Nam.

## Tính năng nổi bật

- 📸 **Quét & Nhận diện (OCR)**: Hướng camera vào công thức hóa học hoặc phương trình vật lý trong sách để nhận diện tức thì.
- 🧠 **AI Thông minh (DeepSeek R1)**: Trợ lý AI chạy cục bộ, trả lời các câu hỏi STEM bằng tiếng Việt dựa trên nguồn dữ liệu đáng tin cậy. Không "hallucinate".
- 🔬 **Mô hình 3D Tương tác**: Xem và tương tác với các phân tử hóa học trong không gian 3D trực tiếp trên trình duyệt bằng Three.js.
- 📚 **Kiến thức Kiểm duyệt**: Dữ liệu được biên soạn đảm bảo tính chính xác khoa học.
- 🔐 **Xác thực An toàn**: Tích hợp Firebase Authentication (Email/Password & Google Sign-in).
- 🎨 **Giao diện Tiếng Việt Hiện đại**: Thiết kế Dark Mode tinh tế, tối ưu trải nghiệm học tập.

## Công nghệ sử dụng

- **Frontend**: React 18, Vite
- **3D Rendering**: Three.js, React Three Fiber, React Three Drei
- **Styling**: Vanilla CSS (CSS Variables, Flexbox/Grid)
- **Icons**: Lucide React
- **Backend/Auth**: Firebase
- **AI/LLM**: Ollama (chạy model DeepSeek-R1 cục bộ)
- **Routing**: React Router v6

## Yêu cầu hệ thống

- Node.js 18+ (khuyên dùng Node.js 20)
- Tài khoản Firebase (để cấu hình Authentication)
- [Ollama](https://ollama.com/) đã cài đặt và chạy trên máy (để sử dụng tính năng AI)

## Hướng dẫn cài đặt

1. **Clone repository và cài đặt dependencies:**

   ```bash
   git clone <repository-url>
   cd AuraSTEM
   npm install
   ```

2. **Cấu hình Firebase:**

   - Tạo một dự án trên [Firebase Console](https://console.firebase.google.com/).
   - Kích hoạt **Authentication** (chọn Sign-in method: Email/Password và Google).
   - Đổi tên file `.env.example` (nếu có) thành `.env` hoặc tạo file `.env` mới và điền thông tin cấu hình Firebase của bạn:

   ```env
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id

   # Ollama config (mặc định)
   VITE_OLLAMA_URL=http://localhost:11434
   VITE_OLLAMA_MODEL=deepseek-r1:7b
   ```

3. **Thiết lập AI (Ollama):**

   - Khởi động Ollama server:
     ```bash
     ollama serve
     ```
   - Tải model DeepSeek (mở terminal mới):
     ```bash
     ollama run deepseek-r1:7b
     ```

4. **Chạy ứng dụng:**

   ```bash
   npm run dev
   ```

   Mở trình duyệt và truy cập `http://localhost:5173/` (hoặc cổng được hiển thị trong terminal).

## Cấu trúc thư mục chính

```
AuraSTEM/
├── src/
│   ├── components/      # Các component tái sử dụng (Navbar, CameraModal, ProtectedRoute)
│   ├── context/         # React Context (AuthContext)
│   ├── data/            # Dữ liệu tĩnh (thông tin các phân tử hóa học)
│   ├── pages/           # Các trang chính (Landing, Login, Dashboard, Lab)
│   ├── services/        # Các service tương tác với external API (Firebase, Ollama, OCR)
│   ├── three/           # Các component liên quan đến 3D (MoleculeViewer)
│   ├── App.jsx          # Cấu hình routing
│   ├── main.jsx         # Entry point của ứng dụng
│   └── index.css        # Design System & Global styles
├── public/              # Các file tĩnh (favicon, hình ảnh)
├── package.json         # Khai báo dependencies
└── vite.config.js       # Cấu hình Vite
```

## Đóng góp

Chào mừng mọi đóng góp! Hãy tạo issue để thảo luận về những thay đổi lớn trước khi mở Pull Request.
