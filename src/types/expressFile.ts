/**
 * Represents a file uploaded through an Express request, typically via `express-fileupload`.
 *
 * Properties:
 * - `fieldname`: The name of the form field associated with the uploaded file.
 * - `originalname`: The original name of the uploaded file on the client’s system.
 * - `encoding`: The encoding type of the file, e.g., '7bit', 'utf-8'.
 * - `mimetype`: The MIME type of the file, e.g., 'audio/mpeg' for MP3 files.
 * - `size`: The size of the file in bytes.
 * - `destination`: The folder path where the file was saved on the server.
 * - `filename`: The filename assigned to the file on the server (can include a unique suffix).
 * - `path`: The full path to the saved file on the server.
 * - `buffer` (optional): The file’s data as a Buffer, available if the file is kept in memory.
 */
export interface ExpressFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
  buffer?: Buffer;
}
