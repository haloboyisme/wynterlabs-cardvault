import "../styles/admin-refresh.css";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";

import { TradeModerationPanel } from "../components/TradeModerationPanel";
import { BrandStudio } from "../components/BrandStudio";
import { EmailSettingsPanel } from "../components/EmailSettingsPanel";
import { GoogleSettingsPanel } from "../components/GoogleSettingsPanel";
import { DisclosurePanel } from "../components/workspace/DisclosurePanel";
import { FeedbackBanner } from "../components/workspace/FeedbackBanner";
import { Maintenance } from "../components/Maintenance";
import { PageHeader } from "../components/workspace/PageHeader";
import { StatTile } from "../components/workspace/StatTile";
import { useAuth } from "../app/auth";
import { ApiError } from "../lib/api";
import {
  type AdminCatalogStatus,
  type AdminCatalogSchedule,
  type Administrator,
  createAdministrator,
  deleteUser,
  decideDeletionRequest,
  getDeletionRequests,
  type AdminDeletionRequest,
  getAdminCatalogStatus,
  getAdminCatalogSchedule,
  getAdministrators,
  refreshAdminCatalog,
  resetAdministratorPassword,
  resetUserMfa,
  setAdministratorStatus,
  setUserRole,
  updateAdminCatalogSchedule,
} from "../lib/admin";
import { readAppearance } from "../lib/appearance";
import { CATALOG_GAMES, catalogGameName } from "../scanner/catalog-games";

function isAbort(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError";
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatDate(value: string | null) {
  if (!value) return "Unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unavailable";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

function formatStatus(value: string) {
  return value.length > 0 ? `${value[0].toUpperCase()}${value.slice(1)}` : "Unavailable";
}

interface AdministratorRowProps {
  administrator: Administrator;
  managerRole: "owner" | "super_admin";
  onUpdated: () => Promise<void>;
  onFeedback: (message: string) => void;
}

function roleName(role: Administrator["role"]) {
  if (role === "super_admin") return "Super Administrator";
  if (role === "admin") return "Administrator";
  return "Member";
}

function availableRoles(
  managerRole: "owner" | "super_admin",
  currentRole: Administrator["role"],
): Administrator["role"][] {
  if (managerRole === "owner") {
    return (["member", "admin", "super_admin"] as const).filter((role) => role !== currentRole);
  }
  if (currentRole === "member") return ["admin"];
  if (currentRole === "admin") return ["member"];
  return [];
}

function AdministratorRow({ administrator, managerRole, onUpdated, onFeedback }: AdministratorRowProps) {
  const [confirmation, setConfirmation] = useState<"disable" | "reactivate" | "reset" | "role" | "mfa" | "delete" | null>(null);
  const [nextRole, setNextRole] = useState<Administrator["role"] | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function changeConfirmation(next: typeof confirmation) {
    if (confirmation === "reset" && next !== "reset") setTemporaryPassword("");
    if (confirmation === "role" && next !== "role") setNextRole(null);
    setConfirmation(next);
  }

  async function updateStatus() {
    const isActive = confirmation === "reactivate";
    setBusy(true);
    setError(null);
    try {
      await setAdministratorStatus(administrator.id, isActive);
      await onUpdated();
      changeConfirmation(null);
      onFeedback(`${administrator.display_name} was ${isActive ? "reactivated" : "disabled"}. Active sessions were revoked when required.`);
    } catch {
      setError("The administrator status could not be updated. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await resetAdministratorPassword(administrator.id, temporaryPassword);
      changeConfirmation(null);
      await onUpdated();
      onFeedback(`${administrator.display_name}'s temporary password was reset. They must replace it at their next sign-in.`);
    } catch {
      setError("The temporary password could not be reset. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function updateRole() {
    if (nextRole === null) return;
    setBusy(true);
    setError(null);
    try {
      await setUserRole(administrator.id, nextRole);
      await onUpdated();
      changeConfirmation(null);
      onFeedback(`${administrator.display_name} is now ${roleName(nextRole)}. Their active sessions were revoked.`);
    } catch {
      setError("The account role could not be updated. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resetMfa() {
    setBusy(true); setError(null);
    try {
      await resetUserMfa(administrator.id); await onUpdated(); changeConfirmation(null);
      onFeedback(`${administrator.display_name}'s MFA was reset. Active sessions were revoked.`);
    } catch { setError("MFA could not be reset. Try again."); }
    finally { setBusy(false); }
  }

  async function removeAccount() {
    setBusy(true); setError(null);
    try {
      await deleteUser(administrator.id); await onUpdated(); changeConfirmation(null);
      onFeedback(`${administrator.display_name}'s account was permanently deleted.`);
    } catch { setError("The account could not be deleted. Try again."); }
    finally { setBusy(false); }
  }

  function cancelConfirmation() {
    changeConfirmation(null);
    setError(null);
  }

  return (
    <li className="admin-user-row">
      <div className="admin-user-identity">
        <div>
          <strong>{administrator.display_name}</strong>
          <span>{administrator.email}</span>
        </div>
        <div className="admin-user-badges" aria-label={`${administrator.display_name} account status`}>
          <span className={`admin-user-badge role-${administrator.role}`}>{roleName(administrator.role)}</span>
          <span className={`admin-user-badge ${administrator.is_active ? "state-active" : "state-disabled"}`}>{administrator.is_active ? "Active" : "Disabled"}</span>
          <span className={`admin-user-badge ${administrator.must_setup_mfa ? "state-attention" : "state-ready"}`}>
            {administrator.must_setup_mfa ? "MFA setup required" : "MFA requirement clear"}
          </span>
          {administrator.must_change_password && <span className="admin-user-badge state-attention">Permanent password required</span>}
        </div>
      </div>
      <div className="admin-actions workspace-danger-zone">
        {availableRoles(managerRole, administrator.role).map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => {
              setNextRole(role);
              changeConfirmation("role");
            }}
            disabled={busy}
          >
            Make {administrator.display_name} {role === "admin" ? "an" : "a"} {roleName(role)}
          </button>
        ))}
        {managerRole === "owner" && administrator.role === "admin" && <>
          <button
            className={administrator.is_active ? "admin-destructive" : ""}
            type="button"
            onClick={() => changeConfirmation(administrator.is_active ? "disable" : "reactivate")}
            disabled={busy}
          >
            {administrator.is_active ? `Disable ${administrator.display_name}` : `Reactivate ${administrator.display_name}`}
          </button>
          <button type="button" onClick={() => changeConfirmation("reset")} disabled={busy}>
            Reset password for {administrator.display_name}
          </button>
        </>}
        {(managerRole === "owner" || administrator.role !== "super_admin") && (
          <button type="button" onClick={() => changeConfirmation("mfa")} disabled={busy}>Reset MFA for {administrator.display_name}</button>
        )}
        {managerRole === "owner" && (
          <button className="admin-destructive" type="button" onClick={() => changeConfirmation("delete")} disabled={busy}>Delete {administrator.display_name}</button>
        )}
      </div>

      {confirmation === "role" && nextRole !== null && (
        <div className="admin-confirmation admin-warning">
          <p>Make {administrator.display_name} {nextRole === "admin" ? "an" : "a"} {roleName(nextRole)}? Their active sessions will be revoked.</p>
          <div className="admin-actions workspace-danger-zone">
            <button type="button" onClick={() => void updateRole()} disabled={busy}>
              {busy ? "Updating account role" : `Confirm ${roleName(nextRole)}`}
            </button>
            <button type="button" onClick={() => changeConfirmation(null)} disabled={busy}>Cancel</button>
          </div>
        </div>
      )}

      {(confirmation === "disable" || confirmation === "reactivate") && (
        <div className="admin-confirmation admin-warning">
          <p>
            {confirmation === "disable"
              ? "Disable this administrator? Their active sessions will be revoked."
              : "Reactivate this administrator? They will be able to sign in again."}
          </p>
          <div className="admin-actions workspace-danger-zone">
            <button
              className={confirmation === "disable" ? "admin-destructive" : ""}
              type="button"
              onClick={() => void updateStatus()}
              disabled={busy}
            >
              {busy ? "Updating administrator" : `Confirm ${confirmation}`}
            </button>
            <button type="button" onClick={cancelConfirmation} disabled={busy}>Cancel</button>
          </div>
        </div>
      )}

      {confirmation === "reset" && (
        <form className="admin-confirmation admin-warning workspace-danger-zone" onSubmit={(event) => void resetPassword(event)}>
          <p>Set a temporary password for {administrator.display_name}. Their sessions will be revoked.</p>
          <p className="admin-confirmation-note">They will be required to choose a permanent password before using the workspace.</p>
          <label>
            New temporary password
            <input
              type="password"
              minLength={12}
              autoComplete="new-password"
              value={temporaryPassword}
              onChange={(event) => setTemporaryPassword(event.target.value)}
              required
            />
          </label>
          <div className="admin-actions">
            <button type="submit" disabled={busy}>
              {busy ? "Resetting password" : "Confirm password reset"}
            </button>
            <button type="button" onClick={cancelConfirmation} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}
      {confirmation === "mfa" && <div className="admin-confirmation admin-warning">
        <p>Reset MFA for {administrator.display_name}? Their sessions and trusted browsers will be revoked.</p>
        <div className="admin-actions"><button type="button" onClick={() => void resetMfa()} disabled={busy}>Confirm MFA reset</button><button type="button" onClick={cancelConfirmation}>Cancel</button></div>
      </div>}
      {confirmation === "delete" && <div className="admin-confirmation admin-warning">
        <p>Permanently delete {administrator.display_name} and their collection data? This cannot be undone.</p>
        <div className="admin-actions"><button className="admin-destructive" type="button" onClick={() => void removeAccount()} disabled={busy}>Permanently delete account</button><button type="button" onClick={cancelConfirmation}>Cancel</button></div>
      </div>}
      {error && <FeedbackBanner tone="error" className="form-error">{error}</FeedbackBanner>}
    </li>
  );
}

function AdminContents({ role }: { role: "owner" | "super_admin" | "admin" }) {
  const isOwner = role === "owner";
  const isRoleManager = role === "owner" || role === "super_admin";
  const [catalog, setCatalog] = useState<AdminCatalogStatus | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [catalogSchedule, setCatalogSchedule] = useState<AdminCatalogSchedule | null>(null);
  const [scheduleMessage, setScheduleMessage] = useState("");
  const [scheduleSaving, setScheduleSaving] = useState(false);
  const [administrators, setAdministrators] = useState<Administrator[]>([]);
  const [administratorsLoaded, setAdministratorsLoaded] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [failedGames, setFailedGames] = useState<string[]>([]);
  const [retrying, setRetrying] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshGame, setRefreshGame] = useState("all");
  const [refreshMessage, setRefreshMessage] = useState("");
  const [refreshFailed, setRefreshFailed] = useState(false);
  const refreshOpen = useRef(false);
  const catalogGeneration = useRef(0);
  const catalogController = useRef<AbortController | null>(null);
  const administratorsGeneration = useRef(0);
  const administratorsController = useRef<AbortController | null>(null);
  const scheduleController = useRef<AbortController | null>(null);

  const loadCatalog = useCallback(async () => {
    catalogController.current?.abort();
    const controller = new AbortController();
    const generation = ++catalogGeneration.current;
    catalogController.current = controller;
    try {
      const status = await getAdminCatalogStatus(controller.signal);
      if (generation !== catalogGeneration.current || controller.signal.aborted) return;
      setCatalog(status);
      setCatalogError(null);
    } catch (error) {
      if (generation === catalogGeneration.current && !isAbort(error)) {
        setCatalogError("Could not load catalog status. The last displayed status is unchanged.");
      }
    } finally {
      if (generation === catalogGeneration.current) catalogController.current = null;
    }
  }, []);

  const loadSchedule = useCallback(async () => {
    scheduleController.current?.abort();
    const controller = new AbortController();
    scheduleController.current = controller;
    try {
      const value = await getAdminCatalogSchedule(controller.signal);
      if (!controller.signal.aborted) setCatalogSchedule(value);
    } catch (error) {
      if (!isAbort(error)) setScheduleMessage("Could not load the automatic refresh schedule.");
    } finally {
      if (scheduleController.current === controller) scheduleController.current = null;
    }
  }, []);

  const loadAdministrators = useCallback(async () => {
    if (!isRoleManager) return;
    administratorsController.current?.abort();
    const controller = new AbortController();
    const generation = ++administratorsGeneration.current;
    administratorsController.current = controller;
    try {
      const users = await getAdministrators(controller.signal);
      if (generation !== administratorsGeneration.current || controller.signal.aborted) return;
      setAdministrators(users);
      setAdministratorsLoaded(true);
      setUsersError(null);
    } catch (error) {
      if (generation === administratorsGeneration.current && !isAbort(error)) {
        setUsersError("Could not load administrators. Try again.");
      }
    } finally {
      if (generation === administratorsGeneration.current) administratorsController.current = null;
    }
  }, [isRoleManager]);

  useEffect(() => {
    void loadCatalog();
    void loadSchedule();
    if (isRoleManager) void loadAdministrators();
    return () => {
      ++catalogGeneration.current;
      catalogController.current?.abort();
      scheduleController.current?.abort();
      ++administratorsGeneration.current;
      administratorsController.current?.abort();
    };
  }, [isRoleManager, loadAdministrators, loadCatalog, loadSchedule]);

  const advanced = readAppearance().complexity === "advanced";

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      if (!document.hidden) await loadCatalog();
      if (!stopped) timer = setTimeout(poll, refreshing ? 4000 : 15000);
    };
    timer = setTimeout(poll, refreshing ? 1000 : 15000);
    return () => { stopped = true; clearTimeout(timer); };
  }, [refreshing, loadCatalog]);

  const failedTargets = [...new Set([...failedGames, ...Object.entries(catalog?.games ?? {}).filter(([,v]) => v?.latest_attempt?.status === "failed").map(([game]) => game)])];
  async function retryFailed() {
    if (refreshOpen.current || retrying) return;
    setRetrying(true);
    for (const game of failedTargets) await refreshCatalog(game);
    setRetrying(false);
  }

  async function refreshCatalog(selected = refreshGame) {
    if (refreshOpen.current) return;
    refreshOpen.current = true;
    setRefreshing(true);
    setRefreshFailed(false);
    setRefreshMessage("Refreshing card database. This can take several minutes.");
    try {
      const result = await refreshAdminCatalog(selected === "mtg" ? undefined : selected);
      setFailedGames(current => [...new Set([...(selected === "all" ? [] : current.filter(game => game !== selected)), ...(result.failed_games ?? [])])]);
      if (result.status === "partial") {
        setRefreshFailed(true);
        setRefreshMessage(`Refresh finished with some failures: ${(result.failed_games ?? []).map(catalogGameName).join(", ")}. Other games were updated. Retry only the failed games below.`);
      } else if (result.status === "unchanged" || result.skipped) {
        setRefreshMessage("Catalog already up to date. No changes were needed.");
      } else {
        setRefreshMessage("Catalog refresh complete. The latest card data is now active.");
      }
    } catch (error) {
      if (error instanceof ApiError && error.code === "catalog_refresh_busy") {
        setRefreshMessage("A catalog refresh is already running. Status has been reloaded.");
      } else {
        setRefreshFailed(true);
        if(selected !== "all")setFailedGames(current=>[...new Set([...current,selected])]);
        setRefreshMessage("Catalog refresh failed. The previous working catalog remains active.");
      }
    } finally {
      await loadCatalog();
      refreshOpen.current = false;
      setRefreshing(false);
    }
  }

  async function saveCatalogSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (catalogSchedule === null) return;
    setScheduleSaving(true);
    setScheduleMessage("Saving automatic refresh schedule.");
    try {
      const saved = await updateAdminCatalogSchedule(catalogSchedule);
      setCatalogSchedule(saved);
      setScheduleMessage(saved.enabled
        ? `Schedule saved. Next refresh: ${formatDate(saved.next_run_at)}.`
        : "Schedule saved. Automatic refresh is off.");
    } catch {
      setScheduleMessage("The refresh schedule could not be saved. Check the time zone and try again.");
    } finally {
      setScheduleSaving(false);
    }
  }

  return (
    <section className="admin-page">
      <PageHeader
        eyebrow="Private administration"
        description="Maintain the WynterLabs card database and authorized administrators."
      >
        Admin controls
      </PageHeader>
      {isRoleManager && <Maintenance />}

      {(catalog || (isRoleManager && administratorsLoaded)) && (
        <section className="admin-operational-section" aria-labelledby="admin-operational-heading">
          <h2 id="admin-operational-heading">Operational overview</h2>
          <div className="admin-operational-overview">
            {catalog && (
              <StatTile
                label="Catalog status"
                value={catalog.active_catalog ? formatStatus(catalog.active_catalog.status) : "Unavailable"}
                detail="Current active catalog"
              />
            )}
            {catalog && (
              <StatTile
                label="Source freshness"
                value={formatDate(catalog.active_catalog?.source_updated_at ?? null)}
                detail="UTC"
              />
            )}
            {catalog?.active_catalog && (
              <StatTile
                label="Printings"
                value={formatCount(catalog.active_catalog.printing_count)}
                detail="In the active catalog"
              />
            )}
            {isRoleManager && administratorsLoaded && (
              <StatTile
                label="Account count"
                value={formatCount(administrators.length)}
                detail="Managed accounts"
              />
            )}
          </div>
        </section>
      )}

      <div className="admin-welcome"><div><span className="eyebrow">Your workspace, at a glance</span><h2>Keep CardVault running smoothly.</h2><p>Manage card data, personalize your site, and help your community from one place.</p></div><span className="admin-role-pill">{isOwner ? "Owner workspace" : isRoleManager ? "Super administrator" : "Administrator"}</span></div>
      <div className="admin-workspace-layout">
        <nav className="admin-jump-nav" aria-label="Admin sections">
          <span>ON THIS PAGE</span>
          <a href="#admin-catalog">Catalog & updates</a>
          <a href="#admin-brand">Site & branding</a>
          {isRoleManager && <a href="#admin-connections">Email & sign-in</a>}
          <a href="#admin-moderation">Trade moderation</a>
          {isRoleManager && <a href="#admin-access">Account access</a>}
        </nav>
        <div className="admin-workspace-content">
      <section id="admin-catalog" className="admin-workspace-section" aria-labelledby="admin-catalog-title">
        <header className="admin-section-heading"><span aria-hidden="true">01</span><div><h2 id="admin-catalog-title">Catalog & updates</h2><p>Check your card data and choose when catalogs refresh.</p></div></header>
        <section className="admin-card" aria-labelledby="catalog-admin-heading">
          <div className="admin-card-header workspace-routine-actions">
            <div>
              <p className="eyebrow">Card data</p>
              <h2 id="catalog-admin-heading">Catalog database</h2>
            </div>
            <label>Catalog game<select value={refreshGame} onChange={(event) => setRefreshGame(event.target.value)} disabled={refreshing||retrying}>
              <option value="all">All supported games</option>
              {CATALOG_GAMES.map((game) => <option value={game.id} key={game.id}>{game.name}</option>)}
            </select></label>
            <button type="button" onClick={() => void refreshCatalog()} disabled={refreshing||retrying}>
              {refreshing ? "Refreshing card database" : "Refresh card database"}
            </button>
          </div>
          {refreshMessage && (
            <FeedbackBanner
              tone={refreshFailed ? "error" : refreshing ? "info" : "success"}
              className="admin-live"
            >
              {refreshMessage}
            </FeedbackBanner>
          )}
          {catalogError && <FeedbackBanner tone="error" className="form-error">{catalogError}</FeedbackBanner>}
          {catalogSchedule && (
            <form className="admin-catalog-schedule" onSubmit={(event) => void saveCatalogSchedule(event)}>
              <fieldset>
                <legend>Automatic catalog refresh</legend>
                <label className="admin-schedule-enabled">
                  <input
                    type="checkbox"
                    checked={catalogSchedule.enabled}
                    onChange={(event) => setCatalogSchedule({ ...catalogSchedule, enabled: event.target.checked })}
                  />
                  Enable automatic refresh
                </label>
                <div className="admin-schedule-grid">
                  <label>Frequency<select value={catalogSchedule.cadence} onChange={(event) => setCatalogSchedule({ ...catalogSchedule, cadence: event.target.value as AdminCatalogSchedule["cadence"] })}>
                    <option value="hours">Every number of hours</option>
                    <option value="daily">Every day</option>
                    <option value="weekly">Every week</option>
                  </select></label>
                  {catalogSchedule.cadence === "hours" && <label>Hours between refreshes<input type="number" min="1" max="168" value={catalogSchedule.interval_hours} onChange={(event) => setCatalogSchedule({ ...catalogSchedule, interval_hours: Number(event.target.value) })} /></label>}
                  {catalogSchedule.cadence === "weekly" && <label>Day of week<select value={catalogSchedule.weekday} onChange={(event) => setCatalogSchedule({ ...catalogSchedule, weekday: Number(event.target.value) })}>
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day, index) => <option value={index} key={day}>{day}</option>)}
                  </select></label>}
                  {catalogSchedule.cadence !== "hours" && <label>24-hour time<input type="time" value={catalogSchedule.time_24h} onChange={(event) => setCatalogSchedule({ ...catalogSchedule, time_24h: event.target.value })} required /></label>}
                  <label>Time zone<input value={catalogSchedule.timezone} onChange={(event) => setCatalogSchedule({ ...catalogSchedule, timezone: event.target.value })} placeholder="America/Indiana/Indianapolis" required /></label>
                  <label>Scheduled catalog game<select value={catalogSchedule.game} onChange={(event) => setCatalogSchedule({ ...catalogSchedule, game: event.target.value })}>
                    <option value="all">All supported games</option>
                    {CATALOG_GAMES.map((game) => <option value={game.id} key={game.id}>{game.name}</option>)}
                  </select></label>
                </div>
                <button type="submit" disabled={scheduleSaving}>{scheduleSaving ? "Saving refresh schedule" : "Save refresh schedule"}</button>
                {catalogSchedule.next_run_at && <p>Next automatic refresh: {formatDate(catalogSchedule.next_run_at)}</p>}
                {catalogSchedule.last_status && <p>Last automatic refresh: {formatStatus(catalogSchedule.last_status)} · {formatDate(catalogSchedule.last_finished_at)}</p>}
                {scheduleMessage && <FeedbackBanner tone={scheduleMessage.includes("could not") ? "error" : "success"}>{scheduleMessage}</FeedbackBanner>}
              </fieldset>
            </form>
          )}
          {catalog?.active_catalog ? (
            <>
              <div className="admin-status-grid">
                <div><span>Printings</span><strong>{formatCount(catalog.active_catalog.printing_count)}</strong></div>
                <div><span>Oracle cards</span><strong>{formatCount(catalog.active_catalog.oracle_count)}</strong></div>
                <div><span>Sets</span><strong>{formatCount(catalog.active_catalog.set_count)}</strong></div>
              </div>
              <dl className="admin-catalog-details">
                <div><dt>Active catalog completed</dt><dd>{formatDate(catalog.active_catalog.completed_at)}</dd></div>
                <div><dt>Source updated</dt><dd>{formatDate(catalog.active_catalog.source_updated_at)}</dd></div>
              </dl>
            </>
          ) : (
            <p>No active card catalog is available yet.</p>
          )}
          {catalog?.latest_attempt && (
            <DisclosurePanel
              title="Latest catalog attempt"
              defaultOpen={advanced}
              className="admin-attempt"
            >
              <p>Latest attempt: {catalog.latest_attempt.status}</p>
              <div className="admin-status-grid">
                <div><span>Printings</span><strong>{formatCount(catalog.latest_attempt.printing_count)}</strong></div>
                <div><span>Oracle cards</span><strong>{formatCount(catalog.latest_attempt.oracle_count)}</strong></div>
                <div><span>Sets</span><strong>{formatCount(catalog.latest_attempt.set_count)}</strong></div>
              </div>
              <dl className="admin-catalog-details">
                <div><dt>Source updated</dt><dd>{formatDate(catalog.latest_attempt.source_updated_at)}</dd></div>
                <div><dt>Completed</dt><dd>{formatDate(catalog.latest_attempt.completed_at)}</dd></div>
              </dl>
            </DisclosurePanel>
          )}
          {catalog && <section className="admin-game-status" aria-label="Catalog status by game">
            <h3>Catalog status by game</h3>
            <p>Each game refreshes independently. Live status updates while this page is visible.</p>
            {failedTargets.length > 0 && <button type="button" disabled={refreshing||retrying} onClick={()=>void retryFailed()}>{retrying ? "Retrying failed games…" : `Retry failed games (${failedTargets.length})`}</button>}
            <ul>
              {CATALOG_GAMES.map((game) => {
                const status = catalog.games?.[game.id] ?? (game.id === "mtg" ? {
                  active_catalog: catalog.active_catalog,
                  latest_attempt: catalog.latest_attempt,
                } : undefined);
                const attempt = status?.latest_attempt ?? status?.active_catalog;
                return <li key={game.id}>
                  <strong>{catalogGameName(game.id)}</strong>
                  <span role="status">{attempt ? `${formatStatus(attempt.status)} · ${formatDate(attempt.completed_at ?? attempt.source_updated_at)}` : "Not imported yet"}</span>
                  {attempt?.status === "failed" && <small>Refresh failed for this provider. Previous catalog retained.</small>}
                  {status?.active_catalog && <small>{status.active_catalog.printing_count.toLocaleString()} active printings</small>}
                </li>;
              })}
            </ul>
          </section>}
          <p className="admin-note">If a refresh fails, the previous working catalog stays active.</p>
        </section>

      </section>
      <section id="admin-brand" className="admin-workspace-section" aria-labelledby="admin-brand-title">
        <header className="admin-section-heading"><span aria-hidden="true">02</span><div><h2 id="admin-brand-title">Site & branding</h2><p>Give your workspace its own name, logo, and personality.</p></div></header>
        <BrandStudio />
      </section>
      {isRoleManager && <section id="admin-connections" className="admin-workspace-section" aria-labelledby="admin-connections-title">
        <header className="admin-section-heading"><span aria-hidden="true">03</span><div><h2 id="admin-connections-title">Email & sign-in</h2><p>Manage account emails and your Google sign-in connection.</p></div></header>
        <EmailSettingsPanel /><GoogleSettingsPanel />
      </section>}
      <section id="admin-moderation" className="admin-workspace-section" aria-labelledby="admin-moderation-title">
        <header className="admin-section-heading"><span aria-hidden="true">04</span><div><h2 id="admin-moderation-title">Community & trades</h2><p>Review community activity using the existing moderation tools.</p></div></header>
        <TradeModerationPanel />
      </section>
        {isRoleManager && (
          <section id="admin-access" className="admin-workspace-section" aria-labelledby="admin-access-title">
          <header className="admin-section-heading"><span aria-hidden="true">05</span><div><h2 id="admin-access-title">People & permissions</h2><p>Manage invitations, account roles, and access requests.</p></div></header>
          <DisclosurePanel
            title={isOwner ? "Owner maintenance" : "Account access"}
            defaultOpen={advanced}
            className="admin-owner-maintenance"
          >
            <div className="admin-owner-maintenance-grid">
              {isOwner && <OwnerInvitationPanel />}
              {!isOwner && <SuperAdministratorInvitationPanel />}
              <AccountAccessPanel
                administrators={administrators}
                loadAdministrators={loadAdministrators}
                loadError={usersError}
                managerRole={role}
              />
            </div>
          </DisclosurePanel>
          </section>
        )}
        </div>
      </div>
    </section>
  );
}

interface AccountAccessPanelProps {
  administrators: Administrator[];
  loadAdministrators: () => Promise<void>;
  loadError: string | null;
  managerRole: "owner" | "super_admin" | "admin";
}

function AccountAccessPanel({ administrators, loadAdministrators, loadError, managerRole }: AccountAccessPanelProps) {
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Administrator["role"]>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "disabled" | "attention">("all");
  const [deletionRequests, setDeletionRequests] = useState<AdminDeletionRequest[]>([]);

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredAdministrators = administrators.filter((administrator) => {
    const matchesQuery = normalizedQuery.length === 0
      || administrator.display_name.toLocaleLowerCase().includes(normalizedQuery)
      || administrator.email.toLocaleLowerCase().includes(normalizedQuery);
    const matchesRole = roleFilter === "all" || administrator.role === roleFilter;
    const matchesStatus = statusFilter === "all"
      || (statusFilter === "active" && administrator.is_active)
      || (statusFilter === "disabled" && !administrator.is_active)
      || (statusFilter === "attention" && (administrator.must_change_password || administrator.must_setup_mfa));
    return matchesQuery && matchesRole && matchesStatus;
  });
  const attentionCount = administrators.filter((administrator) => administrator.must_setup_mfa).length;

  useEffect(() => {
    if (managerRole !== "owner") return;
    const controller = new AbortController();
    void getDeletionRequests(controller.signal).then(setDeletionRequests).catch(() => undefined);
    return () => controller.abort();
  }, [managerRole, administrators]);

  async function decide(request: AdminDeletionRequest, decision: "approve" | "reject") {
    setSubmitting(true); setFormError(null);
    try {
      await decideDeletionRequest(request.id, decision);
      setDeletionRequests((items) => items.filter((item) => item.id !== request.id));
      await loadAdministrators();
      setFeedback(decision === "approve" ? `${request.display_name}'s account was deleted.` : `${request.display_name}'s request was rejected.`);
    } catch { setFormError("The deletion request could not be updated."); }
    finally { setSubmitting(false); }
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFeedback(null);
    try {
      await createAdministrator({ email, display_name: displayName, temporary_password: temporaryPassword });
      setTemporaryPassword("");
      setEmail("");
      setDisplayName("");
      await loadAdministrators();
      setFeedback(`${displayName} was created as an administrator. They must replace the temporary password and finish MFA setup.`);
    } catch {
      setFormError("The administrator could not be created. Check the details and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="admin-card" aria-labelledby="administrator-heading">
      <p className="eyebrow">{managerRole === "owner" ? "Owner access" : "Super administrator access"}</p>
      <h2 id="administrator-heading">Account access</h2>
      <p>Maintain roles and account status. Role changes revoke active sessions.</p>
      {managerRole === "owner" && <form className="admin-create-form workspace-routine-actions" onSubmit={(event) => void create(event)}>
        <label>Administrator email<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Administrator display name<input type="text" minLength={2} maxLength={64} autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required /></label>
        <label>Temporary password<input type="password" minLength={12} maxLength={256} autoComplete="new-password" value={temporaryPassword} onChange={(event) => setTemporaryPassword(event.target.value)} required /></label>
        <button type="submit" disabled={submitting}>{submitting ? "Creating administrator" : "Create administrator"}</button>
      </form>}
      {formError && <FeedbackBanner tone="error" className="form-error">{formError}</FeedbackBanner>}
      {loadError && <FeedbackBanner tone="error" className="form-error">{loadError}</FeedbackBanner>}
      {feedback && <FeedbackBanner tone="success">{feedback}</FeedbackBanner>}
      {managerRole === "owner" && deletionRequests.length > 0 && <section className="admin-deletion-requests" aria-label="Pending account deletion requests">
        <h3>Pending deletion requests</h3>
        {deletionRequests.map((request) => <article key={request.id}><div><strong>{request.display_name}</strong><span>{request.email} · requested {formatDate(request.requested_at)}</span></div><div className="admin-actions"><button className="admin-destructive" type="button" onClick={() => void decide(request, "approve")}>Approve deletion</button><button type="button" onClick={() => void decide(request, "reject")}>Reject</button></div></article>)}
      </section>}
      <section className="admin-account-directory" aria-label="Managed account directory">
        <div className="admin-account-summary" aria-live="polite">
          <strong>{filteredAdministrators.length} {filteredAdministrators.length === 1 ? "account" : "accounts"} shown</strong>
          <span>{administrators.filter((administrator) => administrator.is_active).length} active</span>
          <span>{attentionCount} {attentionCount === 1 ? "needs" : "need"} MFA setup</span>
        </div>
        <div className="admin-account-filters">
          <label>Search accounts<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or email" /></label>
          <label>Filter by role<select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as typeof roleFilter)}>
            <option value="all">All roles</option>
            <option value="member">Members</option>
            <option value="admin">Administrators</option>
            <option value="super_admin">Super Administrators</option>
          </select></label>
          <label>Filter by status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
            <option value="attention">Needs attention</option>
          </select></label>
        </div>
        {filteredAdministrators.length > 0 ? (
          <ul className="admin-user-list" aria-label="Managed accounts">
            {filteredAdministrators.map((administrator) => (
              <AdministratorRow
                key={administrator.id}
                administrator={administrator}
                managerRole={managerRole as "owner" | "super_admin"}
                onUpdated={loadAdministrators}
                onFeedback={setFeedback}
              />
            ))}
          </ul>
        ) : (
          <div className="admin-account-empty" role="status">
            <strong>No accounts match these filters.</strong>
            <span>Clear the search or choose a different role or status.</span>
          </div>
        )}
      </section>
    </section>
  );
}

export function AdminPage() {
  const { user } = useAuth();
  if (user?.role !== "owner" && user?.role !== "super_admin" && user?.role !== "admin") return null;
  return <AdminContents role={user.role} />;
}
import {
  type Invitation,
  createInvitation,
  listInvitations,
  revokeInvitation,
} from "../lib/invitations";

export function SuperAdministratorInvitationPanel() {
  const [oneTimeLink, setOneTimeLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createLink() {
    setBusy(true);
    setError(null);
    setOneTimeLink("");
    try {
      const created = await createInvitation("admin");
      setOneTimeLink(
        `${window.location.origin}/signup#token=${encodeURIComponent(created.raw_token)}`,
      );
    } catch {
      setError("The administrator invitation link could not be created. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-card invitation-admin" aria-labelledby="super-admin-invitation-heading">
      <p className="eyebrow">Super administrator access</p>
      <div className="admin-card-header workspace-routine-actions">
        <div>
          <h2 id="super-admin-invitation-heading">Administrator invitations</h2>
          <p>Create a private single-use administrator link that expires after seven days.</p>
        </div>
        <button type="button" onClick={() => void createLink()} disabled={busy}>
          {busy ? "Working" : "Create administrator invitation link"}
        </button>
      </div>
      {oneTimeLink && (
        <div className="invitation-copy workspace-routine-actions">
          <label>
            New administrator invitation link
            <input value={oneTimeLink} readOnly onFocus={(event) => event.target.select()} />
          </label>
          <p>This is the only time the private link will be shown.</p>
        </div>
      )}
      {error && <FeedbackBanner tone="error" className="form-error">{error}</FeedbackBanner>}
    </section>
  );
}

export function OwnerInvitationPanel() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [oneTimeLink, setOneTimeLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [targetRole, setTargetRole] = useState<Invitation["target_role"]>("member");
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const generation = useRef(0);

  const load = useCallback(async () => {
    controller.current?.abort();
    const request = new AbortController();
    const current = ++generation.current;
    controller.current = request;
    try {
      const rows = await listInvitations(request.signal);
      if (generation.current !== current || request.signal.aborted) return;
      setInvitations(rows);
      setError(null);
    } catch (caught) {
      if (generation.current === current && !isAbort(caught)) {
        setError("Invitation links could not be loaded. Try again.");
      }
    } finally {
      if (generation.current === current) controller.current = null;
    }
  }, []);

  useEffect(() => {
    void load();
    return () => {
      ++generation.current;
      controller.current?.abort();
      setOneTimeLink("");
    };
  }, [load]);

  async function createLink() {
    setBusy(true);
    setError(null);
    setCopied(false);
    setOneTimeLink("");
    try {
      const created = await createInvitation(targetRole);
      const { raw_token: rawToken, ...invitation } = created;
      setInvitations((current) => [invitation, ...current]);
      setOneTimeLink(
        `${window.location.origin}/signup#token=${encodeURIComponent(rawToken)}`,
      );
    } catch {
      setError("The invitation link could not be created. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    const link = oneTimeLink;
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setOneTimeLink("");
      setCopied(true);
    } catch {
      setError("Copy failed. Select the link and copy it manually.");
    }
  }

  async function revoke(row: Invitation) {
    setBusy(true);
    setError(null);
    try {
      const updated = await revokeInvitation(row.id, row.revision);
      setInvitations((current) =>
        current.map((item) => item.id === updated.id ? updated : item),
      );
    } catch {
      setError("The invitation could not be revoked. Refresh and try again.");
      await load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-card invitation-admin" aria-labelledby="invitation-heading">
      <p className="eyebrow">Owner only</p>
      <div className="admin-card-header workspace-routine-actions">
        <div>
          <h2 id="invitation-heading">Account invitations</h2>
          <p>Create a private single-use link that expires after seven days.</p>
        </div>
        <label>
          Invitation account type
          <select value={targetRole} onChange={(event) => setTargetRole(event.target.value as Invitation["target_role"])} disabled={busy}>
            <option value="member">Member</option>
            <option value="admin">Administrator</option>
          </select>
        </label>
        <button type="button" onClick={() => void createLink()} disabled={busy}>
          {busy ? "Working" : "Create invitation link"}
        </button>
      </div>
      {oneTimeLink && (
        <div className="invitation-copy workspace-routine-actions">
          <label>
            New invitation link
            <input value={oneTimeLink} readOnly onFocus={(event) => event.target.select()} />
          </label>
          <button type="button" onClick={() => void copyLink()}>Copy invitation link</button>
          <p>This is the only time the private link will be shown.</p>
        </div>
      )}
      {copied && <FeedbackBanner tone="success" className="form-success">Invitation link copied and cleared.</FeedbackBanner>}
      {error && <FeedbackBanner tone="error" className="form-error">{error}</FeedbackBanner>}
      <ul className="invitation-list" aria-label="Invitation links">
        {invitations.map((invitation) => (
          <li key={invitation.id} className={invitation.status === "active" ? "workspace-danger-zone" : undefined}>
            <div>
              <strong>{invitation.status}</strong>
              <span>{invitation.target_role === "admin" ? "Administrator" : "Member"}</span>
              <span>Created {formatDate(invitation.created_at)}</span>
              <span>Expires {formatDate(invitation.expires_at)}</span>
            </div>
            {invitation.status === "active" && (
              <button
                className="admin-destructive"
                type="button"
                disabled={busy}
                onClick={() => void revoke(invitation)}
              >
                Revoke invitation
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
