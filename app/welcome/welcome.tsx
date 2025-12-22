import React, { useEffect, useState } from 'react';

declare global {
  interface Window {
    Go: any;
    EncryptFile: (config: any, data: Uint8Array) => any;
    DecryptFile: (config: any, data: Uint8Array) => any;
  }
}

export function Welcome() {
  const [isMounted, setIsMounted] = useState(false);
  const [wasmReady, setWasmReady] = useState(false);

  // File management
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [encryptedBlob, setEncryptedBlob] = useState<Uint8Array | null>(null);
  const [privateKey, setPrivateKey] = useState<string>("");

  // Encryption settings
  const [encryptSymAlgo, setEncryptSymAlgo] = useState("ChaCha20");
  const [encryptPqcAlgo, setEncryptPqcAlgo] = useState("ML-KEM-768");

  // Decryption settings
  const [decryptSymAlgo, setDecryptSymAlgo] = useState("ChaCha20");
  const [decryptPqcAlgo, setDecryptPqcAlgo] = useState("ML-KEM-768");

  useEffect(() => {
    setIsMounted(true);

    const loadWasm = async () => {
      try {
        const go = new window.Go();
        const result = await WebAssembly.instantiateStreaming(
          fetch("/main.wasm"),
          go.importObject
        );
        go.run(result.instance);
        setWasmReady(true);
      } catch (err) {
        console.error("WASM Load Error:", err);
      }
    };

    loadWasm();
  }, []);

  const handleEncrypt = async () => {
    if (!selectedFile || !wasmReady) return;

    const arrayBuffer = await selectedFile.arrayBuffer();
    const fileData = new Uint8Array(arrayBuffer);

    const config = {
      symmetricAlgo: encryptSymAlgo,
      quantumAlgo: encryptPqcAlgo,
    };

    const result = window.EncryptFile(config, fileData);

    if (result.error) {
      alert("Encryption failed: " + result.error);
      return;
    }

    setPrivateKey(result.privateKey);
    setEncryptedBlob(result.data);

    // Auto-set decrypt dropdowns to match
    setDecryptSymAlgo(encryptSymAlgo);
    setDecryptPqcAlgo(encryptPqcAlgo);

    downloadFile(result.data, selectedFile.name + ".encrypted");
  };

  const handleDecrypt = async () => {
    if (!encryptedBlob || !privateKey || !wasmReady) return;

    const config = {
      symmetricAlgo: decryptSymAlgo,
      quantumAlgo: decryptPqcAlgo,
      privateKey: privateKey,
    };

    const result = window.DecryptFile(config, encryptedBlob);

    if (result.error) {
      alert("Decryption failed: " + result.error);
      return;
    }

    downloadFile(result.data, "decrypted-" + selectedFile?.name);
  };

  const downloadFile = (data: Uint8Array, filename: string) => {
    const buffer = new Uint8Array(data)
    const blob = new Blob([buffer], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isMounted) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "700px", margin: "0 auto" }}>
      <h1>🔐 Quantum File Vault</h1>
      <p>Encrypt files with Post-Quantum Cryptography (ML-KEM + AES/ChaCha20)</p>

      {/* ========================================== */}
      {/* ENCRYPTION SECTION */}
      {/* ========================================== */}
      <div style={{ border: "2px solid #4CAF50", padding: "20px", borderRadius: "8px", marginBottom: "30px" }}>
        <h2>🔒 Encrypt</h2>

        <label>
          <strong>File:</strong><br />
          <input
            type="file"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            disabled={!wasmReady}
            style={{ marginTop: "5px" }}
          />
        </label>

        <br /><br />

        <label>
          <strong>Symmetric Algorithm:</strong><br />
          <select
            value={encryptSymAlgo}
            onChange={(e) => setEncryptSymAlgo(e.target.value)}
            style={{ padding: "5px", marginTop: "5px" }}
          >
            <option value="ChaCha20">ChaCha20-Poly1305</option>
            <option value="AES-GCM">AES-256-GCM</option>
          </select>
        </label>

        <br /><br />

        <label>
          <strong>Post-Quantum Algorithm:</strong><br />
          <select
            value={encryptPqcAlgo}
            onChange={(e) => setEncryptPqcAlgo(e.target.value)}
            style={{ padding: "5px", marginTop: "5px" }}
          >
            <option value="ML-KEM-768">ML-KEM-768 (Standard Security)</option>
            <option value="ML-KEM-1024">ML-KEM-1024 (High Security)</option>
          </select>
        </label>

        <br /><br />

        <button
          onClick={handleEncrypt}
          disabled={!selectedFile || !wasmReady}
          style={{
            padding: "10px 20px",
            fontSize: "16px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: selectedFile && wasmReady ? "pointer" : "not-allowed"
          }}
        >
          {wasmReady ? "🔒 Encrypt File" : "⏳ Loading WASM..."}
        </button>

        {privateKey && (
          <div style={{ marginTop: "20px", padding: "15px", background: "#ffe0e0", borderRadius: "5px" }}>
            <strong>⚠️ SAVE THIS PRIVATE KEY:</strong>
            <pre style={{ fontSize: "10px", wordBreak: "break-all", background: "#fff", padding: "10px", borderRadius: "3px" }}>
              {privateKey}
            </pre>
            <button
              onClick={() => navigator.clipboard.writeText(privateKey)}
              style={{ padding: "5px 10px", cursor: "pointer" }}
            >
              📋 Copy to Clipboard
            </button>
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* DECRYPTION SECTION */}
      {/* ========================================== */}
      {encryptedBlob && (
        <div style={{ border: "2px solid #2196F3", padding: "20px", borderRadius: "8px" }}>
          <h2>🔓 Decrypt</h2>

          <label>
            <strong>Encrypted File:</strong><br />
            <input
              type="file"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const buffer = await file.arrayBuffer();
                  setEncryptedBlob(new Uint8Array(buffer));
                }
              }}
              disabled={!wasmReady}
              style={{ marginTop: "5px", marginBottom: "20px" }}
            />
          </label>

          <br /><br />

          <label>
            <strong>Symmetric Algorithm (must match encryption):</strong><br />
            <select
              value={decryptSymAlgo}
              onChange={(e) => setDecryptSymAlgo(e.target.value)}
              style={{ padding: "5px", marginTop: "5px" }}
            >
              <option value="ChaCha20">ChaCha20-Poly1305</option>
              <option value="AES-GCM">AES-256-GCM</option>
            </select>
          </label>

          <br /><br />

          <label>
            <strong>Post-Quantum Algorithm (must match encryption):</strong><br />
            <select
              value={decryptPqcAlgo}
              onChange={(e) => setDecryptPqcAlgo(e.target.value)}
              style={{ padding: "5px", marginTop: "5px" }}
            >
              <option value="ML-KEM-768">ML-KEM-768</option>
              <option value="ML-KEM-1024">ML-KEM-1024</option>
            </select>
          </label>

          <br /><br />

          <button
            onClick={handleDecrypt}
            style={{
              padding: "10px 20px",
              fontSize: "16px",
              backgroundColor: "#2196F3",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer"
            }}
          >
            🔓 Decrypt File
          </button>
        </div>
      )}
    </div>
  );
}
