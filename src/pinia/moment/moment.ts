import { defineStore } from 'pinia';
import { getMomentInfoApi, getMomentsListApi } from '@/api/moment';
import type { IMomentModel } from '@/types/store/moment';
import { preloadFiles } from '@/utils/file/cache';
import Logger from '@/utils/logger/logger';

const normalizeMomentItem = (raw: Record<string, unknown>): IMomentModel => {
  const id = raw.id
  const numericId = typeof id === 'number' ? id : Number(id)
  const files = Array.isArray(raw.files)
    ? raw.files.map((f: Record<string, string>) => ({
        fileName: f.fileKey || f.fileName || '',
      }))
    : []
  return {
    id: Number.isFinite(numericId) ? numericId : 0,
    userId: String(raw.userId ?? ''),
    userName: String(raw.userName ?? ''),
    fileName: String(raw.avatar ?? raw.fileName ?? ''),
    content: String(raw.content ?? ''),
    files,
    comments: Array.isArray(raw.comments) ? raw.comments : [],
    likes: Array.isArray(raw.likes) ? raw.likes : [],
    createdAt: String(raw.createdAt ?? ''),
  }
}

/**
 * @description: 朋友圈管理
 */
export const useMomentStore = defineStore('momentStore', {
  state: (): {
    momentList: IMomentModel[],
    momentMapInfo: Map<string, IMomentModel>,
  } => ({
    /**
     * @description: 动态列表
     */
    momentList: [],
    /**
     * @description: 动态信息映射
     */
    momentMapInfo: new Map<string, IMomentModel>(),
  }),
  getters: {
    /**
     * @description: 根据ID获取动态信息
     * @param {string} id - 动态id
     * @returns {IMomentModel} 返回动态信息
     */
    getMomentInfoById: (state) => {
      return (id: string): IMomentModel | undefined => {
        return state.momentMapInfo.get(id);
      };
    },
  },
  actions: {
    reset() {
      this.momentList = [];
      this.momentMapInfo.clear();
    },

    async updateMomentInfo(momentId: string) {
      const logger = new Logger('朋友圈管理');
      try {
        const res = await getMomentInfoApi({ momentId });
        if (res.code === 0) {
          const payload = (res.result as { moment?: Record<string, unknown> }).moment ?? res.result
          const momentInfo = normalizeMomentItem(payload as Record<string, unknown>);
          const index = this.momentList.findIndex(
            item => item.id.toString() === momentId
          );
          
          if (index !== -1) {
            this.momentList[index] = momentInfo;
          } else {
            this.momentList.push(momentInfo);
          }
          
          // 更新动态信息映射
          this.momentMapInfo.set(momentId, momentInfo);
          return momentInfo;
        }
      } catch (error) {
        logger.error({
          text: '更新朋友圈信息失败',
          data: {
            error: error instanceof Error ? error.message : String(error),
            momentId
          }
        });
        console.error('Failed to update moment info:', error);
        throw error;
      }
    },

    /**
     * @description: 预加载朋友圈图片
     */
    async preloadMomentImages() {
      const logger = new Logger('朋友圈管理');
      try {
        const fileNames = this.momentList
          .filter(moment => moment.fileName)
          .map(moment => moment.fileName!);
        
        if (fileNames.length > 0) {
          console.log('预加载朋友圈图片:', fileNames.length, '张');
          await preloadFiles(fileNames);
        }
      } catch (error) {
        logger.error({
          text: '预加载朋友圈图片失败',
          data: {
            error: error instanceof Error ? error.message : String(error),
            count: this.momentList.length
          }
        });
        console.error('预加载朋友圈图片失败:', error);
      }
    },

    async initMomentApi() {
      const logger = new Logger('朋友圈管理');
      try {
        const res = await getMomentsListApi({
          page: 1,
          limit: 1000,
        });
        if (res.code === 0) {
          const list = res.result.list || []
          this.momentList = list.map((item) =>
            normalizeMomentItem(item as unknown as Record<string, unknown>),
          )
          
          // 初始化动态信息映射
          this.momentList.forEach(moment => {
            this.momentMapInfo.set(moment.id.toString(), moment);
          });
          
          // 预加载朋友圈图片
          await this.preloadMomentImages();
        }
      } catch (error) {
        logger.error({
          text: '初始化朋友圈列表失败',
          data: {
            error: error instanceof Error ? error.message : String(error)
          }
        });
        console.error('Failed to initialize moment list:', error);
        throw error;
      }
    },
  },
});