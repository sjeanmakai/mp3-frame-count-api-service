import express from 'express';
import { errorMiddleware } from './middleware/error.middleware';
import { requestLogger } from './middleware/requestLogger.middleware';
import { parseUploads, handleMp3File } from './middleware/upload.middleware';
import { fileUploadController } from './controllers/fileUpload.controller';

/**
 * Express application setup.
 *
 * Example usage:
 *   import app from './app';
 *   app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
 */

export const app = express();

// Request logger first
app.use(requestLogger);

// Important: JSON parser and urlencoded parser BEFORE routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Parse uploads middleware
app.use(parseUploads);

// File upload route — AFTER body parsers but they will NOT apply to multipart/form-data
app.post('/file-upload', handleMp3File, fileUploadController);

// Error middleware last
app.use(errorMiddleware);
