import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
 plugins:[react(),tailwindcss()],
 // The speech runtime is copied once as a lazy same-origin asset.
 optimizeDeps:{include:["@huggingface/transformers"]},
 resolve:{conditions:["module","browser","development|production","onnxruntime-web-use-extern-wasm"]},
 server:{proxy:{"/api":{target:"http://127.0.0.1:8000",changeOrigin:true,rewrite:path=>path.replace(/^\/api/,"")}}},
});
