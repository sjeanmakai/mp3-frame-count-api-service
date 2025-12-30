# MP3 Upload & Frame Count Service

This project is a **Node.js + Express** service that allows users to
upload MP3 files and calculates the number of MPEG-1 Layer III frames in
each file. The service validates file type, enforces size limits, and
provides structured logging for better traceability.

## 🚀 Features

- Upload single MP3 files via HTTP POST\
- Validate file type and maximum file size (**50 MB**)\
- Count MPEG-1 Layer III frames using a memory-efficient streaming
  method\
- Structured logging for important events and errors\
- Graceful error handling with consistent API responses

## 🛠 Setup / Installation

### 1. Clone the repository

```bash
git clone git@github.com:sjeanmakai/mp3-frame-count-api.git
cd mp3-frame-count-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the development server

```bash
npm run dev
```

## 📡 Usage

Upload an MP3 file via POST to `/file-upload`:

```bash
curl -F "file=@your-song.mp3" http://localhost:3000/file-upload
```

### Example Response

```json
{
  "frameCount": 1234
}
```

## 📁 Project Structure

    src/
      controllers/          # Handles HTTP requests and responses
        fileUpload.controller.ts
      services/             # Business logic (MP3 frame counting)
        mp3Frame.service.ts
      middleware/           # Upload parsing, logging, and error handling
        error.middleware.ts
        upload.middleware.ts
        requestLogger.middleware.ts
      utils/                # Custom logger and shared helpers
        logger.ts
      types/                # Interfaces and custom errors
        expressFile.ts
        errors.ts
        fileUploadRequest.ts

    uploads/                # Temporarily stored MP3 uploads

    tests/
      fixtures/
      fileupload.integration.test.ts
      mp3Frame.service.test.ts

    app.ts
    server.ts

## 🧠 Design Decisions

- **express-fileupload** chosen for simplicity over Multer (ideal for
  single-file uploads).\
- **Streaming-based parsing** ensures memory-efficient MP3 frame
  counting.\
- **Custom logger** provides structured logs with levels (`info`,
  `warn`, `error`).\
- **ApiError class** ensures consistent error responses across the
  API.

## 🧪 Testing

Run all tests:

```bash
npm run test
```

### Test Coverage Includes:

- Correct frame counting for valid MP3 files\
- Handling invalid or empty uploads\
- Proper error propagation when file streaming fails

## ⚠️ Limitations & Assumptions

- Supports only **MPEG-1 Layer III** MP3 files\
- Maximum upload size: **50 MB**\
- Temporary files stored in `uploads/` (may be cleaned after
  processing)

## 📜 Logging

### **Request Logger**

Logs: - HTTP method\

- URL\
- Status code\
- Response time

### **Custom Logger**

Logs key events inside:

- Controllers\
- Services\
- Error flows
