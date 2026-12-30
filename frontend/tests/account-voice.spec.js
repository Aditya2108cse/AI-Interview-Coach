import {test,expect} from "@playwright/test";
import {prepareSpeechText,availableVoices} from "../src/services/playback.js";

test("technical speech pronunciation and language-aware voice ranking",()=>{
 expect(prepareSpeechText("Compare SQL, DBMS, TCP/IP, C++, C#, and O(n²) in Node.js.","en-IN")).toBe("Compare S Q L, D B M S, T C P slash I P, C plus plus, C sharp, and big O of n squared in Node J S.");
 expect(prepareSpeechText("SQL और API","hi-IN")).toBe("SQL और API");
 const voices=[{name:"Hindi",lang:"hi-IN"},{name:"US",lang:"en-US",localService:true},{name:"India natural",lang:"en-IN",localService:true}];
 expect(availableVoices(voices,"en-IN").map(x=>x.voice.name)).toEqual(["India natural","US"]);
});

test("password visibility, one-time recovery, and question playback preferences",async({page})=>{
 await page.addInitScript(()=>{
  window.__utterances=[];
  const voices=[{name:"Indian English",lang:"en-IN",voiceURI:"india",localService:true,default:true},{name:"British English",lang:"en-GB",voiceURI:"uk",localService:true,default:false}];
  Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{
   getVoices:()=>voices,addEventListener(){},removeEventListener(){},cancel(){},
   speak(u){window.__utterances.push({text:u.text,lang:u.lang,rate:u.rate,volume:u.volume,voice:u.voice?.voiceURI});setTimeout(()=>u.onend?.(),30);}
  }});
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 const email="recovery-"+Date.now()+"@example.test",old="before-reset-123",next="after-reset-456";
 await page.goto("/register");
 await page.getByLabel("Full name").fill("Recovery Candidate");
 await page.getByLabel("Email address").fill(email);
 await page.getByLabel("Password",{exact:true}).fill(old);
 await page.getByRole("button",{name:"Show password",exact:true}).click();
 await expect(page.getByLabel("Password",{exact:true})).toHaveAttribute("type","text");
 await page.getByRole("button",{name:"Hide password",exact:true}).click();
 await expect(page.getByLabel("Password",{exact:true})).toHaveValue(old);
 await page.getByRole("button",{name:"Create account"}).click();
 await expect(page.getByRole("heading",{name:"Welcome back",exact:true})).toBeVisible();
 await page.getByLabel("Password",{exact:true}).fill(old);
 await page.getByRole("button",{name:"Show password",exact:true}).click();
 await expect(page.getByLabel("Password",{exact:true})).toHaveAttribute("type","text");
 await page.getByRole("button",{name:"Sign in",exact:true}).click();
 await page.getByRole("link",{name:"Settings",exact:true}).click();
 await page.getByLabel("Current password",{exact:true}).fill(old);
 await page.getByRole("button",{name:"Generate recovery key"}).click();
 await expect(page.getByTestId("recovery-key")).toHaveValue(/^rc_/);
 const key=await page.getByTestId("recovery-key").inputValue();
 await page.getByRole("button",{name:"I saved it"}).click();
 await page.getByRole("button",{name:"Sign out",exact:true}).first().click();
 await page.getByRole("link",{name:"Forgot password?"}).click();
 await expect(page.getByText(/Email recovery is not configured/)).toBeVisible();
 await page.getByRole("link",{name:"Use a saved recovery key"}).click();
 await page.getByLabel("Email address").fill(email);
 await page.getByLabel("Recovery key or reset token").fill(key);
 await page.getByLabel("New password",{exact:true}).fill(next);
 await page.getByLabel("Confirm new password",{exact:true}).fill(next);
 await page.getByRole("button",{name:"Reset password",exact:true}).click();
 await expect(page.getByText("Password updated. Sign in with your new password.")).toBeVisible();
 await page.getByLabel("Password",{exact:true}).fill(next);
 await page.getByRole("button",{name:"Sign in",exact:true}).click();
 await page.getByRole("link",{name:"New interview"}).click();
 for(let n=0;n<4;n++)await page.getByRole("button",{name:"Continue",exact:true}).click();
 await page.getByRole("button",{name:"Start interview",exact:true}).click();
 await expect(page.getByText(/INTERVIEW QUESTION/)).toBeVisible();
 await page.getByText("Voice settings",{exact:true}).click();
 await page.getByLabel("Interviewer voice").selectOption("uk");
 await page.getByLabel("Speech speed").fill("0.8");
 await page.getByLabel("Playback volume").fill("0.7");
 await page.getByRole("button",{name:"Preview current question"}).click();
 await expect.poll(()=>page.evaluate(()=>window.__utterances.at(-1))).toMatchObject({lang:"en-GB",voice:"uk",rate:.8,volume:.7});
 await page.reload();
 await expect(page.getByText(/INTERVIEW QUESTION/)).toBeVisible();
 await page.getByText("Voice settings",{exact:true}).click();
 await expect(page.getByLabel("Interviewer voice")).toHaveValue("uk");
 await expect(page.getByLabel("Speech speed")).toHaveValue("0.8");
});
