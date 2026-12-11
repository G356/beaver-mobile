export const parsePrivatePeerId = (
  conversationId: string,
  currentUserId: string,
): string | null => {
  const parts = conversationId.split('_')
  if (parts.length < 3 || parts[0] !== 'private') {
    return null
  }
  const userId1 = parts[1]
  const userId2 = parts[2]
  if (userId1 === currentUserId) {
    return userId2
  }
  if (userId2 === currentUserId) {
    return userId1
  }
  return userId1
}

export const buildPrivateConversationId = (
  currentUserId: string,
  peerId: string,
): string => {
  const ids = [currentUserId, peerId].sort()
  return `private_${ids[0]}_${ids[1]}`
}

export const parseConversation = (conversationID: string, userId: string) => {
  const peer = parsePrivatePeerId(conversationID, userId)
  if (peer) {
    return peer
  }
  if (conversationID.includes('_')) {
    return conversationID.replace(/_/g, '').replace(userId, '').trim()
  }
  return conversationID
}

/**
 * 根据conversationId判断聊天类型
 * @param conversationId 会话ID
 * @returns 'single' | 'group'
 */
export const getChatType = (conversationId: string): 'single' | 'group' => {
  if (conversationId.startsWith('group_')) {
    return 'group'
  }
  if (conversationId.startsWith('circle_')) {
    return 'group'
  }
  if (conversationId.startsWith('private_')) {
    return 'single'
  }
  return 'single'
}
