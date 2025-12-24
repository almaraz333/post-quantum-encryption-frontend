import { useEffect, useState } from "react";

export const useLoadWASM = () => {

  const [isMounted, setIsMounted] = useState(false);
  const [wasmReady, setWasmReady] = useState(false);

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

  return { isMounted, wasmReady }
}
