import {useState} from "react";
import {apiRequest} from "../lib/api";

type Report = {version:string; schema:string; available:string|null; checked:string|null;
  verified:string|null; services:number|null; free_gb:number|null; backup:string|null};

export function Maintenance(){
  const [report,setReport]=useState<Report>();
  const [message,setMessage]=useState("");
  async function check(){
    setMessage("Checking…");
    try {
      setReport(await apiRequest<Report>("/api/v1/admin/maintenance"));
      setMessage("");
    } catch {setMessage("Diagnostics unavailable. Check your connection and permissions.");}
  }
  return <section className="cv-tools">
    <div className="cv-line"><strong>Backups & updates</strong>
      <button className="button ghost" onClick={check}>View diagnostics</button></div>
    <span role="status">{message}</span>
    {report && <>
      <p>Installed {report.version} · Database {report.schema}</p>
      {report.checked ? <>
        <p>Last host check {new Date(report.checked).toLocaleString()} · {report.services}/4 healthy · {report.free_gb} GB free</p>
        <p>Last backup check: {report.backup} · Last verified restore: {report.verified}</p>
        <p>Development branch: {report.available} {report.available===report.version?"(same version)":""}</p>
      </> : <p>Host report unavailable. Run the maintenance setup on the server.</p>}
      <a className="button-link" href="https://github.com/haloboyisme/wynterlabs-cardvault/commits/development" target="_blank" rel="noreferrer">Review changes</a>
      <p>Install reviewed updates from the server with <code>bash deploy/standalone/maintenance.sh update FULL_COMMIT_ID</code>. The installer verifies a backup first.</p>
    </>}
  </section>;
}
