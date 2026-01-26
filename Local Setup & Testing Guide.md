# Local Setup & Testing Guide

Complete step-by-step instructions to run the ISO Compliance & GHG Platform on your local machine.

---

## Prerequisites Installation

### Windows

#### 1. Install Node.js 22.x
- Download from: https://nodejs.org/en/download/
- Choose **LTS version 22.x**
- Run the installer and follow prompts
- Verify installation:
  ```cmd
  node --version
  npm --version
  ```

#### 2. Install pnpm (Package Manager)
```cmd
npm install -g pnpm
pnpm --version
```

#### 3. Install MySQL 8.0+
- Download from: https://dev.mysql.com/downloads/mysql/
- Run the installer
- During setup:
  - Choose **Development Default** configuration
  - Set port to **3306** (default)
  - Create MySQL user: **root** with password (remember this!)
  - Install as Windows Service
- Verify installation:
  ```cmd
  mysql --version
  ```

#### 4. Install Git
- Download from: https://git-scm.com/download/win
- Run installer with default options
- Verify:
  ```cmd
  git --version
  ```

#### 5. Install Code Editor (Optional but Recommended)
- **VS Code**: https://code.visualstudio.com/
- **WebStorm**: https://www.jetbrains.com/webstorm/

---

### macOS

#### 1. Install Homebrew (if not already installed)
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

#### 2. Install Node.js 22.x
```bash
brew install node@22
brew link node@22
node --version
npm --version
```

#### 3. Install pnpm
```bash
npm install -g pnpm
pnpm --version
```

#### 4. Install MySQL 8.0+
```bash
brew install mysql
brew services start mysql
mysql --version
```

#### 5. Secure MySQL (set root password)
```bash
mysql_secure_installation
```
Follow prompts to set root password.

---

### Linux (Ubuntu/Debian)

#### 1. Update System
```bash
sudo apt update && sudo apt upgrade -y
```

#### 2. Install Node.js 22.x
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node --version
npm --version
```

#### 3. Install pnpm
```bash
npm install -g pnpm
pnpm --version
```

#### 4. Install MySQL 8.0+
```bash
sudo apt install -y mysql-server
sudo mysql_secure_installation
```

#### 5. Start MySQL Service
```bash
sudo systemctl start mysql
sudo systemctl enable mysql
mysql --version
```

---

### Linux (Fedora/RHEL)

#### 1. Install Node.js 22.x
```bash
curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -
sudo dnf install -y nodejs
node --version
npm --version
```

#### 2. Install pnpm
```bash
npm install -g pnpm
pnpm --version
```

#### 3. Install MySQL 8.0+
```bash
sudo dnf install -y mysql-server
sudo systemctl start mysqld
sudo systemctl enable mysqld
mysql --version
```

#### 4. Secure MySQL
```bash
sudo mysql_secure_installation
```

---

## Project Setup

### Step 1: Extract Project Files

**Windows:**
```cmd
# Extract the tar.gz file (use 7-Zip or WinRAR)
# Or use WSL:
tar -xzf iso-compliance-platform-complete.tar.gz
cd iso-compliance-platform
```

**macOS/Linux:**
```bash
tar -xzf iso-compliance-platform-complete.tar.gz
cd iso-compliance-platform
```

### Step 2: Install Dependencies

```bash
pnpm install
```

This will install all required packages (takes 2-5 minutes).

### Step 3: Create Database

#### Option A: Using MySQL Command Line

**Windows (Command Prompt):**
```cmd
mysql -u root -p
```
Enter your MySQL root password when prompted.

**macOS/Linux (Terminal):**
```bash
mysql -u root -p
```

Then run these commands in MySQL:
```sql
CREATE DATABASE iso_compliance_platform;
CREATE USER 'iso_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON iso_compliance_platform.* TO 'iso_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Replace `your_secure_password` with a strong password!**

#### Option B: Using MySQL Workbench (GUI)
1. Open MySQL Workbench
2. Connect to localhost with root credentials
3. Create new database: `iso_compliance_platform`
4. Create new user: `iso_user` with password
5. Grant all privileges on the database

### Step 4: Configure Environment Variables

Create a `.env.local` file in the project root:

**Windows (Command Prompt):**
```cmd
copy .env.example .env.local
```

**macOS/Linux:**
```bash
cp .env.example .env.local
```

Edit `.env.local` and update:

```env
# Database Configuration
DATABASE_URL=mysql://iso_user:your_secure_password@localhost:3306/iso_compliance_platform

# JWT Secret (generate a random string)
JWT_SECRET=your_random_jwt_secret_key_here_min_32_chars

# OAuth (use test values for local development)
VITE_APP_ID=local-dev
OAUTH_SERVER_URL=http://localhost:3000
VITE_OAUTH_PORTAL_URL=http://localhost:3000

# Owner Info
OWNER_NAME=Local Developer
OWNER_OPEN_ID=local-dev-user

# API Configuration
BUILT_IN_FORGE_API_URL=http://localhost:3000
BUILT_IN_FORGE_API_KEY=local-dev-key
VITE_FRONTEND_FORGE_API_KEY=local-dev-key
VITE_FRONTEND_FORGE_API_URL=http://localhost:3000

# Analytics (optional)
VITE_ANALYTICS_ENDPOINT=http://localhost:3000
VITE_ANALYTICS_WEBSITE_ID=local-dev

# App Title
VITE_APP_TITLE=ISO Compliance & GHG Platform
```

**Generate JWT Secret:**

**Windows (PowerShell):**
```powershell
[System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes([System.Guid]::NewGuid().ToString() + [System.Guid]::NewGuid().ToString()))
```

**macOS/Linux:**
```bash
openssl rand -base64 32
```

### Step 5: Initialize Database Schema

```bash
pnpm db:push
```

This command:
- Generates database migrations
- Creates all 24 tables
- Sets up relationships and indexes

**Expected output:**
```
✔ Database migrations applied successfully
✔ 24 tables created
```

### Step 6: Start Development Server

```bash
pnpm dev
```

**Expected output:**
```
> iso-compliance-platform@1.0.0 dev
> NODE_ENV=development tsx watch server/_core/index.ts

[OAuth] Initialized with baseURL: http://localhost:3000
Server running on http://localhost:3000/
```

### Step 7: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

You should see the ISO Compliance & GHG Platform home page.

---

## Testing the Platform

### 1. Create Test Organization

1. Click **"Manage Organizations"** button
2. Click **"Create Organization"**
3. Fill in details:
   - **Name**: Test Organization
   - **Industry**: Manufacturing
   - **Size**: Medium
   - **Description**: Testing the platform
4. Click **"Create"**

### 2. Test Audit Module

1. Select your organization
2. Click **"Dashboard"**
3. Click **"Audits"** in the sidebar
4. Click **"Create Audit"**
5. Fill in:
   - **Audit Title**: Q1 2024 Quality Audit
   - **ISO Standard**: ISO 9001
   - **Scope**: All departments
   - **Planned Start**: Select date
   - **Planned End**: Select date
6. Click **"Create Audit"**
7. Verify audit appears in the list

### 3. Test Emissions Module

1. Go to **"Emissions"** in the sidebar
2. Click **"Add Source"**
3. Fill in:
   - **Emission Scope**: Scope 1 (Direct)
   - **Category**: Vehicle Fleet
   - **Subcategory**: Diesel Vehicles
   - **Unit**: Liters
4. Click **"Add Source"**
5. Click **"Record Data"**
6. Fill in:
   - **Source**: Vehicle Fleet
   - **Activity Data**: 1000
   - **Start Date**: 2024-01-01
   - **End Date**: 2024-01-31
   - **Period**: January 2024
7. Click **"Record Data"**
8. Verify data appears in the table

### 4. Test Document Generation

1. Go to **"Documents"** in the sidebar
2. Click **"Generate Document"**
3. Fill in:
   - **ISO Standard**: ISO 9001 (Quality)
   - **Document Type**: Policy
   - **Title**: Quality Management Policy
4. Click **"Generate Document"**
5. Wait for AI generation (30-60 seconds)
6. Verify document appears in the list
7. Click **"View Document"** to see generated content

---

## Troubleshooting

### Issue: "Cannot find module 'mysql2'"

**Solution:**
```bash
pnpm install
pnpm db:push
```

### Issue: "ECONNREFUSED - Connection refused at 127.0.0.1:3306"

**Means:** MySQL is not running

**Windows:**
```cmd
# Start MySQL service
net start MySQL80
```

**macOS:**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
```

### Issue: "Access denied for user 'iso_user'@'localhost'"

**Means:** Database credentials are wrong

**Solution:**
1. Verify MySQL is running
2. Check `.env.local` DATABASE_URL matches your credentials
3. Verify user exists: `mysql -u iso_user -p` (enter password)

### Issue: "Port 3000 already in use"

**Windows (PowerShell):**
```powershell
# Find process using port 3000
Get-NetTCPConnection -LocalPort 3000

# Kill the process (replace PID)
Stop-Process -Id <PID> -Force
```

**macOS/Linux:**
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process (replace PID)
kill -9 <PID>
```

Or use a different port:
```bash
PORT=3001 pnpm dev
```

### Issue: "Database migration failed"

**Solution:**
```bash
# Reset and try again
pnpm db:push
```

If still failing:
```bash
# Check database connection
mysql -u iso_user -p iso_compliance_platform
```

### Issue: "Build errors or TypeScript errors"

**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm check
```

### Issue: "Blank page or 404 errors"

**Solution:**
1. Check browser console (F12) for errors
2. Check terminal for server errors
3. Restart dev server:
   ```bash
   # Stop: Ctrl+C
   # Start again:
   pnpm dev
   ```

---

## Running Tests

```bash
pnpm test
```

This runs the Vitest test suite and validates core functionality.

---

## Building for Production

```bash
pnpm build
```

This creates optimized production builds:
- Frontend: `client/dist/`
- Backend: `dist/`

---

## Next Steps

After successful local testing:

1. **Deploy to Railway**: See RAILWAY_DEPLOYMENT.md
2. **Deploy to Render**: See RENDER_DEPLOYMENT.md
3. **Customize for your needs**: Modify organization types, add custom fields, etc.
4. **Add team members**: Invite users and assign roles

---

## Support

If you encounter issues:

1. Check the **Troubleshooting** section above
2. Review the **DEPLOYMENT.md** file for more details
3. Check **README.md** for architecture overview
4. Review server logs in the terminal

---

## Performance Tips

- Use Chrome DevTools (F12) to monitor network requests
- Check MySQL performance with: `SHOW PROCESSLIST;`
- Monitor memory usage during testing
- Clear browser cache if experiencing stale data

---

**Happy Testing! 🚀**
