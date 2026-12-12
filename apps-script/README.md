# Site visit bookings → Google Sheet

Every "Book a site visit" popup and the booking forms on the project pages send
the visitor's details to a Google Apps Script web app, which adds a row to a
Google Sheet. Setup takes about 5 minutes and is done once.

## 1. Create the sheet and add the script

1. Sign in to the Google account that should own the leads, and create a new
   Google Sheet named **SV Developers – Site Visits**.
2. In the sheet, open **Extensions → Apps Script**.
3. Delete the sample code, paste in all of `site-visit-booking.gs`, and click **Save**.
4. Optional: to get an email for every booking, type the office email address
   between the quotes in `var NOTIFY_EMAIL = '';`, then save.
5. In the function menu at the top, choose **setup** and click **Run**. Google asks
   for permission the first time: choose your account → **Advanced** →
   **Go to (project name)** → **Allow**. The sheet now has a **Site Visits** tab
   with headers, a Status dropdown and highlighting for new bookings.

## 2. Publish it as a web app

1. Click **Deploy → New deployment**, click the gear icon and pick **Web app**.
2. Set **Execute as: Me** and **Who has access: Anyone**. ("Anyone" is needed so
   website visitors can submit; they can only add rows, never read the sheet.)
3. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
4. Open that URL in a browser. You should see
   `{"ok":true,"service":"SV Developers site visit bookings"}`.

## 3. Connect the website

1. Open `assets/site-visit.js` and paste the URL between the quotes:
   `var ENDPOINT = 'https://script.google.com/macros/s/…/exec';`
2. Commit and push. Vercel redeploys the site.
3. Submit a test booking on the live site and check that a row appears.

Until `ENDPOINT` is filled in, bookings still go to the old Google Form, so no
lead is lost in between.

## Changing the script later

After editing the script, use **Deploy → Manage deployments → (pencil) →
Version: New version → Deploy**. This keeps the same URL, so the website needs
no change. Creating a *new* deployment instead gives a new URL.

## What each row holds

Booking ID, time submitted, name, phone, project, preferred visit date and time,
Status (for the sales team: New, Called, Visit confirmed, Visited, Not
interested, No answer, Booked plot), Assigned to, Notes, which form was used
(popup or page) and on which page, and the ad source (UTM tags, Google Ads
`gclid`, Meta `fbclid`, referrer, landing page). "Duplicate of" shows the
earlier booking ID when the same number books twice within 24 hours.

## Tracking

A successful save pushes `site_visit_form_submit` to the GTM dataLayer with
`project`, `form_location` (`popup` or `page`), `visit_date` and `booking_id`.
Opening the popup pushes `site_visit_popup_open`. Use the submit event, not
clicks on the old Google Form link, as the lead conversion in GA4 and Google Ads.
