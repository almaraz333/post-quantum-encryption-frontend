import { useState } from "react";
import { downloadFile } from "~/utils";

export const useDecrypt = (wasmReady: boolean) => {
  const [decryptPrivateKey, setDecryptPrivateKey] = useState<string>("");
  const [decryptSymAlgo, setDecryptSymAlgo] = useState("ChaCha20");
  const [decryptPqcAlgo, setDecryptPqcAlgo] = useState("ML-KEM-768");
  const [decryptFile, setDecryptFile] = useState<File | null>(null);

  const fileDecrypt = async () => {
    if (!decryptFile || !decryptPrivateKey || !wasmReady) return;

    const arrayBuffer = await decryptFile.arrayBuffer();
    const encryptedData = new Uint8Array(arrayBuffer);

    const config = {
      symmetricAlgo: decryptSymAlgo,
      quantumAlgo: decryptPqcAlgo,
      privateKey: decryptPrivateKey,
    };

    const result = window.DecryptFile(config, encryptedData);

    if (result.error) {
      alert("Decryption failed: " + result.error);
      return;
    }

    const originalName = decryptFile.name.replace('.encrypted', '');
    downloadFile(result.data, "decrypted-" + originalName);
  }

  return { fileDecrypt, decryptFile, decryptPqcAlgo, decryptPrivateKey, decryptSymAlgo, setDecryptFile, setDecryptPqcAlgo, setDecryptPrivateKey, setDecryptSymAlgo }
};

