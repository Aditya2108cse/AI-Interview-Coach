import { chromium } from "playwright";
const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{});
try {
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage();
 await page.goto("http://127.0.0.1:8100/offline");
 await page.getByRole("heading",{name:"Question bank"}).waitFor();
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await context.setOffline(true);
 await page.reload();
 await page.getByRole("heading",{name:"Question bank"}).waitFor();
 await page.getByRole("combobox",{name:"Subject",exact:true}).selectOption("Java");
 await page.getByRole("button",{name:"Practice 3 questions"}).click();
 await page.getByRole("textbox",{name:"Your answer"}).fill("ArrayList preserves order and duplicates. HashSet provides uniqueness and membership.");
 await page.getByRole("button",{name:"Check concept coverage"}).click();
 await page.getByText(/Recognized .* reference concept groups/).waitFor();
 const width=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));
 if(width.document>width.viewport)throw new Error("Offline page overflows viewport.");
 console.log("PASS: production-built public PWA reloads offline and evaluates concept coverage at 390px.");
}finally{await browser.close()}
