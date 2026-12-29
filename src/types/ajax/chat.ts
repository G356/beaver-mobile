// 文本消息
export interface ITextMsg {
  content: string;
}

// 文件消息
export interface IFileMsg {
  fileUrl: string;
  fileName?: string;
  size?: number;
  mimeType?: string;
}

// 语音消息
export interface IVoiceMsg {
  fileUrl: string;
  duration: number;
  size?: number;
}

// 视频消息
export interface IVideoMsg {
  fileUrl: string;
  width: number;
  height: number;
  duration: number;
  thumbnailUrl?: string;
  size?: number;
}

// 图片消息
export interface IImageMsg {
  fileUrl: string;
  width: number;
  height: number;
}

// 表情消息
export interface IEmojiMsg {
  fileUrl: string;
  emojiId: number | string;
  packageId: number | string;
}

// 回复消息
export interface IReplyMsg {
  replyToMessageId: string;
  replyToContent: string;
  replyToSender: string;
  originMsg?: Record<string, unknown>;
  replyMsg?: IMsg;
}

export interface INotificationMsg {
  type: number;
  actors: string[];
}

export interface IForwardMsg {
  title: string;
  recordId: string;
  count: number;
}

export interface ICallMsg {
  roomId?: string;
  callType?: number;
  status?: number;
  duration?: number;
}

export interface IMarkdownMsg {
  title?: string;
  content: string;
}

export interface IAudioFileMsg {
  fileName?: string;
  fileUrl?: string;
  size?: number;
  duration?: number;
}

export interface ICardMsg {
  cardType: number;
  id: string;
  expireAt?: number;
  inviteToken?: string;
}

// 消息
export interface IMsg {
  type: number;
  /** 群消息里 @ 到的用户 ID（服务端校验后落库） */
  atUserIds?: string[];
  /** 群消息里 @全体成员（仅群主/管理员可发，由服务端校验） */
  atAll?: boolean;
  textMsg?: ITextMsg;
  imageMsg?: IImageMsg;
  videoMsg?: IVideoMsg;
  fileMsg?: IFileMsg;
  voiceMsg?: IVoiceMsg;
  emojiMsg?: IEmojiMsg;
  replyMsg?: IReplyMsg;
  notificationMsg?: INotificationMsg;
  forwardMsg?: IForwardMsg;
  callMsg?: ICallMsg;
  markdownMsg?: IMarkdownMsg;
  audioFileMsg?: IAudioFileMsg;
  cardMsg?: ICardMsg;
  linkMsg?: { title?: string; url?: string; description?: string; desc?: string };
  cloudDocMsg?: { title?: string; content?: string };
}

/** 输入框里已选中的 @ 目标；发送时按 @昵称 token 是否仍在文本中过滤 */
export interface IChatMentionTarget {
  name: string;
  userId?: string;
  atAll?: boolean;
}

/** 随消息发送的 @ 提及元数据（对齐桌面端 / 服务端 msg.atUserIds / msg.atAll） */
export interface IChatMentionPayload {
  atUserIds?: string[];
  atAll?: boolean;
}

// 发送消息请求
export interface ISendMsgReq {
  conversationId: string;
  messageId: string;
  msg: IMsg;
}

// 会话信息请求
export interface IConversationInfoReq {
  conversationId: string;
}

// 最近聊天列表请求
export interface IRecentChatListReq {
  page?: number;
  limit?: number;
}

// 会话信息响应
export interface IConversationInfoRes {
  fileName: string;
  nickname: string;
  msg_preview: string;
  update_at: string;
  is_top: boolean;
  conversationId: string;
  chatType: number;
  unreadCount?: number;
}

// 最近聊天列表响应
export interface IRecentChatListRes {
  count: number;
  list: IConversationInfoRes[];
}

// 发送者信息
export interface ISender {
  userId: string;
  fileName: string;
  nickname: string;
}

// 发送消息响应
export interface ISendMsgRes {
  id: number;
  messageId: string;
  conversationId: string;
  msg: IMsg;
  sender: ISender;
  create_at: string;
  msgPreview: string;
  status: number;
}

// 聊天记录请求
export interface IChatHistoryReq {
  conversationId: string;
  page?: number;
  limit?: number;
}

// 消息
/** 本地发送状态：0 发送中 1 已发送 2 失败 */
export type IMessageLocalStatus = 0 | 1 | 2;

/** 服务端消息状态：1 正常 2 已撤回 3 已编辑 */
export type IMessageServerStatus = 1 | 2 | 3;

export interface IMessage {
  id: number;
  messageId: string;
  conversationId: string;
  msg: IMsg;
  sender: ISender;
  create_at: string;
  status: IMessageLocalStatus;
  serverMsgStatus?: IMessageServerStatus;
  msgPreview?: string;
}

// 聊天记录响应
export interface IChatHistoryRes {
  count: number;
  list: IMessage[];
}

// 删除最近聊天请求
export interface IDeleteRecentReq {
  conversationId: string;
}

// 删除最近聊天响应
export interface IDeleteRecentRes {}

// 置顶聊天请求
export interface IPinnedChatReq {
  conversationId: string;
  isPinned: boolean;
}

// 置顶聊天响应
export interface IPinnedChatRes {}

export interface IMuteChatReq {
  conversationId: string
  isMuted: boolean
}

export interface IMuteChatRes {}

// 编辑消息请求
export interface IEditMessageReq {
  messageId: string;
  content: string;
}

// 编辑消息响应
export interface IEditMessageRes {
  id: number;
  messageId: string;
  content: string;
  editTime: string;
}

// 撤回消息请求
export interface IRecallMessageReq {
  messageId: string;
}

// 撤回消息响应
export interface IRecallMessageRes {
  id: number;
  messageId: string;
  recallTime: string;
}

// 转发消息请求
export interface IForwardMessageReq {
  messageId: string;
  targetId: string;
  forwardType: number;
}

// 转发消息响应
export interface IForwardMessageRes {
  id: number;
  messageId: string;
  forwardTime: string;
}

// 兼容旧版本的接口名称
export interface IRecentChatRes extends IRecentChatListRes {}
export interface IChatInfo extends IConversationInfoRes {}