/**
 * 通用下载工具模块
 *
 * 本仓库仅发行 H5 / 小程序，两端都没有 App 的本地文件沙箱路径，
 * 统一返回在线文件 URL，供上层缓存层直接使用。
 */

import { previewOnlineFileApi } from '@/api/file';

/**
 * 获取文件地址（H5 / 小程序一致，均返回在线 URL）
 */
export async function downloadFile(fileName: string): Promise<string> {
  return previewOnlineFileApi(fileName);
}
