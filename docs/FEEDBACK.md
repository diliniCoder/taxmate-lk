# Feedback to a Google Sheet

TaxMate's "Send feedback" form adds one row to a Google Sheet for each message:

| Time | Rating | Comment | Language |
| --- | --- | --- | --- |
| 12/12/2026 01:40 | Very useful | Clear and quick. | en |

How it works: the app sends the rating, the comment and the language to a small Google Apps
Script attached to the Sheet. The script adds the row. Nothing else is sent, and the person's
tax answers never leave their device.

## Set it up (about 5 minutes)

1. Create a new Google Sheet, for example "TaxMate feedback".
2. In the Sheet, open **Extensions > Apps Script**.
3. Delete what's in the editor, paste the script below, and press **Save**.
4. Press **Deploy > New deployment**. Click the gear next to "Select type" and pick **Web app**.
5. Set **Execute as** to **Me**, and **Who has access** to **Anyone**. Press **Deploy**.
6. Google asks you to allow the script to edit your spreadsheets. Allow it. (You may see
   "Google hasn't verified this app": choose **Advanced**, then **Go to ... (unsafe)**. It's your
   own script.)
7. Copy the **Web app URL**. It ends in `/exec`.
8. In `apps/web`, copy `.env.example` to `.env` and paste the URL:

   ```
   VITE_FEEDBACK_URL=https://script.google.com/macros/s/XXXXXXXX/exec
   ```

9. Restart `npm run dev`. The feedback form now shows a **Send** button.
   For Docker, pass it at build time: `docker build --build-arg VITE_FEEDBACK_URL=... -f apps/web/Dockerfile .`

To test, send one message from the app and check that a row appears in the "Feedback" tab.

## The script

```js
/** @OnlyCurrentDoc */
// TaxMate LK feedback: adds one row per message to the "Feedback" tab of this Sheet.
// The line above limits the script to this one Sheet, not every Sheet in your Google Drive.
const SHEET_NAME = "Feedback";
const RATINGS = ["Not useful", "Somewhat useful", "Very useful"];
const MAX_BODY = 10000; // characters; a real message is far smaller
const MAX_PER_HOUR = 30; // rows; stops a script from filling the Sheet with spam

function doPost(e) {
  const body = e && e.postData ? String(e.postData.contents || "") : "";
  if (body.length > MAX_BODY) return ContentService.createTextOutput("too large");

  let data;
  try {
    data = JSON.parse(body);
  } catch (err) {
    return ContentService.createTextOutput("bad request");
  }
  if (!data || typeof data !== "object") return ContentService.createTextOutput("bad request");

  const rating = RATINGS.includes(data.rating) ? data.rating : "";
  const comment = clean(String(data.comment || "").trim().slice(0, 2000));
  const lang = data.lang === "si" ? "si" : "en";
  if (!rating && !comment) return ContentService.createTextOutput("empty");

  // A lock stops two messages arriving at once from writing to the same row.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return ContentService.createTextOutput("busy");
  try {
    if (tooMany()) return ContentService.createTextOutput("slow down");
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) sheet.appendRow(["Time", "Rating", "Comment", "Language"]);
    sheet.appendRow([new Date(), rating, comment, lang]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput("ok");
}

// Counts rows added this hour. Past the limit, new messages are dropped until the next hour.
function tooMany() {
  const cache = CacheService.getScriptCache();
  const key = "rows-" + Math.floor(Date.now() / 3600000);
  const count = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(count), 3700);
  return count > MAX_PER_HOUR;
}

// Text that starts with = + - or @ (even after spaces), or with a tab or line break, could run as a
// formula in the Sheet or in Excel after a CSV download. A leading ' keeps it as plain text.
function clean(text) {
  return /^(\s*[=+\-@]|[\t\r\n])/.test(text) ? "'" + text : text;
}
```

## Good to know

- **Who can add rows:** "Anyone" means anyone with the URL can post to it, which is what lets
  visitors send feedback without signing in. The URL is part of the public page, so it is not a
  secret, and it only lets someone add a feedback row: it can't read, change or delete anything.
  The script accepts a known rating and a comment of up to 2,000 characters, and at most 30 rows an
  hour (change `MAX_PER_HOUR` to suit). If you still get spam, make a new deployment (new URL) and
  update `VITE_FEEDBACK_URL`.
- **Only this Sheet:** `/** @OnlyCurrentDoc */` at the top asks Google for access to this one Sheet
  instead of all your Sheets. Google asks you to allow it again after you add that line.
- **Reading feedback:** treat links in comments like links in any email from a stranger.
- **Changing the script:** after editing, use **Deploy > Manage deployments > Edit > New version**,
  or the old code keeps running.
- **Privacy:** the page's security policy (`vercel.json`, and `apps/web/nginx.conf` for Docker) only lets it send data to Google
  Apps Script, and the app only sends when someone presses Send in the feedback form.
- **Why the app can't confirm delivery:** Apps Script doesn't allow the page to read its reply, so the
  app shows "sent" once the request goes out. Check the Sheet when you test.
