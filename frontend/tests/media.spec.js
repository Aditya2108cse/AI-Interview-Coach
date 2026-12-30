import {test,expect} from "@playwright/test";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {writeFileSync} from "node:fs";
// Deterministic non-silent fake audio capture so the meter assertion does not
// depend on Chromium's default synthetic-device tone timing.
const fixture=join(tmpdir(),"coach-mic-"+process.pid+".wav"),rate=16000,count=rate*6;
const wav=Buffer.alloc(44+count*2);
wav.write("RIFF",0);wav.writeUInt32LE(wav.length-8,4);wav.write("WAVEfmt ",8);
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);
wav.write("data",36);wav.writeUInt32LE(count*2,40);
for(let i=0;i<count;i++)wav.writeInt16LE(Math.round(6000*Math.sin(i*2*Math.PI*(260+35*Math.sin(i/rate))/rate)),44+i*2);
writeFileSync(fixture,wav);
test.use({launchOptions:{...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox","--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream","--use-file-for-fake-audio-capture="+fixture]}});

async function enterRoom(page,suffix){
 await page.goto("/register");
 const email="media-"+suffix+"-"+Date.now()+"@example.test";
 await page.getByLabel("Full name").fill("Media Candidate");
 await page.getByLabel("Email address").fill(email);
 await page.getByLabel("Password",{exact:true}).fill("secure-test-password");
 await page.getByRole("button",{name:"Create account"}).click();
 await expect(page.getByRole("heading",{name:"Welcome back"})).toBeVisible();
 await page.getByLabel("Email address").fill(email);
 await page.getByLabel("Password",{exact:true}).fill("secure-test-password");
 await page.getByRole("button",{name:"Sign in"}).click();
 await expect(page.getByRole("heading",{name:"Welcome back, Media"})).toBeVisible();
 await page.getByRole("link",{name:"New interview"}).click();
 for(let n=0;n<4;n++)await page.getByRole("button",{name:"Continue",exact:true}).click();
 await expect(page.getByRole("button",{name:"Turn camera on"})).toBeVisible();
 await page.getByRole("button",{name:"Start interview",exact:true}).click();
 await expect(page.getByText(/INTERVIEW QUESTION/)).toBeVisible();
}
test("live self-view and microphone test release hardware; speech network error offers local fallback",async({page,context})=>{
 await context.grantPermissions(["camera","microphone"]);
 await page.addInitScript(()=>{
  window.__testTracks=[];
  const actual=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia=async constraints=>{
   if(window.__denyCamera&&constraints.video)throw new DOMException("Denied","NotAllowedError");
   const capture=constraints.audio?{...constraints,audio:{...constraints.audio,echoCancellation:false,noiseSuppression:false,autoGainControl:false}}:constraints;
   const stream=await actual(capture);window.__testTracks.push(...stream.getTracks());return stream;
  };
  // Simulate the exact provider failure reported by the user.
  window.SpeechRecognition=class{
   start(){setTimeout(()=>this.onerror?.({error:"network"}),25);}
   stop(){this.onend?.();}
   abort(){}
  };
  // The ASR model is not downloaded in CI. Mock only its worker protocol;
  // camera, microphone capture, MediaRecorder and audio decoding are real
  // Chromium media pipelines using synthetic devices.
  const BrowserWorker=window.Worker;
  window.Worker=class extends BrowserWorker{
   constructor(url,options){
    if(String(url).includes("transcription.worker")){
     const fake={
      postMessage(data){
       if(data.type==="prepare")queueMicrotask(()=>fake.onmessage?.({data:{type:"ready"}}));
       if(data.type==="transcribe"){
        window.__pcmLength=new Float32Array(data.audio).length;
        queueMicrotask(()=>fake.onmessage?.({data:{type:"result",id:data.id,text:"the fixture was transcribed"}}));
       }
      },terminate(){}
     };return fake;
    }
    super(url,options);
   }
  };
 });
 await enterRoom(page,"preview");
 await page.getByRole("button",{name:"Turn camera on"}).click();
 await expect(page.getByText("Live · You")).toBeVisible();
 await expect.poll(()=>page.locator("video").evaluate(v=>v.videoWidth)).toBeGreaterThan(0);
 await page.getByRole("button",{name:"Test microphone"}).click();
 await expect(page.locator("meter")).toBeVisible();
 await expect.poll(()=>page.locator("meter").evaluate(m=>m.value)).toBeGreaterThan(0);
 await page.getByRole("button",{name:"Stop mic test"}).click();
 await expect.poll(()=>page.evaluate(()=>window.__testTracks.filter(t=>t.kind==="audio").every(t=>t.readyState==="ended"))).toBe(true);
 await page.getByLabel("Your answer").fill("Initial draft.");
 await page.getByRole("button",{name:"Speak answer"}).click();
 await expect(page.getByText(/speech service could not connect/)).toBeVisible();
 await expect(page.getByLabel("Your answer")).toHaveValue("Initial draft.");
 await page.getByRole("button",{name:"Use device transcription"}).click();
 await expect(page.getByRole("combobox",{name:"Transcription method"})).toHaveValue("local");
 await page.getByRole("button",{name:"Prepare device transcription"}).click();
 await expect(page.getByText("Device transcription ready",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Speak answer"}).click();
 await expect(page.getByRole("button",{name:"Stop recording"})).toBeVisible();
 await expect(page.getByRole("button",{name:"Submit answer"})).toBeDisabled();
 await page.waitForTimeout(1200); // synthetic microphone needs enough samples for the recording
 await page.getByRole("button",{name:"Stop recording"}).click();
 await expect(page.getByLabel("Your answer")).toHaveValue("Initial draft. the fixture was transcribed");
 expect(await page.evaluate(()=>window.__pcmLength)).toBeGreaterThan(4800);
 await expect(page.getByText("Live · You")).toBeVisible();
 await page.getByRole("button",{name:"Pause interview"}).click();
 await expect(page.getByRole("button",{name:"Resume interview"})).toBeVisible();
 await expect(page.getByText("Camera off",{exact:true})).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>window.__testTracks.every(t=>t.readyState==="ended"))).toBe(true);
 await page.getByRole("button",{name:"Resume interview"}).click();
 await page.evaluate(()=>window.__denyCamera=true);
 await page.getByRole("button",{name:"Turn camera on"}).click();
 await expect(page.getByText(/Camera permission denied or blocked/)).toBeVisible();
 await expect(page.getByLabel("Your answer")).toHaveValue("Initial draft. the fixture was transcribed");
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("real speech worker handles a blocked model download without capturing audio",async({page,context})=>{
 let requested=false;
 await context.route("https://huggingface.co/**",route=>{requested=true;return route.abort();});
 await page.addInitScript(()=>{
  window.SpeechRecognition=class{start(){}stop(){}abort(){}};
 });
 await enterRoom(page,"download-fail");
 await page.getByRole("combobox",{name:"Transcription method"}).selectOption("local");
 await page.getByRole("button",{name:"Prepare device transcription"}).click();
 await expect(page.getByText(/speech model could not be downloaded or initialized/)).toBeVisible({timeout:30000});
 expect(requested).toBe(true);
 await expect(page.getByRole("button",{name:"Prepare device transcription"})).toBeEnabled();
 await expect(page.getByRole("button",{name:"Speak answer"})).toBeDisabled();
 await expect(page.getByLabel("Your answer")).toBeEnabled();
});
