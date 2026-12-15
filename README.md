# Mikastudios booking site: test setup

1. **Supabase** (database): create a project, open SQL Editor, run `schema.sql`. Copy the project URL (`SUPABASE_URL`) and service role key (`SUPABASE_SERVICE_KEY`).
2. **Payfast sandbox**: log in at sandbox.payfast.co.za, copy the test merchant ID and key, and set a passphrase under Settings.
3. **Resend** (email): create an API key. Verify your domain before emailing real clients, and set EMAIL_FROM to an address on it.
4. **Netlify** (hosting): put this folder in a GitHub repository and import it into Netlify. Add every variable in `.env.example` under Environment variables (`SITE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `PAYFAST_MERCHANT_ID`, `PAYFAST_MERCHANT_KEY`, `PAYFAST_PASSPHRASE`, `PAYFAST_LIVE`, `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_EMAIL` and `STUDIO_ADDRESS`), then deploy. Set SITE_URL to the deployed address (no trailing slash) and deploy again.
5. **Test**: book a slot and pay in the sandbox. Check that both emails arrive, the row in `bookings` says `paid`, and the slot shows as booked.

## Going live
Swap in the live Payfast merchant ID, key and passphrase, set PAYFAST_LIVE=true, and enable Apple Pay in the Payfast account.

Never commit real keys to GitHub.
