import { useState } from "react";
import { downloadFile } from "~/utils";

export const useEncrypt = (wasmReady: boolean) => {
  // File management
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [encryptPrivateKey, setEncryptPrivateKey] = useState<string>("");

  // Encryption settings
  const [encryptSymAlgo, setEncryptSymAlgo] = useState("ChaCha20");
  const [encryptPqcAlgo, setEncryptPqcAlgo] = useState("ML-KEM-768");

  const encrypt = async () => {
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

    setEncryptPrivateKey(result.privateKey);

    downloadFile(result.data, selectedFile.name + ".encrypted");
  }

  return { encrypt, encryptPqcAlgo, encryptSymAlgo, encryptPrivateKey, selectedFile, setEncryptPqcAlgo, setEncryptSymAlgo, setSelectedFile }
};

