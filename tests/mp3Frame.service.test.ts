import fs from 'fs';
import path from 'path';
import { Mp3FrameService } from '../src/services/mp3Frame.service';
import { ApiError } from '../src/types/errors';

// create test file fixtures
const testMp3Path = path.join(__dirname, 'fixtures', 'tiny.mp3');
const testNonAudioPath = path.join(__dirname, 'fixtures', 'tiny.txt');

// write files
beforeAll(() => {
  if (!fs.existsSync(testMp3Path)) {
    fs.writeFileSync(
      testMp3Path,
      Buffer.from([0xff, 0xfb, 0x90, 0x64, 0x00, 0x00, 0x00, 0x00]),
    );
  }
  if (!fs.existsSync(testNonAudioPath)) {
    fs.writeFileSync(testNonAudioPath, 'This is a test');
  }
});

// cleanup
afterAll(() => {
  if (fs.existsSync(testMp3Path)) fs.unlinkSync(testMp3Path);
  if (fs.existsSync(testNonAudioPath)) fs.unlinkSync(testNonAudioPath);
  const uploadsDir = path.join(__dirname, '../uploads');
  if (fs.existsSync(uploadsDir))
    fs.rmSync(uploadsDir, { recursive: true, force: true });
});

describe('Mp3FrameService', () => {
  it('counts MP3 frames correctly', async () => {
    const frameCount = await Mp3FrameService.count(testMp3Path);
    expect(frameCount).toBeGreaterThan(0);
  });

  it('throws an error when a non-MP3 file is provided', async () => {
    await expect(Mp3FrameService.count(testNonAudioPath)).rejects.toThrow(
      ApiError,
    );
  });

  it('throws an error if the file does not exist', async () => {
    const nonExistentFile = path.join(
      __dirname,
      'fixture',
      'does-not-exist.mp3',
    );
    await expect(Mp3FrameService.count(nonExistentFile)).rejects.toThrow(
      ApiError,
    );
  });
});
