import fs from 'fs';
import { ApiError } from '../types/errors';
import { logger } from '../utils/logger';

/**
 * Mp3FrameService
 *
 * A service for analyzing MP3 files at the frame level.
 * Provides memory-efficient utilities to count frames in an MP3 file
 * and retrieve other frame-related metadata.
 * Notes:
 * - This service currently supports MPEG1 Layer III MP3 files.
 * - Frame length is calculated using the standard formula: 144 * bitrate / sampleRate + padding.
 * - The service assumes that MP3 files are correctly formatted; corrupted files may yield inaccurate results.
 */
export class Mp3FrameService {
  /**
   * Calculate the length of an MP3 frame based on its header.
   * The frame length is the “map” to the MP3 file
   *
   * @param header A Buffer containing the 4-byte MP3 frame header
   * @returns The length of the MP3 frame in bytes, or 0 if invalid
   */
  static async getFrameLength(header: number[]): Promise<number> {
    const bitrateIndex = (header[2] >> 4) & 0x0f;
    const sampleRateIndex = (header[2] >> 2) & 0x03;
    const padding = (header[2] >> 1) & 0x01;

    //standard bitrates that a compliant MP3 decoder is expected to support
    const bitrates = [
      0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320,
    ]; // kbps, MPEG1 Layer III
    // most common sample rates
    const sampleRates = [44100, 48000, 32000]; // Hz
    // Converts the bitrate from kbps to bps (bits per second) by multiplying by 1000.
    const bitrate = bitrates[bitrateIndex] * 1000;
    // Looks up the actual sample rate in Hz from the index.
    const sampleRate = sampleRates[sampleRateIndex];

    if (!bitrate || !sampleRate) return 0;
    return Math.floor((144 * bitrate) / sampleRate) + padding;
  }
  /**
   * Count MP3 frames using streaming, making it memory-efficient.
   *
   * @param filePath Path to the uploaded MP3 file
   * @returns Promise resolving to number of frames in the MP3
   */
  static async count(filePath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      let frameCount = 0;
      let leftover: Buffer | null = null;
      let headerSkipped = false;
      let headerOffset = 0;

      if (!filePath) return reject(new ApiError('No file path provided', 400));

      const stream = fs.createReadStream(filePath);

      const cleanup = () => {
        if (fs.existsSync(filePath)) {
          fs.unlink(filePath, (err) => {
            if (err)
              logger.error(`Failed to delete ${filePath}: ${err.message}`);
          });
        }
      };

      stream.on('data', async (chunk: Buffer) => {
        if (!Buffer.isBuffer(chunk)) return;

        // Prepend leftover from previous chunk
        if (leftover) {
          chunk = Buffer.concat([leftover, chunk]);
          leftover = null;
        }

        let i = 0;

        // Skip ID3v2 tag if present at the very start
        if (!headerSkipped) {
          if (
            chunk.length > 10 &&
            chunk[0] === 0x49 &&
            chunk[1] === 0x44 &&
            chunk[2] === 0x33
          ) {
            // ID3v2 header is 10 bytes, size is in bytes 6-9
            const size =
              ((chunk[6] & 0x7f) << 21) |
              ((chunk[7] & 0x7f) << 14) |
              ((chunk[8] & 0x7f) << 7) |
              (chunk[9] & 0x7f);
            headerOffset = 10 + size;
            i = headerOffset;
          }
          headerSkipped = true;
        }

        // Loop through chunk
        for (let i = 0; i < chunk.length - 3; ) {
          if (chunk[i] === 0xff && (chunk[i + 1] & 0xe0) === 0xe0) {
            const frameLength = await Mp3FrameService.getFrameLength([
              chunk[i],
              chunk[i + 1],
              chunk[i + 2],
              chunk[i + 3],
            ]);
            if (frameLength > 0) {
              frameCount++;
              i += frameLength; // jump to next frame
              continue;
            }
          }
          i++;
        }

        // Keep last byte in case frame header is split
        leftover = chunk.subarray(chunk.length - 1);
      });

      stream.on('end', () => {
        logger.info(`Frame counting complete. Total frames: ${frameCount}`);
        cleanup();
        if (frameCount === 0)
          return reject(
            new ApiError(
              'Uploaded MP3 file does not contain any valid MP3 frames.',
              422,
            ),
          );
        resolve(frameCount);
      });

      stream.on('error', (err) => {
        logger.error('File read error:', err.message);
        cleanup();
        // err might be undefined, so default message
        const msg = err?.message ?? 'Unknown file read error';
        reject(new ApiError(`File read error: ${msg}`, 500));
      });
    });
  }
}
