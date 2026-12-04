# DailyCampus — VPS Deployment Guide (`https://bu.creativenexusit.com`)

**VPS IP:** `72.62.240.158`  
**Target Domain:** `https://bu.creativenexusit.com`  
**Backend Domain Needed?** **না।** আলাদা কোনো ব্যাকএন্ড ডোমেইন লাগবে না—একই ডোমেইনের `/api/` পাথ Nginx-এর মাধ্যমে ব্যাকএন্ডে প্রক্সি হবে।

---

## ১. DNS সেটআপ (Domain Panel / Cloudflare)
আপনার `creativenexusit.com` ডোমেইনের DNS-এ একটি `A` রেকর্ড যোগ করুন:
- **Type:** `A`
- **Name:** `bu`
- **IPv4 Address:** `72.62.240.158`
- *(Cloudflare ব্যবহার করলে SSL মোড `Full (strict)` রাখুন অথবা প্রথমে Proxy OFF রেখে Certbot চালান।)*

---

## ২. মাল্টি-ডোমেইন VPS-এ প্রজেক্ট সেটআপ

যেহেতু আপনার VPS (`72.62.240.158`)-এ ইতিমধ্যে অনেকগুলো ডোমেইন চলছে, তাই আমরা আলাদা ডিরেক্টরি ও আলাদা Nginx কনফিগ ফাইল ব্যবহার করবো যাতে অন্য কোনো সাইটের ক্ষতি না হয়।

### ২.১ প্রজেক্ট আপলোড / ক্লোন
```bash
sudo mkdir -p /var/www/bu.creativenexusit.com
sudo chown -R $USER:$USER /var/www/bu.creativenexusit.com
cd /var/www/bu.creativenexusit.com
git clone YOUR_REPOSITORY_URL .
```

### ২.২ Backend সেটআপ ও PM2 (অন্য অ্যাপের সাথে পোর্ট কনফ্লিক্ট এড়াতে)
যদি `5000` পোর্টে অন্য প্রজেক্ট না চলে তবে `5000`, আর চললে `5055` ব্যবহার করুন (নিচে `5055` উদাহরণ দেওয়া হলো):

```bash
cd /var/www/bu.creativenexusit.com/backend
npm install
nano .env
```

`backend/.env` ফাইলে লিখুন:
```env
PORT=5055
NODE_ENV=production
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/dailycampus
JWT_SECRET=your_super_strong_random_jwt_secret_here
JWT_REFRESH_SECRET=your_super_strong_refresh_secret_here
CLIENT_URL=https://bu.creativenexusit.com
VAPID_PUBLIC_KEY=your_web_push_vapid_public_key
VAPID_PRIVATE_KEY=your_web_push_vapid_private_key
VAPID_SUBJECT=mailto:admin@creativenexusit.com
```
*(VAPID key জেনারেট করতে: `npx web-push generate-vapid-keys`)*

Backend বিল্ড ও PM2 রান করুন:
```bash
npm run build
pm2 start dist/server.js --name bu-dailycampus-api
pm2 save
```

### ২.৩ Frontend বিল্ড
```bash
cd /var/www/bu.creativenexusit.com/frontend
npm install
npm run build
```

---

## ৩. Nginx কনফিগারেশন (অন্য ডোমেইনগুলো অক্ষত রেখে)

> **গুরুত্বপূর্ণ:** যেহেতু VPS-এ আরও ডোমেইন আছে, তাই `/etc/nginx/sites-enabled/default` বা অন্য ডোমেইনের ফাইল ডিলিট করবেন না। শুধু নতুন একটি ফাইল তৈরি করুন:

```bash
sudo nano /etc/nginx/sites-available/bu.creativenexusit.com
```

নিচের কনফিগ পেস্ট করুন:
```nginx
server {
    listen 80;
    server_name bu.creativenexusit.com;

    root /var/www/bu.creativenexusit.com/frontend/dist;
    index index.html;

    client_max_body_size 15M;

    # Gzip Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;

    # Same-Domain Backend API Reverse Proxy (No separate backend domain needed)
    location /api/ {
        proxy_pass http://127.0.0.1:5055/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Service Worker & Manifest (PWA Offline + Push)
    location = /sw.js {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        try_files $uri =404;
    }

    location = /manifest.webmanifest {
        add_header Content-Type application/manifest+json;
        try_files $uri =404;
    }

    # Static Assets Cache
    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # React SPA Fallback
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

সাইটটি এনাবল করে Nginx রিলোড দিন:
```bash
sudo ln -s /etc/nginx/sites-available/bu.creativenexusit.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## ৪. SSL (HTTPS) সেটআপ — Certbot
```bash
sudo certbot --nginx -d bu.creativenexusit.com
```
- অটো-রিনিউ চেক: `sudo certbot renew --dry-run`

---

## ৫. ভেরিফিকেশন ও কোড আপডেট
- API Health: `https://bu.creativenexusit.com/api/health`
- Website: `https://bu.creativenexusit.com/`
- PM2 লগ দেখা: `pm2 logs bu-dailycampus-api --lines 50`

ভবিষ্যতে আপডেট করতে:
```bash
cd /var/www/bu.creativenexusit.com
git pull origin main
cd backend && npm install && npm run build && pm2 restart bu-dailycampus-api
cd ../frontend && npm install && npm run build
```
