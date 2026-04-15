import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { buildLocalFileSystemStorage } from './local-file-system-storage.js';

const { jest } = import.meta;

describe('buildLocalFileSystemStorage', () => {
  const basePath = path.join(os.tmpdir(), `logto-test-${Date.now()}`);
  const storage = buildLocalFileSystemStorage(basePath);

  afterAll(async () => {
    await fs.rm(basePath, { recursive: true, force: true });
  });

  describe('uploadFile', () => {
    it('should write file to disk', async () => {
      const data = Buffer.from('hello');
      await storage.uploadFile(data, 'test.txt');

      const content = await fs.readFile(path.join(basePath, 'test.txt'));
      expect(content.toString()).toBe('hello');
    });

    it('should create intermediate directories for nested object keys', async () => {
      const data = Buffer.from('nested');
      await storage.uploadFile(data, 'a/b/c/file.txt');

      const content = await fs.readFile(path.join(basePath, 'a/b/c/file.txt'));
      expect(content.toString()).toBe('nested');
    });

    it('should return url with publicUrl when provided', async () => {
      const data = Buffer.from('public');
      const result = await storage.uploadFile(data, 'pub.txt', {
        publicUrl: 'https://cdn.example.com',
      });

      expect(result.url).toBe('https://cdn.example.com/pub.txt');
    });

    it('should return file:// url when no publicUrl is provided', async () => {
      const data = Buffer.from('local');
      const result = await storage.uploadFile(data, 'local.txt');

      expect(result.url).toBe(`file://${path.join(basePath, 'local.txt')}`);
    });
  });

  describe('downloadFile', () => {
    it('should return file content as Buffer', async () => {
      const data = Buffer.from('download-me');
      await storage.uploadFile(data, 'download.txt');

      const content = await storage.downloadFile('download.txt');
      expect(Buffer.isBuffer(content)).toBe(true);
      expect(content.toString()).toBe('download-me');
    });
  });

  describe('isFileExisted', () => {
    it('should return true for an existing file', async () => {
      await storage.uploadFile(Buffer.from('exists'), 'exists.txt');

      await expect(storage.isFileExisted('exists.txt')).resolves.toBe(true);
    });

    it('should return false for a non-existent file', async () => {
      await expect(storage.isFileExisted('no-such-file.txt')).resolves.toBe(false);
    });
  });
});
