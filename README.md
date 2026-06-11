# Game Bầu Cua Tôm Cá cho Messenger

Dự án này bao gồm 2 cách triển khai:
1. **Chatbot thuần túy**: Chơi trực tiếp qua tin nhắn văn bản và nút bấm (Buttons).
2. **Webview**: Chơi qua giao diện web đẹp mắt tích hợp trong cửa sổ Messenger.

## 1. Cấu trúc thư mục
- `server.js`: Backend Node.js xử lý Webhook từ Facebook Messenger.
- `index.html`, `style.css`, `script.js`: Giao diện game nếu bạn muốn dùng Webview.

## 2. Cách thiết lập Chatbot (Messenger Bot)

### Bước 1: Chuẩn bị
1. **Facebook Page**: Tạo một trang Fanpage.
2. **Facebook Developer App**: Tạo một ứng dụng tại [developers.facebook.com](https://developers.facebook.com/).
   - Thêm sản phẩm **Messenger**.
   - Lấy `Page Access Token`.
3. **Server URL**: Bạn cần một URL công khai (HTTPS). Có thể dùng **Ngrok** để chạy local:
   ```bash
   ngrok http 3000
   ```

### Bước 2: Cấu hình mã nguồn
1. Mở file `server.js`.
2. Thay `your_verify_token_here` bằng một chuỗi bất kỳ (ví dụ: `bau_cua_2026`).
3. Chạy server:
   ```bash
   node server.js
   ```

### Bước 3: Cấu hình Webhook trên Facebook Developer
1. Trong phần Messenger/Settings, tìm mục **Webhooks**.
2. Nhấn **Setup Subscriptions**.
3. **Callback URL**: Nhập URL từ Ngrok (ví dụ: `https://abcd.ngrok.io/webhook`).
4. **Verify Token**: Nhập chuỗi bạn đã đặt ở Bước 2.
5. Tích chọn: `messages`, `messaging_postbacks`.

## 3. Cách chơi
- Người dùng nhắn "chơi" vào Page.
- Bot sẽ gửi bảng cược.
- Người dùng nhấn nút chọn con vật để đặt cược (mỗi lần nhấn +100$).
- Nhấn "Lắc" để xem kết quả.

## 4. Cách Deploy lên Server Free (Render)

Để bot chạy online 24/7 mà không cần mở máy tính, bạn có thể dùng **Render.com** (miễn phí):

1. **Đưa code lên GitHub**:
   - Tạo một repository trên GitHub và push toàn bộ code lên đó.
2. **Tạo Web Service trên Render**:
   - Truy cập [dashboard.render.com](https://dashboard.render.com/).
   - Chọn **New** -> **Web Service**.
   - Kết nối với repo GitHub vừa tạo.
3. **Cấu hình**:
   - **Runtime**: `Node`.
   - **Build Command**: `npm install`.
   - **Start Command**: `node server.js`.
4. **Environment Variables**: Thêm các biến sau trong mục **Environment**:
   - `PAGE_ACCESS_TOKEN`: Mã token lấy từ Facebook.
   - `PORT`: 3000 (hoặc để mặc định).
5. **Copy URL**: Render sẽ cấp cho bạn một URL có dạng `https://ten-app.onrender.com`. Hãy dùng URL này để điền vào mục **Webhook URL** trên Facebook (nhớ thêm `/webhook` ở cuối).

## 5. Cách Deploy lên Vercel (Free & Nhanh)

Vercel rất mạnh và tốc độ phản hồi nhanh, cực kỳ phù hợp cho Bot Messenger:

1. **Cấu trúc lại thư mục**:
   - Chuyển `server.js` vào thư mục `api/` (Tôi đã thực hiện giúp bạn).
   - Thêm file `vercel.json` để định tuyến (Đã thêm).
2. **Push code lên GitHub**.
3. **Import vào Vercel**:
   - Truy cập [vercel.com](https://vercel.com/) và kết nối repo.
   - Trong phần **Environment Variables**, hãy thêm `PAGE_ACCESS_TOKEN`.
4. **Cấu hình Webhook**:
   - Webhook của bạn sẽ là: `https://ten-cua-app.vercel.app/webhook`.

## 6. Lưu ý quan trọng
- **Lưu trữ**: Cả Render và Vercel đều là serverless/stateless. **`gameState` sẽ bị mất mỗi khi server khởi động lại** (Vercel reset rất thường xuyên). Nếu muốn lưu điểm lâu dài, bạn nên dùng Database (như MongoDB Atlas - cũng có gói free).
- **Wake up**: Gói free của Render sẽ ngủ sau 15p. Lần nhắn tin đầu tiên sau khi nó ngủ sẽ hơi chậm một chút để server khởi động lại.
- **Webview**: Để giao diện web hoạt động trên Messenger, bạn cần host các file `index.html`, `style.css`, `script.js` lên cùng server này hoặc dùng GitHub Pages.

