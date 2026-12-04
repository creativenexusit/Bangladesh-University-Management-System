# DailyCampus — VPS Deployment Guide (Nginx + PM2 + SSL + Domain)

এই গাইড অনুসরণ করে আপনি যেকোনো Ubuntu/Debian VPS-এ **DailyCampus** (Frontend + Backend API) আপনার নিজস্ব ডোমেইন ও HTTPS (SSL)-সহ প্রোডাকশনে ডিপ্লয় করতে পারবেন।

---

## ১. সার্ভার রিকোয়ারমেন্টস ও প্রি-রিকুইজিটস
- **VPS**: Ubuntu 22.04 / 24.04 LTS (Minimum 1 vCPU, 1–2 GB RAM)
- **Domain**: আপনার ডোমেইনের DNS-এ `A` রেকর্ড সেট করুন:
  - `@` (Root domain, যেমন `dailycampus.edu.bd`) → `YOUR_VPS_IP`
  - `www` → `YOUR_VPS_IP`
- **Database**: MongoDB Atlas (M0/M2+) অথবা লোকাল MongoDB।

---

## ২. VPS সেটআপ (Node.js, Nginx, PM2, Certbot)

VPS-এ SSH করে লগইন করুন:
```bash
ssh root@YOUR_VPS_IP
```

সিস্টেম আপডেট ও প্রয়োজনীয় প্যাকেজ ইনস্টল করুন:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx git curl ufw
```

**Node.js 20 LTS** এবং **PM2** ইনস্টল করুন:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

ফায়ারওয়াল কনফিগার করুন:
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

---

## ৩. প্রজেক্ট ক্লোন ও বিল্ড (Backend + Frontend)

```bash
sudo mkdir -p /var/www/dailycampus
sudo chown -R $USER:$USER /var/www/dailycampus
cd /var/www/dailycampus
git clone YOUR_REPOSITORY_URL .
```

### ৩.১ Backend সেটআপ ও বিল্ড
```bash
cd /var/www/dailycampus/backend
npm install
```

`backend/.env` ফাইল তৈরি করুন:
```bash
nano /var/www/dailycampus/backend/.env
```
নিচের ভেরিয়েবলগুলো আপনার আসল ভ্যালু দিয়ে সেট করুন:
```env
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/dailycampus
JWT_SECRET=your_super_strong_random_jwt_secret_here
JWT_REFRESH_SECRET=your_super_strong_refresh_secret_here
CLIENT_URL=https://yourdomain.com,https://www.yourdomain.com
VAPID_PUBLIC_KEY=your_web_push_vapid_public_key
VAPID_PRIVATE_KEY=your_web_push_vapid_private_key
VAPID_SUBJECT=mailto:admin@yourdomain.com
```
*(VAPID key জেনারেট করতে রান করুন: `npx web-push generate-vapid-keys`)*

Backend টাইপস্ক্রিপ্ট বিল্ড করুন এবং PM2 দিয়ে চালু করুন:
```bash
npm run build
pm2 start dist/server.js --name dailycampus-api
pm2 save
pm2 startup
```

### ৩.২ Frontend বিল্ড
```bash
cd /var/www/dailycampus/frontend
npm install
npm run build
```
সফলভাবে বিল্ড হলে `/var/www/dailycampus/frontend/dist` ফোল্ডার তৈরি হবে।

---

## ৪. Nginx কনফিগারেশন (Frontend Static + Backend Reverse Proxy)

নতুন Nginx সাইট কনফিগ তৈরি করুন:
```bash
sudo nano /etc/nginx/sites-available/dailycampus
```

নিচের কনফিগারেশনটি পেস্ট করুন (`yourdomain.com` পরিবর্তন করে আপনার ডোমেইন দিন):
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    root /var/www/dailycampus/frontend/dist;
    index index.html;

    client_max_body_size 15M;

    # Gzip Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;

    # Backend API Reverse Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Service Worker & Manifest (No aggressive browser caching)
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

    # React SPA Fallback (All frontend routes)
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

সাইট এনাবল করুন এবং Nginx রিস্টার্ট করুন:
```bash
sudo ln -s /etc/nginx/sites-available/dailycampus /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

---

## ৫. ফ্রি SSL সার্টিফিকেট (HTTPS — PWA ও Push Notification-এর জন্য আবশ্যক)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
- ইমেইল দিন এবং Terms accept করুন।
- Certbot স্বয়ংক্রিয়ভাবে HTTP → HTTPS রিডাইরেক্ট ও রিনিউয়াল সেট করে দেবে।

অটো-রিনিউ টেস্ট করুন:
```bash
sudo certbot renew --dry-run
```

---

## ৬. ডিপ্লয়মেন্ট চেকলিস্ট ও আপডেট কমান্ড

### স্বাস্থ্য পরীক্ষা (Health Check)
- API হেলথ: `https://yourdomain.com/api/health`
- Frontend: `https://yourdomain.com/`
- PM2 স্ট্যাটাস ও লগ:
  ```bash
  pm2 status
  pm2 logs dailycampus-api --lines 50
  ```

### ভবিষ্যতে কোড আপডেট করার নিয়ম
```bash
cd /var/www/dailycampus
git pull origin main

# Backend update
cd backend && npm install && npm run build && pm2 restart dailycampus-api

# Frontend update
cd ../frontend && npm install && npm run build
```
