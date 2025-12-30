import { Request, Response, NextFunction } from 'express';
import fileUpload, { UploadedFile, FileArray } from 'express-fileupload';
import path from 'path';
import { ApiError } from '../types/errors';
import { ExpressFile } from '../types/expressFile';
import { logger } from '../utils/logger';

/**
 * Extended Express Request interface for MP3 uploads.
 *
 * Includes:
 * - files?: Optional object from express-fileupload containing uploaded files.
 * - savedFile?: Optional typed file after moving it to the server.
 */
export interface Mp3UploadRequest extends Request {
  files?: FileArray | null;
  savedFile?: ExpressFile;
}

/**
 * Middleware to parse file uploads using express-fileupload.
 *
 * Configuration:
 * - limits.fileSize: 50 MB maximum per file.
 * - abortOnLimit: Immediately aborts the request if the file exceeds the size limit.
 * - createParentPath: Automatically creates the parent folder for uploaded files if it doesn't exist.
 *
 * @param req - Express request object.
 * @param res - Express response object.
 * @param next - Next middleware function.
 */
export const parseUploads = fileUpload({
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  abortOnLimit: true,
  createParentPath: true,
});

/**
 * Middleware to handle a single MP3 file upload.
 *
 * Workflow:
 * 1. Checks that `req.files?.file` exists.
 * 2. Generates a unique filename and moves the file to the `uploads/` folder.
 * 3. Maps the file to `ExpressFile` and attaches it to `req.savedFile`.
 * 4. Calls `next()` to continue.
 *
 * @param req - Express request object.
 * @param res - Express response object.
 * @param next - Next middleware function.
 */
export const handleMp3File = async (
  req: Request, // use base Request for Express compatibility
  res: Response,
  next: NextFunction,
) => {
  try {
    // Cast files to our expected structure
    const files = req.files as { file?: UploadedFile } | undefined;

    if (!files?.file) {
      logger.warn('No file uploaded.');
      return next(
        new ApiError('No file uploaded. Please provide an MP3 file.', 400),
      );
    }

    const mp3File = files.file;

    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const uploadDir = 'uploads';
    const filename = `${uniqueSuffix}-${mp3File.name}`;
    const uploadPath = path.join(uploadDir, filename);

    // Move file to uploads folder
    await mp3File.mv(uploadPath);
    logger.info(`File saved successfully: ${uploadPath}`);

    // Attach typed file to request
    (req as Mp3UploadRequest).savedFile = {
      fieldname: 'file',
      originalname: mp3File.name,
      encoding: mp3File.encoding,
      mimetype: mp3File.mimetype,
      size: mp3File.size,
      destination: uploadDir,
      filename,
      path: uploadPath,
      buffer: mp3File.data,
    };

    next();
  } catch (err) {
    if (err instanceof Error) {
      logger.error('File upload error:', err.message);
      next(err);
    } else {
      logger.error('File upload error (unknown):', String(err));
      next(new ApiError('Unknown error occurred during file upload', 500));
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};
