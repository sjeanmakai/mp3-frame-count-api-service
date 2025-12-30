import { Request } from 'express';

export interface FileUploadRequest extends Request {
  savedFile?: {
    path: string;
    [key: string]: unknown; // any other metadata
  };
}
