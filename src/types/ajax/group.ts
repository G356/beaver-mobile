// 群组创建请求
export interface IGroupCreateReq {
  /**
   * @description: 群组名称，可选
   */
  name?: string;
  /**
   * @description: 初始成员ID列表，可选
   */
  userIdList?: string[];
}

// 群组创建响应
export interface IGroupCreateRes {
  /**
   * @description: 创建的群组ID
   */
  groupId: string;
}

// 群组删除请求
export interface IGroupDeleteReq {
  /**
   * @description: 要删除的群组ID
   */
  groupId: string;
}

// 群组删除响应
export interface IGroupDeleteRes {}

// 移除群成员请求
export interface IGroupMemberRemoveReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 要移除的成员ID列表
   */
  memberIds: string[];
}

// 移除群成员响应
export interface IGroupMemberRemoveRes {}

// 添加群成员请求
export interface IGroupMemberAddReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 要添加的成员ID列表
   */
  userIds: string[];
}

// 添加群成员响应
export interface IGroupMemberAddRes {}

// 我的群组请求
export interface IGroupMineReq {
  /**
   * @description: 页码，可选，默认1
   */
  page?: number;
  /**
   * @description: 每页数量，可选，默认20
   */
  limit?: number;
}

// 群组信息（与服务端 GroupInfoRes 字段一致，字段名以服务端为准）
export interface IGroupInfo {
  /**
   * @description: 群组名称
   */
  title: string;
  /**
   * @description: 群组头像文件ID
   */
  avatar: string;
  /**
   * @description: 成员数量
   */
  memberCount: number;
  /**
   * @description: 会话ID
   */
  conversationId: string;
}

// 我的群组响应
export interface IGroupMineRes {
  /**
   * @description: 群组列表
   */
  list: IGroupInfo[];
  /**
   * @description: 总数
   */
  count: number;
}

// 更新群组信息请求
export interface IUpdateGroupInfoReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 新群名称，可选
   */
  title?: string;
  /**
   * @description: 新群头像文件ID，可选
   */
  avatar?: string;
  /**
   * @description: 新群公告，可选
   */
  notice?: string;
  /**
   * @description: 加入方式：0自由加入 1需要验证 2不允许加入
   */
  joinType?: number;
}

// 更新群组信息响应
export interface IUpdateGroupInfoRes {}

// 群成员列表请求
export interface IGroupMemberListReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 页码，可选，默认1
   */
  page?: number;
  /**
   * @description: 每页数量，可选，默认20
   */
  limit?: number;
}

// 群成员信息
export interface IGroupMember {
  /**
   * @description: 成员用户ID
   */
  userId: string;
  /**
   * @description: 成员昵称
   */
  nickname: string;
  /**
   * @description: 成员头像文件ID
   */
  fileName: string;
  /**
   * @description: 成员角色：1群主 2管理员 3普通成员
   */
  role: number;
  /**
   * @description: 成员状态（1 正常）
   */
  status?: number;
  /**
   * @description: 用户类型（1 普通用户 2 bot 3 robot）
   */
  userType?: number;
  /**
   * @description: 加入时间
   */
  joinTime: string;
}

// 群成员列表响应
export interface IGroupMemberListRes {
  /**
   * @description: 成员列表
   */
  list: IGroupMember[];
  /**
   * @description: 总数
   */
  count: number;
}

// 更新成员角色请求
export interface IUpdateMemberRoleReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 目标成员ID
   */
  memberId: string;
  /**
   * @description: 新角色：0普通成员 1管理员
   */
  role: number;
}

// 更新成员角色响应
export interface IUpdateMemberRoleRes {}

// 群公告请求
export interface IGroupAnnouncementReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 公告内容
   */
  announcement: string;
}

// 群公告响应
export interface IGroupAnnouncementRes {}

// 群邀请请求
export interface IGroupInviteReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 被邀请的用户ID列表
   */
  userList: string[];
  /**
   * @description: 邀请消息，可选
   */
  message?: string;
}

// 群邀请响应
export interface IGroupInviteRes {}

// 加入群组请求
export interface IGroupJoinReq {
  groupId?: string;
  message?: string;
  inviteCode?: string;
}

// 加入群组响应
export interface IGroupJoinRes {
  version?: number;
  status?: number;
  groupId?: string;
}

export interface IResolveGroupInviteReq {
  code: string;
}

export interface IResolveGroupInviteRes {
  code: string;
  groupId: string;
  title: string;
  avatar: string;
  notice: string;
  memberCount: number;
  joinType: number;
  valid: boolean;
  alreadyJoined: boolean;
}

export interface IGroupJoinRequestListReq {
  page?: number
  limit?: number
}

export interface IGroupJoinRequestItem {
  requestId: number
  groupId: string
  groupName: string
  applicantId: string
  applicantName: string
  applicantAvatar: string
  message: string
  status: number
  createdAt: number
  version: number
}

export interface IGroupJoinRequestListRes {
  list: IGroupJoinRequestItem[]
  count: number
}

export interface IGroupJoinRequestHandleReq {
  requestId: number;
  status: number;
}

export interface IGroupJoinRequestHandleRes {
  version: number;
}

// 群组设置请求
export interface IGroupSettingsReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 是否全员禁言
   */
  muteAll?: boolean;
  /**
   * @description: 加群验证：0无需验证 1需要验证 2不允许加入
   */
  joinAuth?: number;
  /**
   * @description: 是否允许成员邀请他人
   */
  memberInvite?: boolean;
  /**
   * @description: 是否允许成员管理群组
   */
  memberAuth?: boolean;
}

// 群组设置响应
export interface IGroupSettingsRes {}

// 群禁言请求
export interface IGroupMuteReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 目标成员ID
   */
  memberId: string;
  /**
   * @description: 禁言时长(分钟)，0表示解除禁言
   */
  duration: number;
}

// 群禁言响应
export interface IGroupMuteRes {}

// 群成员退出请求
export interface IGroupQuitReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
}

// 群成员退出响应
export interface IGroupQuitRes {}

// 转让群主请求
export interface ITransferOwnerReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 新群主ID
   */
  newOwnerId: string;
}

// 转让群主响应
export interface ITransferOwnerRes {}

// 群成员禁言列表请求
export interface IGroupMuteListReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 页码，可选，默认1
   */
  page?: number;
  /**
   * @description: 每页数量，可选，默认20
   */
  limit?: number;
}

// 群成员禁言列表响应
export interface IGroupMuteListRes {
  /**
   * @description: 被禁言的成员列表
   */
  list: IGroupMember[];
  /**
   * @description: 总数
   */
  count: number;
}

// 修改群内显示名称请求
export interface IUpdateDisplayNameReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 新的群内显示名称
   */
  displayName: string;
}

// 修改群内显示名称响应
export interface IUpdateDisplayNameRes {}

// 群组信息请求
export interface IGroupInfoReq {
  /**
   * @description: 群组ID
   */
  groupId: string;
}

// 群组信息响应（与服务端 GroupInfoRes 一致）
export interface IGroupInfoRes {
  /**
   * @description: 群组ID
   */
  groupId: string;
  /**
   * @description: 群组名称
   */
  title: string;
  /**
   * @description: 群组头像文件ID
   */
  avatar: string;
  /**
   * @description: 成员数量
   */
  memberCount: number;
  /**
   * @description: 会话ID
   */
  conversationId: string;
  creatorId: string;
  notice: string;
  joinType: number;
  status: number;
  createdAt: number;
  updatedAt: number;
  version: number;
  inviteUrl?: string;
}