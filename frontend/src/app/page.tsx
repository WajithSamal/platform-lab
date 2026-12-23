"use client";

import { CSSProperties, FormEvent, useEffect, useState } from "react";
import Link from "next/link";

type Counter = {
  id: number;
  name: string;
  count: number;
};

type IconName = "plus" | "arrow-up" | "rotate" | "trash" | "close" | "refresh";

const iconPaths: Record<Exclude<IconName, "plus">, string> = {
  "arrow-up": "M12 19V5m0 0-7 7m7-7 7 7",
  rotate: "M20 7v5h-5M4 17v-5h5m-3.5-3A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3",
  trash: "M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6",
  close: "m18 6-12 12M6 6l12 12",
  refresh: "M20 7v5h-5M4 17v-5h5m-3.5-3A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3",
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === "plus" ? <path d="M12 5v14M5 12h14" /> : <path d={iconPaths[name]} />}
    </svg>
  );
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/counters${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { message?: string; error?: string; detail?: string };
      message = body.message ?? body.detail ?? body.error ?? message;
    } catch {
      // Keep the status-based message when the API doesn't return JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export default function Home() {
  const [counters, setCounters] = useState<Counter[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingIds, setPendingIds] = useState<Set<number>>(() => new Set());

  useEffect(() => {
    let active = true;

    request<Counter[]>("")
      .then((items) => {
        if (active) setCounters(items);
      })
      .catch((cause: unknown) => {
        if (active) {
          setLoadFailed(true);
          setError(cause instanceof Error ? cause.message : "Could not load counters.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function retryLoad() {
    setLoading(true);
    setLoadFailed(false);
    setError(null);
    try {
      setCounters(await request<Counter[]>(""));
    } catch (cause) {
      setLoadFailed(true);
      setError(cause instanceof Error ? cause.message : "Could not load counters.");
    } finally {
      setLoading(false);
    }
  }

  async function createCounter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    setSaving(true);
    setError(null);
    try {
      const created = await request<Counter>("", {
        method: "POST",
        body: JSON.stringify({ name: trimmedName }),
      });
      setCounters((current) => [...current, created].sort((a, b) => a.id - b.id));
      setName("");
      setModalOpen(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create the counter.");
    } finally {
      setSaving(false);
    }
  }

  async function updateCounter(id: number, action: "increment" | "reset" | "delete") {
    setPendingIds((current) => new Set(current).add(id));
    setError(null);
    try {
      if (action === "delete") {
        await request<void>(`/${id}`, { method: "DELETE" });
        setCounters((current) => current.filter((counter) => counter.id !== id));
      } else {
        const updated = await request<Counter>(`/${id}/${action}`, { method: "POST" });
        setCounters((current) =>
          current.map((counter) => (counter.id === updated.id ? updated : counter)),
        );
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update the counter.");
    } finally {
      setPendingIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  }

  function openCreateModal() {
    setError(null);
    setName("");
    setModalOpen(true);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Countly home">
          <span className="brand-mark"><span /></span>
          <span>countly<span className="brand-period">.</span></span>
        </Link>
        <span className="topbar-note"><span className="status-dot" /> Your counters, in one place</span>
      </header>

      <section className="dashboard" aria-labelledby="page-title">
        <div className="page-heading">
          <div>
            <p className="eyebrow">PERSONAL DASHBOARD</p>
            <h1 id="page-title">Counter studio</h1>
            <p className="page-description">A little clarity, one count at a time.</p>
          </div>
          {!loading && counters.length > 0 && (
            <button className="button button-primary add-button" onClick={openCreateModal}>
              <Icon name="plus" /> <span>New counter</span>
            </button>
          )}
        </div>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button className="icon-button dismiss-error" aria-label="Dismiss error" onClick={() => setError(null)}>
              <Icon name="close" size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="counter-grid" aria-label="Loading counters" aria-busy="true">
            {[1, 2, 3].map((item) => (
              <div className="counter-card skeleton-card" key={item}>
                <span className="skeleton skeleton-label" />
                <span className="skeleton skeleton-number" />
                <span className="skeleton skeleton-actions" />
              </div>
            ))}
          </div>
        ) : loadFailed ? (
          <div className="empty-state">
            <div className="empty-add empty-service-icon"><Icon name="refresh" size={25} /></div>
            <p className="empty-kicker">Connection issue</p>
            <h2>Couldn’t load counters</h2>
            <p className="empty-copy">Check that the counter service is running, then try again.</p>
            <button className="button button-primary empty-button" onClick={retryLoad}>
              <Icon name="refresh" size={16} /> Try again
            </button>
          </div>
        ) : counters.length === 0 ? (
          <div className="empty-state">
            <button className="empty-add" aria-label="Add your first counter" onClick={openCreateModal}>
              <Icon name="plus" size={28} />
            </button>
            <p className="empty-kicker">A fresh start</p>
            <h2>No counters yet</h2>
            <p className="empty-copy">Create your first counter and start keeping track of what matters.</p>
            <button className="button button-primary empty-button" onClick={openCreateModal}>
              <Icon name="plus" /> Add a counter
            </button>
          </div>
        ) : (
          <>
            <div className="list-meta">
              <span>{counters.length} {counters.length === 1 ? "counter" : "counters"}</span>
              <span className="live-label"><span className="status-dot" /> LIVE</span>
            </div>
            <div className="counter-grid">
              {counters.map((counter, index) => {
                const busy = pendingIds.has(counter.id);
                return (
                  <article className="counter-card" key={counter.id} style={{ "--card-index": index } as CSSProperties}>
                    <div className="card-topline">
                      <span className="counter-icon"><span /></span>
                      <span className="counter-id">NO. {String(counter.id).padStart(3, "0")}</span>
                    </div>
                    <h2 className="counter-name" title={counter.name}>{counter.name}</h2>
                    <p className="counter-number" aria-label={`${counter.count} counts`}>
                      {new Intl.NumberFormat().format(counter.count)}
                    </p>
                    <div className="card-divider" />
                    <div className="counter-actions">
                      <button
                        className="button button-increment"
                        onClick={() => updateCounter(counter.id, "increment")}
                        disabled={busy}
                        aria-label={`Increment ${counter.name}`}
                      >
                        <Icon name="plus" size={17} /> <span>Increment</span>
                      </button>
                      <button
                        className="button button-secondary"
                        onClick={() => updateCounter(counter.id, "reset")}
                        disabled={busy}
                        aria-label={`Reset ${counter.name}`}
                      >
                        <Icon name="rotate" size={16} /> <span>Reset</span>
                      </button>
                      <button
                        className="button button-danger"
                        onClick={() => updateCounter(counter.id, "delete")}
                        disabled={busy}
                        aria-label={`Delete ${counter.name}`}
                      >
                        <Icon name="trash" size={16} /> <span>Delete</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
        <footer className="dashboard-footer">
          <span>Small numbers. Big picture.</span>
          <span>PLATFORM LAB <span className="footer-separator">/</span> COUNTERS</span>
        </footer>
      </section>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !saving) setModalOpen(false);
        }}>
          <section className="create-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button
              className="icon-button modal-close"
              aria-label="Close dialog"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              <Icon name="close" />
            </button>
            <div className="modal-icon"><Icon name="plus" size={23} /></div>
            <p className="eyebrow">MAKE IT COUNT</p>
            <h2 id="modal-title">Add a counter</h2>
            <p className="modal-description">Give your new counter a name. You can always start counting right away.</p>
            {error && <p className="modal-error" role="alert">{error}</p>}
            <form onSubmit={createCounter}>
              <label htmlFor="counter-name">Counter name</label>
              <input
                autoFocus
                id="counter-name"
                name="name"
                type="text"
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Morning runs"
                required
                aria-describedby="name-hint"
              />
              <span className="input-hint" id="name-hint">Up to 100 characters</span>
              <div className="modal-actions">
                <button type="button" className="button button-secondary modal-cancel" onClick={() => setModalOpen(false)} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className="button button-primary" disabled={saving || !name.trim()}>
                  {saving ? "Creating…" : <><Icon name="plus" size={17} /> Create counter</>}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
