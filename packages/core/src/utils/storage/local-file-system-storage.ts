import fs from 'node:fs/promises';
import path from 'node:path';

import type { UploadFile } from './types.js';

export const buildLocalFileSystemStorage = (
  basePath: string
): {
  uploadFile: UploadFile;
  downloadFile: (objectKey: string) => Promise<Uint8Array>;
  isFileExisted: (objectKey: string) => Promise<boolean>;
} => {
  const uploadFile: UploadFile = async (data, objectKey, { publicUrl } = {}) => {
    const filePath = path.join(basePath, objectKey);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, data);

    if (publicUrl) {
      return { url: `${publicUrl}/${objectKey}` };
    }

    return { url: `file://${filePath}` };
  };

  const downloadFile = async (objectKey: string) => {
    const filePath = path.join(basePath, objectKey);
    return fs.readFile(filePath);
  };

  const isFileExisted = async (objectKey: string) => {
    const filePath = path.join(basePath, objectKey);
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  };

  return { uploadFile, downloadFile, isFileExisted };
};
