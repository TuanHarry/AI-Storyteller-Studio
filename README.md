# AI Storyteller Studio 🚀

AI Storyteller Studio là một nền tảng sáng tạo nội dung marketing mạnh mẽ, giúp tự động hóa quy trình từ lên ý tưởng, viết kịch bản đến tạo hình ảnh minh họa bằng trí tuệ nhân tạo.

## ✨ Tính năng chính

- **Tạo kịch bản tự động:** Sử dụng Google Gemini AI để tạo ra các concept marketing đa dạng từ một ý tưởng ban đầu.
- **Tạo hình ảnh AI:** Tích hợp các mô hình tạo ảnh tiên tiến để tạo ra storyboard trực quan cho từng cảnh quay.
- **Quản lý dự án:** Lưu trữ và quản lý tất cả các dự án trực tiếp trên **Google Drive** của bạn.
- **Tích hợp Google Auth:** Bảo mật và tiện lợi với hệ thống đăng nhập của Google.

## 🛠 Công nghệ sử dụng

- **Frontend:** Nuxt 4, Vue 3, Tailwind CSS.
- **State Management:** Pinia.
- **AI Engine:** Google Gemini SDK (`@google/generative-ai`).
- **Storage:** Google Drive API (Googleapis).
- **Authentication:** Google OAuth 2.0.

## 🚀 Cách cài đặt

### 1. Clone dự án và cài đặt dependencies

```bash
# Cài đặt bằng pnpm
pnpm install
```

### 2. Cấu hình biến môi trường

Tạo file `.env` ở thư mục gốc và thêm các thông tin sau:

```env
# Gemini AI Key
GEMINI_API_KEY=your_gemini_api_key_here

# Google OAuth Client ID
GOOGLE_CLIENT_ID=your_google_client_id_here
```

### 3. Chạy môi trường phát triển

```bash
pnpm dev
```

Mở trình duyệt tại địa chỉ `http://localhost:3000`.

## 📚 Hướng dẫn sử dụng

1. **Đăng nhập:** Sử dụng tài khoản Google để bắt đầu. Ứng dụng sẽ yêu cầu quyền truy cập Drive để lưu trữ dự án.
2. **Tạo dự án mới:** Nhấn "New Project" và đặt tên cho chiến dịch marketing của bạn.
3. **Nhập ý tưởng:** Cung cấp thông tin sản phẩm hoặc ý tưởng marketing.
4. **Generate Script:** Nhấn nút để AI tạo ra 3 concept kịch bản khác nhau.
5. **Tạo hình ảnh cảnh quay:** Với mỗi cảnh trong kịch bản, bạn có thể nhấn "Generate Image" để AI vẽ hình minh họa dựa trên mô tả.
6. **Lưu trữ:** Mọi thay đổi sẽ được tự động đồng bộ vào file `metadata.json` và các hình ảnh sẽ được lưu trong thư mục dự án trên Google Drive của bạn.

## 🏗 Mô hình hoạt động

Dự án hoạt động dựa trên mô hình Client-Server hiện đại:

1. **Frontend (Nuxt App):** Xử lý giao diện, xác thực người dùng (Google Auth) và quản lý trạng thái dự án (Pinia).
2. **Backend (Nitro Server API):**
   - Tiếp nhận yêu cầu từ Frontend.
   - Gọi **Gemini API** để xử lý ngôn ngữ tự nhiên và tạo prompt.
   - Quản lý các logic phức tạp về xử lý ảnh.
3. **Storage (Google Drive API):**
   - Đóng vai trò như một cơ sở dữ liệu phi tập trung.
   - Mỗi dự án là một thư mục riêng trong folder `AI Storyteller Studio`.
   - Toàn bộ dữ liệu dự án nằm trong file `metadata.json`.

---

Phát triển bởi **TuanHarry** 💻
