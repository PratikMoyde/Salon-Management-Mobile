type SessionExpiredListener = () => void;
type DashboardRefreshListener = () => void;

const sessionExpiredListeners = new Set<SessionExpiredListener>();
const dashboardRefreshListeners = new Set<DashboardRefreshListener>();

export function subscribeSessionExpired(
  listener: SessionExpiredListener,
): () => void {
  sessionExpiredListeners.add(listener);
  return () => {
    sessionExpiredListeners.delete(listener);
  };
}

export function notifySessionExpired(): void {
  sessionExpiredListeners.forEach(listener => {
    listener();
  });
}

export function subscribeDashboardRefresh(
  listener: DashboardRefreshListener,
): () => void {
  dashboardRefreshListeners.add(listener);
  return () => {
    dashboardRefreshListeners.delete(listener);
  };
}

export function notifyDashboardRefresh(): void {
  dashboardRefreshListeners.forEach(listener => {
    listener();
  });
}
