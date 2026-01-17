import { UserRole, Page } from './types';

/**
 * Comprehensive Role Permission System
 * Defines what each role can VIEW, INTERACT with, and what they see as LOCKED
 */

export type Permission = 'VIEW' | 'INTERACT' | 'LOCKED' | 'HIDDEN';

export interface ComponentPermission {
  view: boolean;
  interact: boolean;
  showLocked: boolean;
  hidden: boolean;
}

export interface RolePermissions {
  pages: Record<Page, Permission>;
  components: {
    dashboard: {
      charts: Permission;
      confidence: Permission;
      graphs: Permission;
      models: Permission;
      alerts: Permission;
      terminal: Permission;
    };
    liveStream: {
      view: Permission;
      startStop: Permission;
      controls: Permission;
      cameraFeed: Permission;
    };
    mediaUpload: {
      imageUpload: Permission;
      videoUpload: Permission;
      analysis: Permission;
      confidence: Permission;
      timeline: Permission;
      insights: Permission;
      finalVerdict: Permission;
    };
    alerts: {
      view: Permission;
      acknowledge: Permission;
      manage: Permission;
      smsAlert: Permission;
    };
    settings: {
      view: Permission;
      changeThresholds: Permission;
      changeThemes: Permission;
      manageRoles: Permission;
      systemConfig: Permission;
    };
    analytics: {
      view: Permission;
      export: Permission;
    };
  };
}

const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  [UserRole.PUBLIC]: {
    pages: {
      [Page.LANDING]: 'VIEW',
      [Page.AUTH]: 'VIEW',
      [Page.DASHBOARD]: 'VIEW', // Limited dashboard
      [Page.ABOUT]: 'VIEW',
      [Page.MEDIA_UPLOAD]: 'VIEW', // Image only
      [Page.LIVE_STREAM]: 'HIDDEN',
      [Page.AI_INSIGHTS]: 'HIDDEN',
      [Page.ALERTS]: 'HIDDEN',
      [Page.ANALYTICS]: 'HIDDEN',
      [Page.SETTINGS]: 'HIDDEN',
    },
    components: {
      dashboard: {
        charts: 'HIDDEN',
        confidence: 'HIDDEN',
        graphs: 'HIDDEN',
        models: 'HIDDEN',
        alerts: 'HIDDEN',
        terminal: 'HIDDEN',
      },
      liveStream: {
        view: 'HIDDEN',
        startStop: 'HIDDEN',
        controls: 'HIDDEN',
        cameraFeed: 'HIDDEN',
      },
      mediaUpload: {
        imageUpload: 'INTERACT',
        videoUpload: 'LOCKED',
        analysis: 'LOCKED',
        confidence: 'HIDDEN',
        timeline: 'HIDDEN',
        insights: 'HIDDEN',
        finalVerdict: 'VIEW', // Only final verdict visible
      },
      alerts: {
        view: 'HIDDEN',
        acknowledge: 'HIDDEN',
        manage: 'HIDDEN',
        smsAlert: 'HIDDEN',
      },
      settings: {
        view: 'HIDDEN',
        changeThresholds: 'HIDDEN',
        changeThemes: 'HIDDEN',
        manageRoles: 'HIDDEN',
        systemConfig: 'HIDDEN',
      },
      analytics: {
        view: 'HIDDEN',
        export: 'HIDDEN',
      },
    },
  },
  [UserRole.ANALYST]: {
    pages: {
      [Page.LANDING]: 'VIEW',
      [Page.AUTH]: 'VIEW',
      [Page.DASHBOARD]: 'VIEW', // Read-only
      [Page.ABOUT]: 'VIEW',
      [Page.MEDIA_UPLOAD]: 'VIEW',
      [Page.AI_INSIGHTS]: 'VIEW',
      [Page.ANALYTICS]: 'VIEW',
      [Page.LIVE_STREAM]: 'VIEW', // View only, no controls
      [Page.ALERTS]: 'VIEW', // View only
      [Page.SETTINGS]: 'HIDDEN',
    },
    components: {
      dashboard: {
        charts: 'VIEW',
        confidence: 'VIEW',
        graphs: 'VIEW',
        models: 'VIEW',
        alerts: 'VIEW',
        terminal: 'VIEW',
      },
      liveStream: {
        view: 'VIEW',
        startStop: 'LOCKED',
        controls: 'LOCKED',
        cameraFeed: 'VIEW',
      },
      mediaUpload: {
        imageUpload: 'INTERACT',
        videoUpload: 'INTERACT',
        analysis: 'INTERACT',
        confidence: 'VIEW',
        timeline: 'VIEW',
        insights: 'VIEW',
        finalVerdict: 'VIEW',
      },
      alerts: {
        view: 'VIEW',
        acknowledge: 'LOCKED',
        manage: 'LOCKED',
        smsAlert: 'LOCKED',
      },
      settings: {
        view: 'HIDDEN',
        changeThresholds: 'HIDDEN',
        changeThemes: 'HIDDEN',
        manageRoles: 'HIDDEN',
        systemConfig: 'HIDDEN',
      },
      analytics: {
        view: 'VIEW',
        export: 'LOCKED',
      },
    },
  },
  [UserRole.OPERATOR]: {
    pages: {
      [Page.LANDING]: 'VIEW',
      [Page.AUTH]: 'VIEW',
      [Page.DASHBOARD]: 'VIEW',
      [Page.ABOUT]: 'VIEW',
      [Page.MEDIA_UPLOAD]: 'VIEW',
      [Page.LIVE_STREAM]: 'VIEW',
      [Page.ALERTS]: 'VIEW',
      [Page.AI_INSIGHTS]: 'VIEW',
      [Page.ANALYTICS]: 'VIEW',
      [Page.SETTINGS]: 'VIEW', // Can view but limited
    },
    components: {
      dashboard: {
        charts: 'VIEW',
        confidence: 'VIEW',
        graphs: 'VIEW',
        models: 'VIEW',
        alerts: 'VIEW',
        terminal: 'VIEW',
      },
      liveStream: {
        view: 'VIEW',
        startStop: 'INTERACT',
        controls: 'INTERACT',
        cameraFeed: 'VIEW',
      },
      mediaUpload: {
        imageUpload: 'INTERACT',
        videoUpload: 'INTERACT',
        analysis: 'INTERACT',
        confidence: 'VIEW',
        timeline: 'VIEW',
        insights: 'VIEW',
        finalVerdict: 'VIEW',
      },
      alerts: {
        view: 'VIEW',
        acknowledge: 'INTERACT',
        manage: 'INTERACT',
        smsAlert: 'INTERACT',
      },
      settings: {
        view: 'VIEW',
        changeThresholds: 'LOCKED',
        changeThemes: 'INTERACT',
        manageRoles: 'LOCKED',
        systemConfig: 'LOCKED',
      },
      analytics: {
        view: 'VIEW',
        export: 'INTERACT',
      },
    },
  },
  [UserRole.ADMIN]: {
    pages: {
      [Page.LANDING]: 'VIEW',
      [Page.AUTH]: 'VIEW',
      [Page.DASHBOARD]: 'VIEW',
      [Page.ABOUT]: 'VIEW',
      [Page.MEDIA_UPLOAD]: 'VIEW',
      [Page.LIVE_STREAM]: 'VIEW',
      [Page.AI_INSIGHTS]: 'VIEW',
      [Page.ALERTS]: 'VIEW',
      [Page.ANALYTICS]: 'VIEW',
      [Page.SETTINGS]: 'VIEW',
    },
    components: {
      dashboard: {
        charts: 'INTERACT',
        confidence: 'INTERACT',
        graphs: 'INTERACT',
        models: 'INTERACT',
        alerts: 'INTERACT',
        terminal: 'INTERACT',
      },
      liveStream: {
        view: 'INTERACT',
        startStop: 'INTERACT',
        controls: 'INTERACT',
        cameraFeed: 'INTERACT',
      },
      mediaUpload: {
        imageUpload: 'INTERACT',
        videoUpload: 'INTERACT',
        analysis: 'INTERACT',
        confidence: 'INTERACT',
        timeline: 'INTERACT',
        insights: 'INTERACT',
        finalVerdict: 'INTERACT',
      },
      alerts: {
        view: 'INTERACT',
        acknowledge: 'INTERACT',
        manage: 'INTERACT',
        smsAlert: 'INTERACT',
      },
      settings: {
        view: 'INTERACT',
        changeThresholds: 'INTERACT',
        changeThemes: 'INTERACT',
        manageRoles: 'INTERACT',
        systemConfig: 'INTERACT',
      },
      analytics: {
        view: 'INTERACT',
        export: 'INTERACT',
      },
    },
  },
};

/**
 * Check if a role has permission for a page
 */
export function hasPageAccess(role: UserRole | null, page: Page): boolean {
  if (!role) return false;
  const permission = ROLE_PERMISSIONS[role].pages[page];
  return permission === 'VIEW' || permission === 'INTERACT';
}

/**
 * Check if a role can interact with a component
 */
export function canInteract(role: UserRole | null, component: keyof RolePermissions['components'], action: string): boolean {
  if (!role) return false;
  const componentPerms = ROLE_PERMISSIONS[role].components[component];
  const permission = (componentPerms as any)[action];
  return permission === 'INTERACT';
}

/**
 * Check if a component should be shown as locked
 */
export function isLocked(role: UserRole | null, component: keyof RolePermissions['components'], action: string): boolean {
  if (!role) return true;
  const componentPerms = ROLE_PERMISSIONS[role].components[component];
  const permission = (componentPerms as any)[action];
  return permission === 'LOCKED';
}

/**
 * Check if a component should be hidden
 */
export function isHidden(role: UserRole | null, component: keyof RolePermissions['components'], action: string): boolean {
  if (!role) return true;
  const componentPerms = ROLE_PERMISSIONS[role].components[component];
  const permission = (componentPerms as any)[action];
  return permission === 'HIDDEN';
}

/**
 * Get permission for a specific component action
 */
export function getPermission(role: UserRole | null, component: keyof RolePermissions['components'], action: string): Permission {
  if (!role) return 'HIDDEN';
  const componentPerms = ROLE_PERMISSIONS[role].components[component];
  return (componentPerms as any)[action] || 'HIDDEN';
}

export { ROLE_PERMISSIONS };
