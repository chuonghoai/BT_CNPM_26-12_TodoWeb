# BT_CNPM_26-12 — Ứng Dụng Quản Lý Công Việc (Todo App)

Ứng dụng Todo App full-stack phục vụ bài tập môn **Công nghệ Phần mềm Mới**, triển khai cục bộ (local) với:

- **Frontend:** React 19 + Vite + TypeScript (cổng `5173`)
- **Backend:** NestJS 11 + Mongoose + TypeScript (cổng `3000`, prefix `/api`)
- **Database:** MongoDB local (`mongodb://127.0.0.1:27017/todo_app_cnpm`)

## 1. Cấu trúc thư mục

```text
BT_CNPM_26-12/
├── backend/                  # API NestJS + Mongoose
│   ├── src/
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   └── tasks/
│   │       ├── dto/          # Validation DTO (class-validator)
│   │       ├── schemas/      # Mongoose Task schema
│   │       ├── tasks.controller.ts
│   │       ├── tasks.module.ts
│   │       └── tasks.service.ts
│   ├── .env                  # Biến môi trường chạy local
│   ├── .env.example          # Mẫu biến môi trường (local & Atlas)
│   └── package.json
├── frontend/                 # Giao diện React + Vite + TypeScript
│   ├── src/
│   │   ├── api/              # Axios client gọi NestJS API
│   │   ├── components/       # Stats, TaskForm, FilterBar, TaskList, Modals, Toast
│   │   ├── styles/           # Design tokens & responsive CSS
│   │   ├── types/            # TypeScript interfaces
│   │   ├── utils/            # Định dạng & chuyển đổi ngày giờ
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env                  # VITE_API_URL
│   ├── .env.example
│   └── package.json
├── package.json              # Scripts tiện ích ở thư mục gốc
└── README.md
```

## 2. Yêu cầu môi trường

- **Node.js** >= 20 (đã kiểm thử với Node v24)
- **npm** >= 10
- **MongoDB Community Server** đang chạy tại `127.0.0.1:27017`

Kiểm tra nhanh dịch vụ MongoDB trên Windows (PowerShell):

```powershell
Get-Service *mongo*
```

## 3. Hướng dẫn cài đặt và chạy local

### Bước 1: Cài đặt thư viện

Mở terminal tại thư mục `BT_CNPM_26-12`:

```powershell
npm run install:all
```

### Bước 2: Kiểm tra file biến môi trường

- Backend (`backend/.env`):
  ```env
  PORT=3000
  MONGODB_URI=mongodb://127.0.0.1:27017/todo_app_cnpm
  CORS_ORIGIN=http://localhost:5173
  ```
- Frontend (`frontend/.env`):
  ```env
  VITE_API_URL=http://localhost:3000/api
  ```

### Bước 3: Chạy Backend và Frontend

Mở **2 cửa sổ terminal** riêng tại `BT_CNPM_26-12`:

**Terminal 1 — Backend (NestJS):**
```powershell
npm run dev:backend
```
API hoạt động tại: `http://localhost:3000/api`

**Terminal 2 — Frontend (React + Vite):**
```powershell
npm run dev:frontend
```
Giao diện mở tại: `http://localhost:5173`

### Lệnh build kiểm tra

```powershell
npm run build
```

## 4. Các chức năng đã triển khai (7/7)

1. **Thêm công việc:** Nhập tên công việc, mô tả, hạn hoàn thành, mức độ ưu tiên (`Low`, `Medium`, `High`). Kiểm tra hợp lệ ở cả frontend và backend rồi lưu vào MongoDB.
2. **Hiển thị danh sách công việc:** Hiển thị đầy đủ tên công việc, mô tả, ngày tạo, hạn hoàn thành, mức độ ưu tiên và trạng thái.
3. **Cập nhật công việc:** Modal chỉnh sửa tên công việc, mô tả, hạn hoàn thành và mức độ ưu tiên.
4. **Xóa công việc:** Hộp thoại xác nhận trước khi xóa vĩnh viễn khỏi MongoDB.
5. **Đánh dấu hoàn thành:** Chuyển đổi hai chiều giữa `Chưa hoàn thành` và `Hoàn thành`.
6. **Lọc công việc:** 5 bộ lọc (`Tất cả`, `Chưa hoàn thành`, `Đã hoàn thành`, `Ưu tiên cao`, `Quá hạn`) kèm ô tìm kiếm theo tiêu đề/mô tả.
7. **Thống kê công việc:** Tổng số công việc, số hoàn thành, số chưa hoàn thành, số quá hạn và thanh tiến độ hoàn thành.

## 5. Danh sách API Endpoints

Base URL: `http://localhost:3000/api`

| Phương thức | Endpoint | Mô tả |
| --- | --- | --- |
| `POST` | `/tasks` | Tạo công việc mới |
| `GET` | `/tasks` | Lấy danh sách (hỗ trợ `?filter=all\|completed\|incomplete\|high\|overdue&search=...`) |
| `GET` | `/tasks/stats` | Lấy số liệu thống kê công việc |
| `GET` | `/tasks/:id` | Lấy chi tiết 1 công việc theo ObjectId |
| `PATCH` | `/tasks/:id` | Cập nhật thông tin công việc |
| `PATCH` | `/tasks/:id/toggle` | Đảo trạng thái hoàn thành (`true` ↔ `false`) |
| `DELETE` | `/tasks/:id` | Xóa công việc khỏi MongoDB |

## 6. Ghi chú mở rộng khi deploy sau này

- **Database (MongoDB Atlas):** Thay `MONGODB_URI` trong `backend/.env` (hoặc biến môi trường trên Render) bằng connection string của MongoDB Atlas.
- **Backend (Render):** Build command `npm run build`, Start command `npm run start:prod`, cấu hình `MONGODB_URI` và `CORS_ORIGIN` trỏ đến domain frontend.
- **Frontend (Vercel):** Root directory `frontend`, Build command `npm run build`, Output directory `dist`, cấu hình `VITE_API_URL` trỏ đến URL backend trên Render (có đuôi `/api`).
