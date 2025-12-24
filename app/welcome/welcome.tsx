import { useCopyToClipboard, useDecrypt, useLoadWASM, useEncrypt } from '~/hooks';

declare global {
  interface Window {
    Go: any;
    EncryptFile: (config: any, data: Uint8Array) => any;
    DecryptFile: (config: any, data: Uint8Array) => any;
  }
}

export function Welcome() {

  const { isMounted, wasmReady } = useLoadWASM()
  const { copied, copyToClipboard } = useCopyToClipboard()
  const { fileDecrypt, decryptFile, decryptPqcAlgo, decryptPrivateKey, decryptSymAlgo, setDecryptFile, setDecryptPqcAlgo, setDecryptPrivateKey, setDecryptSymAlgo } = useDecrypt(wasmReady)
  const { encrypt, encryptPqcAlgo, encryptSymAlgo, encryptPrivateKey, selectedFile, setEncryptPqcAlgo, setEncryptSymAlgo, setSelectedFile } = useEncrypt(wasmReady)




  if (!isMounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-bg to-dark-bg-secondary flex items-center justify-center text-neon-green font-mono">
        <div className="text-center">
          <div className="text-5xl mb-5">⏳</div>
          <div className="text-xl tracking-widest">INITIALIZING...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-bg to-dark-bg-secondary py-10 px-5 font-mono text-gray-200">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 border-b-2 border-neon-green pb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-neon-green to-neon-cyan bg-clip-text text-transparent mb-3 tracking-wider">
            QUANTUM VAULT
          </h1>
          <p className="text-gray-500 text-sm tracking-widest uppercase">
            Post-Quantum Cryptographic File System
          </p>
          <div className={`mt-4 inline-block px-5 py-2 rounded-full text-xs tracking-wide border ${wasmReady
            ? 'bg-neon-green/10 border-neon-green text-neon-green'
            : 'bg-neon-red/10 border-neon-red text-neon-red'
            }`}>
            {wasmReady ? '● SYSTEM ONLINE' : '○ LOADING CORE...'}
          </div>
        </div>

        {/* Encryption Section */}
        <div className="bg-neon-green/5 border border-neon-green rounded-xl p-8 mb-10 shadow-lg shadow-neon-green/20">
          <h2 className="text-neon-green text-2xl mb-6 tracking-widest flex items-center gap-3">
            <span className="text-3xl">🔒</span> ENCRYPT
          </h2>

          <div className="mb-5">
            <label className="block text-neon-green mb-2 text-sm tracking-wide">
              ▸ SELECT FILE
            </label>
            <input
              type="file"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              disabled={!wasmReady}
              className="w-full p-3 bg-black/50 border border-gray-600 rounded-md text-gray-200 cursor-pointer disabled:cursor-not-allowed file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-neon-green/20 file:text-neon-green file:cursor-pointer hover:file:bg-neon-green/30"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <div>
              <label className=" block text-neon-green mb-2 text-sm tracking-wide">
                ▸ SYMMETRIC CIPHER
              </label>
              <select
                value={encryptSymAlgo}
                onChange={(e) => setEncryptSymAlgo(e.target.value)}
                className="w-full p-3 bg-black/50 border border-gray-600 rounded-md text-gray-200 cursor-pointer focus:outline-none focus:border-neon-green"
              >
                <option value="ChaCha20">ChaCha20-Poly1305</option>
                <option value="AES-GCM">AES-256-GCM</option>
              </select>
            </div>

            <div>
              <label className="block text-neon-green mb-2 text-sm tracking-wide">
                ▸ QUANTUM ALGORITHM
              </label>
              <select
                value={encryptPqcAlgo}
                onChange={(e) => setEncryptPqcAlgo(e.target.value)}
                className="w-full p-3 bg-black/50 border border-gray-600 rounded-md text-gray-200 cursor-pointer focus:outline-none focus:border-neon-green"
              >
                <option value="ML-KEM-768">ML-KEM-768 (Standard)</option>
                <option value="ML-KEM-1024">ML-KEM-1024 (High Security)</option>
              </select>
            </div>
          </div>

          <button
            onClick={encrypt}
            disabled={!selectedFile || !wasmReady}
            className={` w-full p-4 text-base font-bold tracking-widest rounded-lg uppercase transition-all ${selectedFile && wasmReady
              ? 'bg-gradient-to-r from-neon-green to-neon-cyan text-black hover:shadow-lg hover:shadow-neon-green/50 cursor-pointer'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
              }`}
          >
            {wasmReady ? '▸ ENCRYPT FILE' : '⏳ LOADING...'}
          </button>

          {encryptPrivateKey && (
            <div className="mt-6 p-5 bg-neon-red/10 border border-neon-red rounded-lg shadow-lg shadow-neon-red/30">
              <div className="text-neon-red font-bold mb-4 text-sm tracking-widest">
                ⚠ PRIVATE KEY - STORE SECURELY
              </div>
              <pre className="text-xs break-all bg-black/70 p-4 rounded-md text-neon-green leading-relaxed max-h-36 overflow-auto border border-gray-800 scrollbar-custom">
                {encryptPrivateKey}
              </pre>
              <button
                onClick={() => copyToClipboard(encryptPrivateKey)}
                className={`mt-4 px-5 py-2 rounded-md text-xs tracking-wide font-bold transition-all border ${copied
                  ? 'bg-neon-green/20 border-neon-green text-neon-green'
                  : 'bg-neon-red/20 border-neon-red text-neon-red hover:bg-neon-red/30'
                  }`}
              >
                {copied ? '✓ COPIED' : '📋 COPY TO CLIPBOARD'}
              </button>
            </div>
          )}
        </div>

        {/* Decryption Section */}
        <div className="bg-neon-cyan/5 border border-neon-cyan rounded-xl p-8 shadow-lg shadow-neon-cyan/20">
          <h2 className="text-neon-cyan text-2xl mb-6 tracking-widest flex items-center gap-3">
            <span className="text-3xl">🔓</span> DECRYPT
          </h2>

          <div className="mb-5">
            <label className="block text-neon-cyan mb-2 text-sm tracking-wide">
              ▸ ENCRYPTED FILE
            </label>
            <input
              type="file"
              onChange={(e) => setDecryptFile(e.target.files?.[0] || null)}
              disabled={!wasmReady}
              className="w-full p-3 bg-black/50 border border-gray-600 rounded-md text-gray-200 cursor-pointer disabled:cursor-not-allowed file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-neon-cyan/20 file:text-neon-cyan file:cursor-pointer hover:file:bg-neon-cyan/30"
            />
          </div>

          <div className="mb-5">
            <label className="block text-neon-cyan mb-2 text-sm tracking-wide">
              ▸ PRIVATE KEY
            </label>
            <textarea
              rows={4}
              className="w-full font-mono text-xs p-4 bg-black/50 border border-gray-600 rounded-md text-neon-green resize-y focus:outline-none focus:border-neon-cyan scrollbar-custom"
              value={decryptPrivateKey}
              onChange={(e) => setDecryptPrivateKey(e.target.value)}
              placeholder="Paste your private key here..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <div>
              <label className="block text-neon-cyan mb-2 text-sm tracking-wide">
                ▸ SYMMETRIC CIPHER
              </label>
              <select
                value={decryptSymAlgo}
                onChange={(e) => setDecryptSymAlgo(e.target.value)}
                className="w-full p-3 bg-black/50 border border-gray-600 rounded-md text-gray-200 cursor-pointer focus:outline-none focus:border-neon-cyan"
              >
                <option value="ChaCha20">ChaCha20-Poly1305</option>
                <option value="AES-GCM">AES-256-GCM</option>
              </select>
            </div>

            <div>
              <label className="block text-neon-cyan mb-2 text-sm tracking-wide">
                ▸ QUANTUM ALGORITHM
              </label>
              <select
                value={decryptPqcAlgo}
                onChange={(e) => setDecryptPqcAlgo(e.target.value)}
                className="w-full p-3 bg-black/50 border border-gray-600 rounded-md text-gray-200 cursor-pointer focus:outline-none focus:border-neon-cyan"
              >
                <option value="ML-KEM-768">ML-KEM-768</option>
                <option value="ML-KEM-1024">ML-KEM-1024</option>
              </select>
            </div>
          </div>

          <button
            onClick={fileDecrypt}
            disabled={!decryptFile || !decryptPrivateKey || !wasmReady}
            className={`w-full p-4 text-base font-bold tracking-widest rounded-lg uppercase transition-all ${decryptFile && decryptPrivateKey && wasmReady
              ? 'bg-gradient-to-r from-neon-cyan to-neon-green text-black hover:shadow-lg hover:shadow-neon-cyan/50 cursor-pointer'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
              }`}
          >
            ▸ DECRYPT FILE
          </button>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 pt-5 border-t border-gray-800 text-gray-600 text-xs tracking-wide">
          QUANTUM-RESISTANT ENCRYPTION • ML-KEM • AES-256 • ChaCha20
        </div>
      </div>
    </div>
  );
}
