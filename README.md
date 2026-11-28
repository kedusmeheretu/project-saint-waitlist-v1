# Project Saint: Waitlist Site

> Independent streetwear from the DMV. Join the waitlist for early access to Collection 001.

**Live site:** [projectsaint.io](https://projectsaint.io)

A two-page waitlist site for Project Saint, an independent streetwear brand. A full-screen video landing page leads to an email signup page. Signups are sent to a Mailchimp audience through a serverless function, so the API key never reaches the browser.

---

## Features

- **Landing page** with full-screen looping hero video, animated chrome logo, and a "Join waitlist" call to action
- **Waitlist page** with split-screen layout (editorial image + signup form)
- **Serverless signup endpoint** (Netlify Function) that adds emails to Mailchimp
- **Server-side validation**: method check, email format check, normalization (trim + lowercase)
- **Idempotent subscribes**: uses Mailchimp's `PUT` upsert keyed on an MD5 subscriber hash, so repeat signups don't create duplicates or errors
- **Form UX**: loading state, disabled button during submit, and `aria-live` status messages for success, API errors, and network errors
- **Responsive design**: mobile layout with a pinned CTA button and safe-area handling for notched phones

## Tech Stack

| Layer | Tool |
| --- | --- |
| Front end | HTML5, CSS3, vanilla JavaScript (no framework) |
| Backend | Netlify Functions (Node.js serverless) |
| Email list | Mailchimp Marketing API v3 |
| Hosting / DNS / SSL | Netlify |

## Project Structure

```
.
├── index.html              # Landing page (hero video + CTA)
├── waitlist.html           # Signup page
├── style.css               # Shared styles (dark/light themes, responsive)
├── script.js               # Form handling and fetch to the serverless function
├── netlify.toml            # Netlify config (functions directory)
├── assets/                 # Logo, favicon, hero video, waitlist image
└── netlify/
    └── functions/
        └── subscribe.js    # POST endpoint that talks to Mailchimp
```

## How It Works

1. The visitor enters their email on `waitlist.html`.
2. `script.js` sends a `POST` request with `{ email }` to `/.netlify/functions/subscribe`.
3. The function validates the email, hashes it (MD5 of the lowercase address), and calls Mailchimp's `PUT /lists/{audience}/members/{hash}` endpoint using credentials from environment variables.
4. The function returns `{ ok, message }`, and the page displays the result.

Because the Mailchimp call happens server-side, the API key is never exposed in client code.

## Getting Started

### Prerequisites

- Node.js 18+ (for built-in `fetch` in the function runtime)
- [Netlify CLI](https://docs.netlify.com/cli/get-started/): `npm install -g netlify-cli`
- A Mailchimp account with an audience

### Environment Variables

Set these in Netlify (Site configuration → Environment variables) or in a local `.env` file used by `netlify dev`:

| Variable | Description |
| --- | --- |
| `MAILCHIMP_NETLIFY_API_KEY` | Mailchimp API key (Account → Extras → API keys) |
| `MAILCHIMP_AUDIENCE_ID` | Audience ID (Audience → Settings → Audience name and defaults) |
| `MAILCHIMP_SERVER_PREFIX` | Data center prefix from your API key, e.g. `us21` |

> Never commit `.env` or expose the API key in client-side code.

### Run Locally

```bash
git clone https://github.com/kedusmeheretu/project-saint-waitlist-v1.git
cd project-saint-waitlist-v1
netlify dev
```

`netlify dev` serves the static pages and runs the serverless function locally at `http://localhost:8888`.

## Deployment

1. Push the repo to GitHub.
2. Create a new Netlify site from the repo.
3. Add the three environment variables above.
4. Point your domain to Netlify (Netlify DNS or your registrar's records). SSL is provisioned automatically.

## Roadmap

- [ ] Double opt-in option
- [ ] Bot protection (honeypot field or CAPTCHA) and rate limiting
- [ ] Open Graph / social share metadata
- [ ] Countdown timer for the Collection 001 drop
- [ ] Signup analytics

## Contact

- Instagram: [@projectsaint.png](https://www.instagram.com/projectsaint.png/)
- Threads: [@projectsaint.png](https://www.threads.com/@projectsaint.png)
- Web: [projectsaint.io](https://projectsaint.io)

© Project Saint. All rights reserved.
