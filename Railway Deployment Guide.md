# Railway Deployment Guide

Deploy the ISO Compliance & GHG Platform to Railway for production hosting.

---

## Why Railway?

- ✅ **Full-stack support**: Node.js backend + React frontend + MySQL database
- ✅ **Free tier**: $5/month credit (enough for small-to-medium usage)
- ✅ **No cold starts**: Apps run 24/7
- ✅ **Simple deployment**: Connect GitHub and auto-deploy
- ✅ **Included database**: PostgreSQL or MySQL
- ✅ **Custom domains**: Free domain setup
- ✅ **Environment variables**: Easy secret management

---

## Prerequisites

1. GitHub account with your repository
2. Railway account (free at https://railway.app)
3. Project pushed to GitHub

---

## Step 1: Create Railway Account

1. Go to https://railway.app
2. Click **"Start Project"**
3. Sign up with GitHub (recommended)
4. Authorize Railway to access your GitHub account

---

## Step 2: Create New Project

1. Click **"New Project"** in Railway dashboard
2. Select **"Deploy from GitHub"**
3. Search for your repository: `ISO-Compliance-GHG-Platform`
4. Click to select it
5. Choose deployment branch: **main**
6. Click **"Deploy"**

Railway will start building your project automatically.

---

## Step 3: Configure Environment Variables

1. In Railway dashboard, click your project
2. Go to **"Variables"** tab
3. Add these environment variables:

```env
DATABASE_URL=mysql://[user]:[password]@[host]:[port]/[database]
JWT_SECRET=[generate-random-string]
VITE_APP_ID=iso-compliance-prod
OAUTH_SERVER_URL=https://your-railway-url.railway.app
VITE_OAUTH_PORTAL_URL=https://your-railway-url.railway.app
OWNER_NAME=Your Name
OWNER_OPEN_ID=your-open-id
BUILT_IN_FORGE_API_URL=https://your-railway-url.railway.app
BUILT_IN_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_URL=https://your-railway-url.railway.app
VITE_APP_TITLE=ISO Compliance & GHG Platform
NODE_ENV=production
```

---

## Step 4: Add MySQL Database

1. In Railway project, click **"+ Add Service"**
2. Select **"MySQL"**
3. Railway creates a MySQL instance automatically
4. Copy the connection string from the MySQL service
5. Paste into `DATABASE_URL` variable

---

## Step 5: Deploy

1. Railway auto-deploys when you push to GitHub
2. Monitor deployment in the **"Deployments"** tab
3. Wait for "Deployment Successful" message
4. Your app is now live!

---

## Step 6: Run Database Migrations

After first deployment:

1. Go to Railway dashboard
2. Select your project
3. Click **"Shell"** tab
4. Run:
   ```bash
   pnpm db:push
   ```

This creates all database tables.

---

## Step 7: Access Your App

1. In Railway dashboard, find your project URL
2. Open in browser: `https://your-project-name.railway.app`
3. Your platform is now live!

---

## Step 8: Set Custom Domain (Optional)

1. In Railway project settings
2. Go to **"Domains"**
3. Click **"Add Domain"**
4. Enter your domain (e.g., `iso-platform.com`)
5. Update DNS records as instructed
6. Railway handles SSL automatically

---

## Monitoring & Logs

### View Logs
1. Go to project dashboard
2. Click **"Logs"** tab
3. View real-time server logs

### Monitor Performance
1. Go to **"Metrics"** tab
2. View CPU, memory, and request metrics
3. Set up alerts for high usage

### Check Database Status
1. Click MySQL service
2. View connection status and metrics

---

## Troubleshooting

### Build Failed
- Check logs for errors
- Verify `package.json` scripts are correct
- Ensure all dependencies are listed

### Database Connection Error
- Verify `DATABASE_URL` is correct
- Check MySQL service is running
- Run migrations: `pnpm db:push`

### App Not Starting
- Check environment variables are set
- Verify `NODE_ENV=production`
- Check logs for startup errors

### Slow Performance
- Check Railway metrics
- Upgrade plan if needed
- Optimize database queries

---

## Cost Management

**Estimated Monthly Costs:**
- Free tier: $5/month credit (usually enough)
- Small app: $0-5/month
- Medium app: $5-20/month
- Large app: $20+/month

**Ways to Reduce Costs:**
- Use Railway's free tier credit
- Optimize database queries
- Use caching for frequently accessed data
- Monitor and remove unused services

---

## Auto-Deployment from GitHub

Railway automatically deploys when you:
1. Push to your main branch
2. Create a pull request
3. Merge to main

To disable auto-deploy:
1. Go to project settings
2. Disable "Auto-deploy on push"

---

## Rollback to Previous Version

1. Go to **"Deployments"** tab
2. Find the previous deployment
3. Click **"Redeploy"**

---

## Next Steps

After deployment:
1. Test all features in production
2. Set up monitoring and alerts
3. Configure backups
4. Plan for scaling

---

**Your platform is now live on Railway! 🚀**
