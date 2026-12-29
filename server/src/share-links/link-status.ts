export type LinkStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'USED_UP';

type LinkLimits = {
  cancelledAt: Date | null;
  expiresAt: Date;
  downloadsUsed: number;
  maxDownloads: number;
};

/** Worked out each time from the link itself. A saved status could be out of date. */
export function getLinkStatus(link: LinkLimits, now = new Date()): LinkStatus {
  if (link.cancelledAt) {
    return 'CANCELLED';
  }
  if (link.downloadsUsed >= link.maxDownloads) {
    return 'USED_UP';
  }
  return link.expiresAt <= now ? 'EXPIRED' : 'ACTIVE';
}
