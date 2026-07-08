# FreshCart — MongoDB-backed Grocery Delivery Site

A basic grocery ordering site: customers browse products, add to cart, enter
their name/phone/address, and checkout opens WhatsApp with the full order
pre-filled. Admin can manage products and the store's WhatsApp number — all
changes save to a real MongoDB database, so every visitor on any device sees
the same live data.

## What's in this folder
- `server.js` — the backend (Node.js + Express). Talks to MongoDB and serves the website.
- `public/index.html` — the website itself.
- `package.json` — lists the few dependencies needed.
- `.env.example` — template for your settings (copy this to `.env`).

---

## Part 1: Create a free MongoDB Atlas database

1. Go to **https://www.mongodb.com/cloud/atlas/register** and sign up (free).
2. Create a free cluster: choose the **M0 Free** tier → pick any cloud/region close to you → **Create**.
3. **Create a database user:**
   - You'll be prompted during setup (or go to **Database Access** in the left menu).
   - Choose a username and password (save these — you'll need them). Avoid special characters like `@` or `/` in the password to keep things simple.
4. **Allow network access:**
   - Go to **Network Access** in the left menu → **Add IP Address**.
   - Click **"Allow access from anywhere"** (0.0.0.0/0) — simplest option for a basic project like this.
5. **Get your connection string:**
   - Go to **Database** in the left menu → click **Connect** on your cluster → **Drivers**.
   - Copy the connection string, it looks like:
     ```
     mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - Replace `<username>` and `<password>` with the database user you created in step 3.

## Part 2: Configure the project

1. In this folder, copy `.env.example` to a new file named `.env`.
2. Open `.env` and fill in:
   ```
   MONGODB_URI=mongodb+srv://yourusername:yourpassword@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ADMIN_PASSWORD=choose-your-own-password
   DEFAULT_WA_NUMBER=919999999999   (your WhatsApp number, digits only, with country code)
   PORT=3000
   ```

## Part 3: Run it locally (to test before deploying)

You'll need [Node.js](https://nodejs.org) installed (any recent version).

In a terminal, inside this folder:
```
npm install
npm start
```
Then open **http://localhost:3000** in your browser. The site loads products
from your MongoDB database, and default sample products are created
automatically the first time it runs.

- Click **Admin** → enter the password you set in `.env` → manage products and the WhatsApp number.
- Add items to cart → checkout → WhatsApp opens with the full order.

## Part 4: Deploy it for real (so customers can use it)

The simplest free option is **Render**:

1. Push this folder to a GitHub repository.
2. Go to **https://render.com** → sign up (free) → **New → Web Service**.
3. Connect your GitHub repo.
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add the same values from your `.env` file:
   - `MONGODB_URI`
   - `ADMIN_PASSWORD`
   - `DEFAULT_WA_NUMBER`
   - (Don't set `PORT` — Render provides this automatically.)
6. Click **Create Web Service**. After a minute or two, Render gives you a live URL like `https://freshcart.onrender.com` — that's your real, working store.

(Railway, Fly.io, and Cyclic are similar free alternatives if you'd rather use one of those.)

## Notes
- The admin password now lives only on the server (in `.env` / Render's environment variables) — it's never sent to the browser, which is safer than the old version where it sat in the page's code.
- Product data and the WhatsApp number are stored in MongoDB, so they're shared by every visitor, on every device, instantly.
- This is still intentionally basic: no customer accounts, no order history, no payments — just browse, cart, and hand the order to WhatsApp.
