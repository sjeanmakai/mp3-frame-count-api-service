import request from 'supertest';
import fs from 'fs';
import path from 'path';
import { app } from '../src/app';

// create test file fixtures
const testMp3Path = path.join(__dirname, 'fixtures', 'minimal.mp3');
const testNoFramesMp3Path = path.join(__dirname, 'fixtures', 'no-frames.mp3');
const testNonAudioPath = path.join(__dirname, 'fixtures', 'not-audio.txt');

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
  if (!fs.existsSync(testNoFramesMp3Path)) {
    fs.writeFileSync(testNoFramesMp3Path, Buffer.from([]));
  }
});

// cleanup
afterAll(() => {
  if (fs.existsSync(testMp3Path)) fs.unlinkSync(testMp3Path);
  if (fs.existsSync(testNonAudioPath)) fs.unlinkSync(testNonAudioPath);
  if (fs.existsSync(testNoFramesMp3Path)) fs.unlinkSync(testNoFramesMp3Path);
  const uploadsDir = path.join(__dirname, '../uploads');
  if (fs.existsSync(uploadsDir))
    fs.rmSync(uploadsDir, { recursive: true, force: true });
});

describe('POST /file-upload', () => {
  it('returns a 201 and a frameCount for valid MP3', async () => {
    const res = await request(app)
      .post('/file-upload')
      .attach('file', testMp3Path);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('frameCount');
    expect(typeof res.body.frameCount).toBe('number');
    expect(res.body.frameCount).toBeGreaterThan(0);
  });

  it('returns 415 for non audio file (text)', async () => {
    const res = await request(app)
      .post('/file-upload')
      .attach('file', testNonAudioPath);

    expect(res.status).toBe(415);
    expect(res.body.error).toBe('Invalid file type. Please upload an MP3.');
  });

  it('returns 422 for mp3 file with no frames', async () => {
    const res = await request(app)
      .post('/file-upload')
      .attach('file', testNoFramesMp3Path);

    expect(res.status).toBe(422);
    expect(res.body.error).toBe(
      'Uploaded MP3 file does not contain any valid MP3 frames.',
    );
  });

  it('returns 400 if no file uploaded', async () => {
    const res = await request(app).post('/file-upload');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe(
      'No file uploaded. Please provide an MP3 file.',
    );
  });
});
