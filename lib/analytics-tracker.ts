// Analytics tracking utility with proper deduplication
// Industry-standard approach: Session-based tracking to prevent double-counting

import { apiClient } from './api';

class AnalyticsTracker {
  private trackedViews: Set<string> = new Set();
  private trackedEngagements: Set<string> = new Set();
  private sessionId: string;

  constructor() {
    // Generate or retrieve session ID from sessionStorage (clears on browser close)
    if (typeof window !== 'undefined') {
      let sessionId = sessionStorage.getItem('analytics-session-id');
      if (!sessionId) {
        sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        sessionStorage.setItem('analytics-session-id', sessionId);
      }
      this.sessionId = sessionId;
    } else {
      this.sessionId = 'server';
    }
  }

  /**
   * Track a page view (only once per session per changelog)
   */
  trackView(projectId: string, changelogId: string): void {
    const key = `view-${changelogId}`;
    
    // Check if already tracked in this session
    if (this.trackedViews.has(key)) {
      console.log('View already tracked for this session:', changelogId);
      return;
    }

    // Mark as tracked
    this.trackedViews.add(key);
    
    // Track to backend (async, non-blocking)
    apiClient.trackEvent(projectId, 'view', changelogId).catch(err => {
      console.error('Failed to track view:', err);
      // Remove from tracked set on failure so it can be retried
      this.trackedViews.delete(key);
    });

    console.log('✅ View tracked:', changelogId);
  }

  /**
   * Track engagement (only once per session per changelog)
   */
  trackEngagement(projectId: string, changelogId: string, source: 'scroll' | 'share' | 'interaction'): void {
    const key = `engagement-${changelogId}`;
    
    // Check if already tracked in this session
    if (this.trackedEngagements.has(key)) {
      console.log('Engagement already tracked for this session:', changelogId);
      return;
    }

    // Mark as tracked
    this.trackedEngagements.add(key);
    
    // Track to backend (async, non-blocking)
    apiClient.trackEvent(projectId, 'engagement', changelogId).catch(err => {
      console.error('Failed to track engagement:', err);
      // Remove from tracked set on failure so it can be retried
      this.trackedEngagements.delete(key);
    });

    console.log(`✅ Engagement tracked (${source}):`, changelogId);
  }

  /**
   * Check if view was already tracked
   */
  isViewTracked(changelogId: string): boolean {
    return this.trackedViews.has(`view-${changelogId}`);
  }

  /**
   * Check if engagement was already tracked
   */
  isEngagementTracked(changelogId: string): boolean {
    return this.trackedEngagements.has(`engagement-${changelogId}`);
  }

  /**
   * Reset session (useful for testing)
   */
  resetSession(): void {
    this.trackedViews.clear();
    this.trackedEngagements.clear();
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('analytics-session-id');
      const newSessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('analytics-session-id', newSessionId);
      this.sessionId = newSessionId;
    }
    console.log('Analytics session reset');
  }
}

// Export singleton instance
export const analyticsTracker = new AnalyticsTracker();

