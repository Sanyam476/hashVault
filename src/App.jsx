import { useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Copy,
  File,
  FileCheck2,
  Fingerprint,
  Info,
  LockKeyhole,
  Menu,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import {
  calculateHashes,
  formatFileSize,
  getFileExtension,
  HASH_ALGORITHMS,
  MAX_HASH_SIZE,
  normalizeHash,
} from "./lib/hash.js";

const navItems = [
  ["Dashboard", "dashboard"],
  ["Generate Hash", "generate"],
  ["Verify Integrity", "verify"],
  ["Compare Hashes", "compare"],
  ["About", "about"],
];

function App() {
  const [file, setFile] = useState(null);
  const [hashes, setHashes] = useState({});
  const [selectedAlgorithms, setSelectedAlgorithms] = useState(["SHA-256"]);
  const [hashing, setHashing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [verifyFile, setVerifyFile] = useState(null);
  const [verifyAlgorithm, setVerifyAlgorithm] = useState("SHA-256");
  const [expectedHash, setExpectedHash] = useState("");
  const [verification, setVerification] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [comparison, setComparison] = useState({ first: "", second: "", result: null });
  const [notice, setNotice] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mainInputRef = useRef(null);
  const verifyInputRef = useRef(null);

  const announce = (message, type = "error") => {
    setNotice({ message, type });
    window.setTimeout(() => setNotice(null), 4200);
  };

  const acceptFile = (nextFile) => {
    if (!nextFile) return;
    setFile(nextFile);
    setHashes({});
    setProgress(0);
  };

  const removeFile = () => {
    setFile(null);
    setHashes({});
    setProgress(0);
    if (mainInputRef.current) mainInputRef.current.value = "";
  };

  const chooseAlgorithms = (algorithm) => {
    if (algorithm === "ALL") {
      setSelectedAlgorithms(
        selectedAlgorithms.length === HASH_ALGORITHMS.length
          ? []
          : HASH_ALGORITHMS.map(({ id }) => id),
      );
      return;
    }
    setSelectedAlgorithms((current) =>
      current.includes(algorithm)
        ? current.filter((item) => item !== algorithm)
        : [...current, algorithm],
    );
  };

  const generateHashes = async () => {
    if (!file) return announce("Choose a file before generating hashes.");
    if (selectedAlgorithms.length === 0) return announce("Select at least one hash algorithm.");
    if (file.size > MAX_HASH_SIZE) {
      return announce("This file exceeds the 256 MiB browser hashing limit. Choose a smaller file.");
    }

    setHashing(true);
    setProgress(0);
    setHashes({});
    try {
      const result = await calculateHashes(file, selectedAlgorithms, setProgress);
      setHashes(result);
      announce("File hashes generated successfully.", "success");
    } catch (error) {
      announce(error instanceof Error ? error.message : "Could not generate the file hashes.");
    } finally {
      setHashing(false);
    }
  };

  const copyHash = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      announce("Hash copied to clipboard.", "success");
    } catch {
      announce("Clipboard access is unavailable. Select and copy the hash manually.");
    }
  };

  const verifyIntegrity = async (event) => {
    event.preventDefault();
    if (!verifyFile) return announce("Choose a file to verify.");
    if (!normalizeHash(expectedHash)) return announce("Enter the expected hash value.");
    if (verifyFile.size > MAX_HASH_SIZE) {
      return announce("This file exceeds the 256 MiB browser hashing limit. Choose a smaller file.");
    }
    setVerifying(true);
    setVerification(null);
    try {
      const result = await calculateHashes(verifyFile, [verifyAlgorithm]);
      setVerification(normalizeHash(result[verifyAlgorithm]) === normalizeHash(expectedHash));
    } catch (error) {
      announce(error instanceof Error ? error.message : "Could not verify this file.");
    } finally {
      setVerifying(false);
    }
  };

  const compareHashes = (event) => {
    event.preventDefault();
    const first = normalizeHash(comparison.first);
    const second = normalizeHash(comparison.second);
    if (!first || !second) {
      setComparison((current) => ({ ...current, result: null }));
      return announce("Enter both hash values to compare.");
    }
    setComparison((current) => ({ ...current, result: first === second }));
  };

  const downloadReport = () => {
    if (!file || Object.keys(hashes).length === 0) {
      return announce("Generate at least one hash before downloading a report.");
    }
    const report = [
      "HASHVAULT — FILE ANALYSIS REPORT",
      "=================================",
      `Project: HashVault — File Security & Hash Analyzer`,
      `Filename: ${file.name}`,
      `File size: ${formatFileSize(file.size)}`,
      `File type: ${file.type || "Unknown"}`,
      `Analysis date: ${new Date().toLocaleString()}`,
      `Selected algorithms: ${Object.keys(hashes).join(", ")}`,
      "",
      "GENERATED HASHES",
      "----------------",
      ...Object.entries(hashes).map(([algorithm, value]) => `${algorithm}: ${value}`),
      "",
      "Privacy: This report was generated locally. Hashes identify file contents; they do not encrypt or protect the original file.",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([report], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${file.name.replace(/\.[^.]+$/, "") || "file"}-hashvault-report.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    acceptFile(event.dataTransfer.files[0]);
  };

  const nav = (
    <nav className="nav-links" aria-label="Main navigation">
      {navItems.map(([label, target]) => (
        <a
          href={`#${target}`}
          key={target}
          onClick={() => setMobileMenuOpen(false)}
          className={target === "dashboard" ? "nav-link nav-link-active" : "nav-link"}
        >
          {label}
        </a>
      ))}
    </nav>
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#dashboard" aria-label="HashVault home">
          <span className="brand-icon"><Fingerprint size={21} strokeWidth={2.2} /></span>
          <span>hashvault<span className="brand-period">.</span></span>
        </a>
        {nav}
        <div className="topbar-actions">
          <span className="local-badge"><span /> 100% local</span>
          <a className="header-cta" href="#generate">Analyze a file <ArrowRight size={15} /></a>
        </div>
        <button className="mobile-menu-button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Toggle navigation">
          {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        {mobileMenuOpen && <div className="mobile-menu">{nav}</div>}
      </header>

      <main>
        <section className="hero section-wrap" id="dashboard">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> FILE INTEGRITY, MADE SIMPLE</div>
            <h1>Secure your files.<br /><span>Verify their integrity.</span></h1>
            <p className="hero-description">
              Generate cryptographic fingerprints and verify files with confidence. Private by design — your files never leave this device.
            </p>
            <div className="hero-actions">
              <a className="button-primary" href="#generate">Start analyzing <ArrowRight size={17} /></a>
              <a className="button-secondary" href="#about"><CircleHelp size={16} /> How it works</a>
            </div>
            <div className="hero-trust"><LockKeyhole size={15} /> No uploads. No accounts. No tracking.</div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="visual-glow" />
            <div className="shield-orbit orbit-one" /><div className="shield-orbit orbit-two" />
            <div className="shield-main"><ShieldCheck size={82} strokeWidth={1.2} /></div>
            <div className="floating-chip chip-top"><span className="chip-check"><Check size={12} /></span> Integrity verified</div>
            <div className="floating-chip chip-bottom"><Fingerprint size={17} /> SHA-256 <span className="chip-value">a3f8…91c2</span></div>
            <span className="visual-spark spark-one">✦</span><span className="visual-spark spark-two">✦</span>
          </div>
        </section>

        <section className="stats-strip section-wrap" aria-label="HashVault highlights">
          <div><span className="stat-icon"><Shield size={17} /></span><strong>5</strong><span>hash algorithms</span></div>
          <div><span className="stat-icon"><Zap size={17} /></span><strong>Local</strong><span>on-device processing</span></div>
          <div><span className="stat-icon"><LockKeyhole size={17} /></span><strong>Private</strong><span>files stay yours</span></div>
        </section>

        <section className="workspace section-wrap" id="generate">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR ANALYSIS WORKSPACE</div>
              <h2>File hash analyzer</h2>
              <p>Drop in a file, choose your algorithms, and get its unique digital fingerprint.</p></div>
            <span className="secure-label"><LockKeyhole size={13} /> Processed in your browser</span>
          </div>
          <div className="workspace-grid">
            <div className="panel upload-panel">
              <div className="panel-heading"><div className="heading-icon blue"><Upload size={18} /></div><div><h3>Choose a file</h3><span>Any file type, up to 256 MiB</span></div></div>
              <input
                ref={mainInputRef}
                type="file"
                className="visually-hidden"
                onChange={(event) => acceptFile(event.target.files[0])}
                aria-label="Select a file to analyze"
              />
              {!file ? (
                <button
                  type="button"
                  className={`drop-zone${dragging ? " drop-zone-active" : ""}`}
                  onClick={() => mainInputRef.current?.click()}
                  onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={onDrop}
                >
                  <span className="drop-icon"><Upload size={22} /></span>
                  <strong>Drop your file here</strong>
                  <span>or <span className="text-link">browse files</span> on your device</span>
                  <span className="drop-privacy"><LockKeyhole size={12} /> Your file never leaves this browser</span>
                </button>
              ) : (
                <div className="file-selected">
                  <div className="selected-file-top"><span className="file-type-icon"><File size={22} /></span><div className="selected-file-name"><strong title={file.name}>{file.name}</strong><span>{formatFileSize(file.size)}</span></div><button className="icon-button" onClick={removeFile} aria-label="Remove selected file"><X size={17} /></button></div>
                  <div className="metadata-grid">
                    <div><span>FILE TYPE</span><strong>{file.type || "Unknown"}</strong></div>
                    <div><span>EXTENSION</span><strong>{getFileExtension(file.name)}</strong></div>
                    <div><span>LAST MODIFIED</span><strong>{new Date(file.lastModified).toLocaleDateString()}</strong></div>
                  </div>
                  <button className="replace-file" onClick={() => mainInputRef.current?.click()}><RefreshCw size={13} /> Choose another file</button>
                </div>
              )}
              <div className="algorithm-heading"><span>HASH ALGORITHMS</span><button onClick={() => chooseAlgorithms("ALL")}>{selectedAlgorithms.length === HASH_ALGORITHMS.length ? "Clear all" : "Select all"}</button></div>
              <div className="algorithm-list">
                {HASH_ALGORITHMS.map((algorithm) => (
                  <label className={`algorithm-option${selectedAlgorithms.includes(algorithm.id) ? " algorithm-selected" : ""}`} key={algorithm.id}>
                    <input type="checkbox" checked={selectedAlgorithms.includes(algorithm.id)} onChange={() => chooseAlgorithms(algorithm.id)} />
                    <span className="custom-checkbox">{selectedAlgorithms.includes(algorithm.id) && <Check size={11} />}</span>
                    <span className="algorithm-label">{algorithm.label}</span>
                    {algorithm.legacy && <span className="legacy-tag">LEGACY</span>}
                  </label>
                ))}
              </div>
              <button className="button-primary generate-button" onClick={generateHashes} disabled={hashing}>
                {hashing ? <><span className="spinner" /> Generating hashes…</> : <><Sparkles size={16} /> Generate hashes <ArrowRight size={15} /></>}
              </button>
              {hashing && <div className="progress-track"><div className="progress-bar" style={{ width: `${progress}%` }} /></div>}
            </div>

            <div className="panel results-panel">
              <div className="panel-heading results-heading"><div className="heading-icon purple"><Fingerprint size={18} /></div><div><h3>Hash results</h3><span>{Object.keys(hashes).length ? `${Object.keys(hashes).length} fingerprint${Object.keys(hashes).length === 1 ? "" : "s"} generated` : "Your fingerprints will appear here"}</span></div>
                {Object.keys(hashes).length > 0 && <button className="report-button" onClick={downloadReport}><ArrowDownToLine size={14} /> Report</button>}</div>
              {Object.keys(hashes).length ? (
                <div className="hash-results">
                  {Object.entries(hashes).map(([algorithm, value]) => {
                    const legacy = HASH_ALGORITHMS.find((item) => item.id === algorithm)?.legacy;
                    return <div className="hash-result" key={algorithm}><div className="hash-result-head"><div className="hash-algo-name"><span className="result-dot" />{algorithm}{legacy && <span className="legacy-tag">LEGACY</span>}</div><span className="success-tag"><CheckCircle2 size={12} /> READY</span></div><div className="hash-value-row"><code>{value}</code><button className="copy-button" onClick={() => copyHash(value)} aria-label={`Copy ${algorithm} hash`}><Copy size={14} /></button></div></div>;
                  })}
                  <div className="results-footnote"><Info size={13} /> Hashes are fingerprints, not encryption.</div>
                </div>
              ) : (
                <div className="empty-results"><div className="empty-graphic"><Fingerprint size={30} /></div><strong>No hashes yet</strong><span>Select a file and algorithms<br />to generate fingerprints.</span><div className="empty-skeleton"><i /><i /><i /></div></div>
              )}
            </div>
          </div>
        </section>

        <section className="tools-section section-wrap">
          <div className="section-heading compact-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> INTEGRITY TOOLS</div><h2>Trust, but verify.</h2><p>Check a known hash or compare fingerprints in seconds.</p></div></div>
          <div className="tools-grid">
            <div className="panel tool-panel" id="verify">
              <div className="tool-title-row"><div className="heading-icon green"><FileCheck2 size={18} /></div><div><h3>Verify file integrity</h3><p>Check that a file matches its trusted hash.</p></div></div>
              <form onSubmit={verifyIntegrity}>
                <label className="field-label">FILE TO VERIFY</label>
                <input ref={verifyInputRef} className="visually-hidden" type="file" onChange={(event) => { setVerifyFile(event.target.files[0] || null); setVerification(null); }} />
                <button type="button" className={`file-picker${verifyFile ? " file-picker-ready" : ""}`} onClick={() => verifyInputRef.current?.click()}>
                  <File size={16} /><span>{verifyFile ? verifyFile.name : "Select a file to check"}</span><Upload size={14} />
                </button>
                <label className="field-label" htmlFor="verify-algorithm">HASH ALGORITHM</label>
                <div className="select-wrap"><select id="verify-algorithm" value={verifyAlgorithm} onChange={(event) => setVerifyAlgorithm(event.target.value)}>{HASH_ALGORITHMS.map(({ id }) => <option value={id} key={id}>{id}{HASH_ALGORITHMS.find((item) => item.id === id)?.legacy ? " — Legacy" : ""}</option>)}</select><ChevronDown size={15} /></div>
                <label className="field-label" htmlFor="expected-hash">EXPECTED HASH</label>
                <input id="expected-hash" className="text-input" value={expectedHash} onChange={(event) => { setExpectedHash(event.target.value); setVerification(null); }} placeholder="Paste the trusted hash value…" spellCheck="false" autoComplete="off" />
                <button className="button-primary tool-submit" type="submit" disabled={verifying}>{verifying ? <><span className="spinner" /> Checking…</> : <><ShieldCheck size={16} /> Verify integrity</>}</button>
              </form>
              {verification !== null && <div className={`verification-result ${verification ? "verified" : "mismatch"}`}>{verification ? <CheckCircle2 size={17} /> : <XCircle size={17} />}<span><strong>{verification ? "Integrity verified" : "Integrity mismatch"}</strong><small>{verification ? "The file matches the expected hash." : "This file does not match the expected hash."}</small></span></div>}
            </div>

            <div className="panel tool-panel" id="compare">
              <div className="tool-title-row"><div className="heading-icon cyan"><Fingerprint size={18} /></div><div><h3>Compare hashes</h3><p>Compare two values, regardless of letter case.</p></div></div>
              <form onSubmit={compareHashes}>
                <label className="field-label" htmlFor="hash-one">HASH VALUE 1</label>
                <div className="hash-input-wrap"><span className="input-index">01</span><input id="hash-one" className="text-input" value={comparison.first} onChange={(event) => setComparison((current) => ({ ...current, first: event.target.value, result: null }))} placeholder="Paste first hash…" spellCheck="false" autoComplete="off" /></div>
                <div className="compare-divider"><span /></div>
                <label className="field-label" htmlFor="hash-two">HASH VALUE 2</label>
                <div className="hash-input-wrap"><span className="input-index">02</span><input id="hash-two" className="text-input" value={comparison.second} onChange={(event) => setComparison((current) => ({ ...current, second: event.target.value, result: null }))} placeholder="Paste second hash…" spellCheck="false" autoComplete="off" /></div>
                <button className="button-primary tool-submit" type="submit"><Fingerprint size={16} /> Compare hashes</button>
              </form>
              {comparison.result !== null && <div className={`verification-result ${comparison.result ? "verified" : "mismatch"}`}>{comparison.result ? <CheckCircle2 size={17} /> : <XCircle size={17} />}<span><strong>{comparison.result ? "Hashes match" : "Hashes do not match"}</strong><small>{comparison.result ? "Both values represent the same hash." : "The two hash values are different."}</small></span></div>}
            </div>
          </div>
        </section>

        <section className="about-section section-wrap" id="about">
          <div className="about-header"><div className="eyebrow"><span className="eyebrow-dot" /> PRIVATE BY DESIGN</div><h2>Security without compromise.</h2><p>HashVault runs entirely on your device. Your file contents stay yours — no uploads, no servers, no accounts.</p></div>
          <div className="feature-grid">
            <article className="feature-card"><div className="feature-icon blue"><LockKeyhole size={18} /></div><h3>Private by default</h3><p>Files are read and hashed locally in your browser. Nothing is transmitted or stored.</p></article>
            <article className="feature-card"><div className="feature-icon purple"><Zap size={18} /></div><h3>Cryptographic precision</h3><p>Web Crypto powers SHA hashes; a dedicated MD5 implementation provides legacy compatibility.</p></article>
            <article className="feature-card"><div className="feature-icon green"><ShieldCheck size={18} /></div><h3>Integrity, not encryption</h3><p>Hashes help detect changes. They don't encrypt, hide, or protect your original file.</p></article>
          </div>
          <div className="algorithm-note"><Info size={16} /><span><strong>Know your algorithms.</strong> MD5 and SHA-1 are considered legacy and are not suitable for security-sensitive integrity guarantees. Use SHA-256 or stronger for security-critical checks.</span></div>
        </section>
      </main>

      <footer className="footer section-wrap">
        <a className="brand footer-brand" href="#dashboard"><span className="brand-icon"><Fingerprint size={19} /></span><span>hashvault<span className="brand-period">.</span></span></a>
        <span>Private file analysis, right in your browser.</span>
        <span className="footer-copyright">© 2026 HashVault</span>
      </footer>

      {notice && <div className={`toast ${notice.type}`} role="status">{notice.type === "success" ? <CheckCircle2 size={17} /> : <Info size={17} />}{notice.message}<button onClick={() => setNotice(null)} aria-label="Dismiss message"><X size={15} /></button></div>}
    </div>
  );
}

export default App;
