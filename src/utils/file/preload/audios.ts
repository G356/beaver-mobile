/**
 * 音频缓存模块
 */

import { previewOnlineFileApi } from '@/api/file';
import { getPlatform } from '@/common/config/header';
import { downloadFile } from '@/utils/file/download';

// 音频缓存映射
const audioCache = new Map<string, string>();

// 文件获取Promise映射 - 防止重复下载/预加载
const filePromises = new Map<string, Promise<string>>();

/**
 * 获取音频（主要接口）
 */
export async function getAudio(fileName: string): Promise<string> {
  const platform = getPlatform();
  
  // 检查缓存
  if (audioCache.has(fileName)) {
    const cachedPath = audioCache.get(fileName)!;
    console.log('发现音频缓存:', fileName, '->', cachedPath);
    return cachedPath;
  }
  
  // 检查是否正在获取中
  if (filePromises.has(fileName)) {
    console.log('音频正在获取中，等待完成:', fileName);
    return await filePromises.get(fileName)!;
  }
  
  // 创建获取Promise
  const getPromise = (async () => {
    try {
      if (platform === 'h5') {
        // H5环境：直接返回URL
        const url = previewOnlineFileApi(fileName);
        audioCache.set(fileName, url);
        return url;
      } else {
        // 小程序：获取在线地址
        const localPath = await downloadFile(fileName);
        audioCache.set(fileName, localPath);
        return localPath;
      }
    } catch (error) {
      console.error('获取音频失败:', error);
      return previewOnlineFileApi(fileName);
    }
  })();
  
  // 保存Promise
  filePromises.set(fileName, getPromise);
  
  try {
    const result = await getPromise;
    return result;
  } finally {
    // 清理Promise
    filePromises.delete(fileName);
  }
}

/**
 * 预加载音频（同步等待完成）
 */
export async function preloadAudio(fileName: string): Promise<void> {
  // 如果已经缓存，直接返回
  if (audioCache.has(fileName)) {
    return;
  }
  
  // 如果正在获取中，等待完成
  if (filePromises.has(fileName)) {
    await filePromises.get(fileName)!;
    return;
  }
  
  const platform = getPlatform();
  
  if (platform === 'h5') {
    // H5环境：通过创建audio元素预加载到浏览器缓存
    const audioUrl = previewOnlineFileApi(fileName);
    await new Promise<void>((resolve, reject) => {
      const audio = document.createElement('audio');
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => {
        audioCache.set(fileName, audioUrl); // 存储URL表示已缓存
        resolve();
      };
      audio.onerror = () => {
        console.error('预加载音频失败:', fileName);
        reject(new Error(`预加载音频失败: ${fileName}`));
      };
      audio.src = audioUrl;
    });
  } else {
    // 小程序：等待获取完成
    await getAudio(fileName);
  }
}

/**
 * 通过fileName读取本地音频文件
 */
export function getLocalAudioPath(fileName: string): string | null {
  const platform = getPlatform();
  
  // H5：没有本地沙箱路径
  if (platform === 'h5') {
    return null;
  }
  
  // 小程序：返回缓存地址
  return audioCache.get(fileName) || null;
}

/**
 * 检查音频是否已缓存到本地
 */
export function isAudioCached(fileName: string): boolean {
  // 缓存中记录的是在线 URL（H5 / 小程序一致），命中即视为已缓存
  return audioCache.has(fileName);
}

/**
 * 清除指定文件的缓存
 */
export function clearAudioCache(fileName: string): void {
  audioCache.delete(fileName);
}

/**
 * 清除所有音频缓存
 */
export function clearAllAudioCache(): void {
  audioCache.clear();
} 