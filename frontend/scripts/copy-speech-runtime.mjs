// Bundle the executable runtime from the pinned npm package, not from a remote CDN.
// The speech model itself is fetched only after the candidate explicitly opts in.
import {mkdirSync,copyFileSync,readFileSync} from "node:fs";
const pkg=JSON.parse(readFileSync("node_modules/@huggingface/transformers/package.json","utf8"));
if(pkg.version!=="3.8.1")throw new Error("Update the pinned runtime paths and worker together.");
const dest="public/speech-runtime/3.8.1";
mkdirSync(dest,{recursive:true});
for(const name of ["ort-wasm-simd-threaded.jsep.mjs","ort-wasm-simd-threaded.jsep.wasm"]){
 copyFileSync("node_modules/@huggingface/transformers/dist/"+name,dest+"/"+name);
}
