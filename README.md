# Ikram Real Estate

A modern, responsive real estate website with a complete admin dashboard for managing property projects, gallery images, and client inquiries.

The project is built with React, Firebase, Cloudinary, and Vercel. It includes public pages for visitors and a protected admin panel for the client to update website content without touching the code.

## Live Website

```txt
https://ikramrealestate.vercel.app
```

## Features

### Public Website

- Modern responsive homepage
- About page
- Projects listing page
- Project details page with dynamic slug routing
- Gallery page connected with admin uploaded images
- Contact page with Google Maps embed
- Contact form connected to Firestore
- SEO-friendly title/meta setup
- Custom 404 page
- Mobile-first responsive design

### Admin Dashboard

- Protected admin login with Firebase Authentication
- Dashboard overview
- Add, edit, and delete property projects
- Auto-generated project slug from project title
- Multiple project image upload
- Client-side image optimization and WebP conversion
- Cloudinary image hosting
- Gallery image upload and delete
- Contact message management
- Mark messages as read/unread
- Custom delete confirmation modals
- Responsive admin sidebar and layout

## Tech Stack

```txt
Frontend: React + Vite
Routing: React Router DOM
Authentication: Firebase Auth
Database: Firebase Firestore
Image Hosting: Cloudinary
Icons: React Icons
Deployment: Vercel
Styling: Page-level CSS
```

## Folder Structure

```txt
src/
├── assets/
│   └── images/
├── components/
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   └── SEO.jsx
├── context/
│   └── AuthContext.jsx
├── data/
│   ├── heroData.js
│   ├── projectsData.js
│   └── siteData.js
├── lib/
│   ├── firebase.js
│   └── cloudinary.js
├── pages/
│   ├── Home.jsx
│   ├── About.jsx
│   ├── Projects.jsx
│   ├── ProjectDetails.jsx
│   ├── Gallery.jsx
│   ├── Contact.jsx
│   ├── NotFound.jsx
│   └── admin/
│       ├── AdminLayout.jsx
│       ├── AdminLogin.jsx
│       ├── AdminDashboard.jsx
│       ├── AdminProjects.jsx
│       ├── AdminProjectForm.jsx
│       ├── AdminGallery.jsx
│       └── AdminMessages.jsx
├── services/
│   ├── projectService.js
│   ├── galleryService.js
│   └── contactService.js
├── utils/
│   ├── imageUtils.js
│   ├── slugUtils.js
│   └── seoSchemas.js
└── App.jsx
```

## Installation

Clone the repository:

```bash
git clone https://github.com/Rafsun-Islam/IkramRealEstate.git
cd IkramRealEstate
```

Install dependencies:

```bash
npm install
```

Local layout work does not require production credentials. Without a Firebase configuration, listings display an unavailable state and admin login and enquiry submission stay disabled. For connected development use a separate Firebase project with its own ignored .env.local file.

## Environment Variables

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

VITE_CLOUDINARY_CLOUD_NAME=

# Server runtime only
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
FIREBASE_SERVICE_ACCOUNT_JSON=
CRON_SECRET=
```


## Run Locally

```bash
npm run dev
```

The local development server will usually start at:

```txt
http://localhost:5173
```

## Build

```bash
npm run build
```

Preview production build locally:

```bash
npm run preview
```

## Firebase Setup

This project uses Firebase Authentication and Firestore.

Required Firebase services:

```txt
Authentication
Firestore Database
```

Firebase Storage is not required because image uploads are handled by Cloudinary.

### Access and deployment

Manage access through an admins document named after each Firebase UID, with enabled set to boolean true. The media API checks the Firebase ID token, token revocation, and this record on every request. The local firestore.rules file is intentionally outside Git. Back it up separately and publish it from the Firebase Console when deploying the media API. The inventory is publicly readable. All project and gallery mutations and all mediaJobs access are server-only. Keep the existing message and admin rules.

## Project URLs and filtered lists

The media API reserves each project URL in projectSlugs when saving. Keep this collection server-only. Use Admin Projects to rename or delete listings so the corresponding reservation is released. The admin inventory checks all project records, including those missing dates, and shows problem listings first. Saving fills missing dates with the time of the save. Review legacy records before editing.

Gallery categories and message status filters have their own pagination. For newest-first filtered results use collection indexes on gallery (category ascending, createdAt descending) and messages (status ascending, createdAt descending). If an index is missing, filtering still works in document ID order. Unfiltered lists retain newest-first ordering.

## Website content

Open /admin/content to change contact details, business hours, the Google Maps embed link, company figures, four FAQs and up to three featured projects. Choose Automatic to fill a position with a recent listing. Publish changes updates the website without another deployment. Verify company figures with the owner before launch.

GET /api/content returns display fields and a revision number. The authenticated POST checks the admin role and revision before updating website/public. Keep this document inaccessible to browser Firestore clients. Existing defaults are displayed before the first publish and if content cannot be loaded.

## Contact form protection

Deploy the frontend and POST /api/enquiry together on Vercel. Verify a submission reaches the admin inbox, then publish the local Firestore rules in Firebase Console. Deny all browser creates on messages and all client access to enquiryGuards. Keep existing admin permissions for reading, status changes and deletion. Plain Vite does not run the API.

The endpoint uses the existing Firebase service account, Vercel client IP header and CRON_SECRET for keyed guard identifiers. Rotating that secret resets active limits. Each network address can send five enquiries per ten minutes and each phone number three per thirty minutes. Identical phone, subject and message retries within ten minutes return success without another inbox entry. Expired entries stop counting immediately. The daily media cron also removes up to 400 expired guard documents per run.

## Cloudinary Setup

### Deployment order

1. Use a separate Firebase project and Cloudinary environment for testing. Set VITE_CLOUDINARY_CLOUD_NAME and the matching CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in Vercel. Store the entire service account JSON in FIREBASE_SERVICE_ACCOUNT_JSON for the same project as VITE_FIREBASE_PROJECT_ID. Use a dedicated account with access to read Auth users and read/write Firestore. Keep private credentials out of VITE_ variables and source control.
2. Deploy the frontend and /api/media together. Use Vercel Preview or vercel dev for media tests. The Vite preview alone serves the UI. Confirm that both upload and delete work with disposable records and that disabling the admin blocks access.
3. Pause admin edits during cutover. Publish the updated local Firestore rules separately. Verify that project and gallery writes go through the API. Remove the old VITE_CLOUDINARY_UPLOAD_PRESET setting and disable the old unsigned preset in Cloudinary. Removing the variable alone leaves the preset active.
4. Test one project with two images, change the cover, remove a photo and save. Test gallery upload and deletion. Confirm the expected images and records in both consoles. Verify existing inventory still displays correctly.

### Storage behavior

The browser accepts JPG, PNG, WebP or AVIF files up to 15 MB and resizes to 1600 px on the longest edge. Each optimized WebP is sent separately. The server limits it to 3 MiB, checks the image header and validates Cloudinary metadata. Uploads use random IDs under ikram-real-estate/projects or ikram-real-estate/gallery.

The mediaJobs collection holds uncommitted uploads for 24 hours. Saving consumes the upload IDs. Removing an image or listing records cleanup work in the same Firestore transaction. Each cleanup batch handles up to eight jobs and checks project and gallery references before deleting. A failed batch can be retried after two minutes. Set CRON_SECRET in Vercel Production to a unique random secret of at least 32 characters, then redeploy. Vercel Cron requests GET /api/media at 21:00 UTC daily (03:00 in Bangladesh, within the hour on Hobby). The endpoint only runs cleanup and refuses missing or incorrect authorization. Each invocation processes up to five batches within a time budget. Opening Admin Gallery also checks for due jobs and retries every two minutes while work remains. **Finish cleanup** is visible only for pending work.

Legacy media outside these prefixes or with mismatched IDs and URLs needs manual review. The reference check covers this site's projects and gallery only. Use a dedicated Cloudinary namespace and avoid sharing managed IDs with other sites.

## Admin Panel

Admin login route:

```txt
/admin/login
```

Admin dashboard routes:

```txt
/admin/dashboard
/admin/projects
/admin/projects/new
/admin/projects/:id/edit
/admin/gallery
/admin/messages
/admin/content
```

Admin can manage:

```txt
Property projects
Project images
Gallery images
Client contact messages
```

## Deployment

The project is deployed on Vercel.

### Vercel Environment Variables


```txt
Vercel Project → Settings → Environment Variables
```

Configure each environment separately. Use an isolated Firebase project for preview and development.

```txt
Production
Preview
Development
```

### Routing and SEO

The Vite build writes individual HTML pages for the five public routes with metadata, plus admin and 404 shells and robots.txt. Vercel serves extensionless routes via cleanUrls. Keep the specific admin and project rewrites in vercel.json so unmatched paths can return HTTP 404.

Project detail requests use api/project.js with the generated dist/project-shell.html included in the function. The response contains Open Graph, Twitter and structured data before React loads. The dynamic /sitemap.xml endpoint reads only project slugs and update timestamps. Project previews may be cached for two minutes and the sitemap for five minutes, plus any external platform caches.

When changing domains, set VITE_SITE_URL to the HTTPS origin in the Vercel production environment and redeploy. Verify the root, a project link, a missing URL, /admin/login, /robots.txt and /sitemap.xml on the deployment. Submit the sitemap for the verified property in Google Search Console. Plain Vite preview does not serve the Vercel functions.

## Scripts

Start the development server:

```bash
npm run dev
```

Build the project for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Run linting if configured:

```bash
npm run lint
```

## License

This project is created for Ikram Real Estate. All rights reserved.
