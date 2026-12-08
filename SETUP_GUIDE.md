# Weekend Club — Firebase, Cloudinary & Hosting Setup Guide

Your **Weekend Club** app runs out of the box in **Interactive Demo Mode** (persisted in browser `localStorage`). Follow these steps to connect your live **Firebase Firestore**, **Firebase Authentication**, **Cloudinary** free photo storage, and **Firebase Hosting**.

---

## 1. Create a Firebase Project

1. Open [Firebase Console](https://console.firebase.google.com/) and create a project (e.g., `weekend-club`).
2. Register a **Web App** (`</>`) and copy the `firebaseConfig` values.
3. Enable **Authentication** → **Sign-in method** → **Email/Password**.
   - Create an admin user in **Authentication → Users** (copy the user's **UID**).
4. Enable **Cloud Firestore** (Start in production mode).
5. Create an admin authorization document in Firestore:
   - Collection: `admins`
   - Document ID: `<your-admin-user-UID>`
   - Field: `email` (string) = your admin email, `role` = `"admin"`
   *(This matches `firestore.rules`, ensuring public visitors can only read while only registered admins can write.)*

---

## 2. Configure Cloudinary (Free Tier Photo Storage)

1. Create a free account at [Cloudinary](https://cloudinary.com/) (no credit card required).
2. Copy your **Cloud Name** from the Cloudinary Dashboard.
3. Go to **Settings → Upload → Upload presets → Add upload preset**:
   - **Signing Mode**: `Unsigned`
   - **Folder** (optional): `weekend-club`
   - Save and copy the preset name.

---

## 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_ADMIN_EMAILS=admin@weekendclub.com

VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
```

Once `.env` is filled in, restart the dev server (`npm run dev`), sign in on `/admin`, and click **"Seed Starter 10 Players"** to populate Firestore with your starter club or create players from scratch.

---

## 4. Deploy to Firebase Hosting

Install Firebase CLI globally (if not already installed):

```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # Choose your project, public dir: dist, SPA rewrite: Yes
```

Deploy rules and the built app:

```bash
npm run build
firebase deploy
```

This deploys:
- Built React app (`dist/`) to **Firebase Hosting** (with SPA routing configured in `firebase.json`)
- Security rules (`firestore.rules`) to **Cloud Firestore**
- Indexes (`firestore.indexes.json`)

