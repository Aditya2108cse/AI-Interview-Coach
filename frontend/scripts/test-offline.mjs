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
 await page.getByRole("button",{name:"Practice 5 questions"}).click();
 await page.getByRole("textbox",{name:"Your answer"}).fill("ArrayList preserves order and duplicates. HashSet provides uniqueness and membership.");
 await page.getByRole("button",{name:"Check concept coverage"}).click();
 await page.getByText(/Recognized .* reference concept groups/).waitFor();
 await page.getByRole("button",{name:"Bookmark",exact:true}).click();
 await page.getByRole("button",{name:"Mark reviewed",exact:true}).click();
 await page.goto("http://127.0.0.1:8100/placement");
 await page.getByRole("heading",{name:"Placement preparation"}).waitFor();
 await page.getByRole("link",{name:"Saved questions"}).click();
 await page.getByRole("button",{name:"Practice 1 question"}).waitFor();
 await page.getByRole("button",{name:"Reviewed",exact:true}).waitFor();
 const width=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));
 if(width.document>width.viewport)throw new Error("Offline page overflows viewport.");
 console.log("PASS: production-built public PWA reloads offline and evaluates concept coverage and preserves review marks offline at 390px.");
}finally{await browser.close()}
