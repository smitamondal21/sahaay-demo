# Sahaay: customer support demo

A small React + Vite website for the classroom. Everything in it is fictional.
The FAQ cards load from Supabase. The chat uses word matching and prewritten replies.
There is no AI or login.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer. In a terminal, inside this folder:

```
npm install
npm run dev
```

Open the address it shows, usually http://localhost:5173. Press Ctrl+C to stop.

## Try a change

Open `src/demoData.js`, edit a chat reply and save. The page updates by itself.

## Connect Supabase

1. Run the SQL in `supabase/migrations` once, using the Supabase SQL Editor.
2. Copy `.env.example` to `.env.local`, unless `.env.local` already exists.
3. Fill in the Project URL and the publishable key (it starts with `sb_publishable_`).
4. Stop the site with Ctrl+C and run `npm run dev` again.

Never use the database password, a secret key or a `service_role` key here.
If Supabase isn't available, the page shows the built-in FAQs from `src/demoData.js`.
