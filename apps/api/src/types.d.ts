declare global {
  namespace Express {
    interface Request {
      sandbox?: { id: string; lastSeenAt: Date }
      user?: { id: number; email: string; name: string; verified: boolean; role: 'member' | 'admin' | 'partner'; channelId: number | null }
    }
  }
}
export {}
