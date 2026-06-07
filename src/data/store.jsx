import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SEED } from "./seed";
import { DAY_MS } from "../utils/format";

const STORAGE_KEY = "arunijone-sma";
const SESSION_KEY = "arunijone-sma-session";
const CLEANUP_INTERVAL = 7 * DAY_MS;

const StoreContext = createContext(null);

function load() {
  let state = structuredClone(SEED);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === SEED.version) state = parsed;
    }
  } catch {
    // ignore corrupt storage
  }
  // Auto-clear old scheduled posts if the 7-day window has elapsed.
  if (Date.now() - (state.lastCleanup || 0) >= CLEANUP_INTERVAL) {
    state = runCleanup(state).state;
  }
  return state;
}

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

// Remove scheduled posts older than 7 days to avoid storage build-up.
function runCleanup(state) {
  const cutoff = Date.now() - CLEANUP_INTERVAL;
  const before = state.posts.length;
  const posts = state.posts.filter(
    (p) => !(p.status === "scheduled" && p.createdAt < cutoff)
  );
  return { state: { ...state, posts, lastCleanup: Date.now() }, removed: before - posts.length };
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem(SESSION_KEY) || null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (currentUserId) localStorage.setItem(SESSION_KEY, currentUserId);
    else localStorage.removeItem(SESSION_KEY);
  }, [currentUserId]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) || null,
    [state.users, currentUserId]
  );

  const api = useMemo(() => {
    const patch = (fn) => setState((s) => fn(structuredClone(s)));

    return {
      // ---- auth ----
      login(email, password) {
        const user = state.users.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
        );
        if (user) {
          setCurrentUserId(user.id);
          return { ok: true, user };
        }
        return { ok: false, error: "Invalid email or password" };
      },
      logout() {
        setCurrentUserId(null);
      },
      loginAs(id) {
        setCurrentUserId(id);
      },

      // ---- companies ----
      addCompany(name, industry) {
        patch((s) => {
          s.companies.push({ id: uid("c"), name, industry, createdAt: Date.now() });
          return s;
        });
      },
      removeCompany(id) {
        patch((s) => {
          s.companies = s.companies.filter((c) => c.id !== id);
          s.accounts = s.accounts.filter((a) => a.companyId !== id);
          s.users.forEach((u) => (u.companyIds = (u.companyIds || []).filter((cid) => cid !== id)));
          return s;
        });
      },

      // ---- accounts ----
      connectAccount(companyId, platform, handle) {
        patch((s) => {
          s.accounts.push({ id: uid("a"), companyId, platform, handle, connectedAt: Date.now() });
          return s;
        });
      },
      disconnectAccount(id) {
        patch((s) => {
          s.accounts = s.accounts.filter((a) => a.id !== id);
          return s;
        });
      },

      // ---- users / managers ----
      addManager(name, email, password, companyIds) {
        patch((s) => {
          s.users.push({ id: uid("u"), name, email, password, role: "manager", companyIds });
          return s;
        });
      },
      updateManagerCompanies(userId, companyIds) {
        patch((s) => {
          const u = s.users.find((x) => x.id === userId);
          if (u) u.companyIds = companyIds;
          return s;
        });
      },
      removeManager(userId) {
        patch((s) => {
          s.users = s.users.filter((u) => u.id !== userId);
          return s;
        });
      },

      // ---- posts ----
      submitPost(post) {
        patch((s) => {
          s.posts.unshift({
            ...post,
            id: uid("p"),
            status: "pending",
            createdAt: Date.now(),
            history: [{ at: Date.now(), action: "submitted", by: post.authorName }],
          });
          return s;
        });
      },
      approvePost(id, by) {
        patch((s) => {
          const p = s.posts.find((x) => x.id === id);
          if (p) {
            p.status = "approved";
            p.publishedAt = Date.now();
            p.history.push({ at: Date.now(), action: "approved", by });
          }
          return s;
        });
      },
      rejectPost(id, by, reason) {
        patch((s) => {
          const p = s.posts.find((x) => x.id === id);
          if (p) {
            p.status = "rejected";
            p.rejectReason = reason;
            p.history.push({ at: Date.now(), action: "rejected", by });
          }
          return s;
        });
      },
      deletePost(id) {
        patch((s) => {
          s.posts = s.posts.filter((p) => p.id !== id);
          return s;
        });
      },

      // ---- messages ----
      markMessageRead(id) {
        patch((s) => {
          const m = s.messages.find((x) => x.id === id);
          if (m) m.read = true;
          return s;
        });
      },
      simulateIncoming(companyId, platform, from, text, type) {
        patch((s) => {
          s.messages.unshift({
            id: uid("m"),
            companyId,
            platform,
            from,
            text,
            type: type || "message",
            receivedAt: Date.now(),
            read: false,
          });
          return s;
        });
      },

      // ---- maintenance ----
      runCleanupNow() {
        let removed = 0;
        patch((s) => {
          const res = runCleanup(s);
          removed = res.removed;
          return res.state;
        });
        return removed;
      },
      resetAll() {
        const fresh = structuredClone(SEED);
        setState(fresh);
        return fresh;
      },
    };
  }, [state.users]);

  const value = useMemo(() => ({ ...state, currentUser, ...api }), [state, currentUser, api]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
