import { Response, NextFunction } from 'express';
import { UploadedFile } from 'express-fileupload';
import { Mp3FrameService } from '../services/mp3Frame.service';
import { ApiError } from '../types/errors';
import { FileUploadRequest } from '../types/fileUploadRequest';

/**
 * Controller to handle MP3 file uploads and count MP3 frames.
 *
 * Error Handling:
 * - Throws 400 if no file is uploaded.
 * - Throws 415 if the file is not an MP3.
 * - Throws 422 if the MP3 contains no valid frames.
 * - Passes unexpected errors to centralized error middleware.
 *
 * @param req Express Request object (expects file uploaded via Express Upload under `req.file`)
 * @param res Express Response object
 * @param next Express NextFunction for error handling
 */

export const fileUploadController = async (
  req: FileUploadRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Express-fileupload defines req.files as FileArray | null | undefined
    const files = req.files as
      | { [fieldname: string]: UploadedFile }
      | undefined;

    if (!files || !files.file) {
      return next(
        new ApiError('No file uploaded. Please provide an MP3 file.', 400),
      );
    }

    const mp3File = files.file;

    if (mp3File.mimetype !== 'audio/mpeg') {
      return next(
        new ApiError('Invalid file type. Please upload an MP3.', 415),
      );
    }

    // The middleware already saved the file and attached it to req.savedFile
    const savedFile = req.savedFile;

    if (!savedFile || !savedFile.path) {
      return next(
        new ApiError('Uploaded file not found. Please try again.', 500),
      );
    }

    const frames = await Mp3FrameService.count(savedFile.path);
    if (frames === 0) {
      return next(
        new ApiError(
          'Uploaded MP3 file does not contain any valid MP3 frames.',
          422,
        ),
      );
    }
    // sets the headers properly automatically
    return res.status(201).json({ frameCount: frames });
  } catch (err) {
    next(err); // pass error to middleware
  }
};
