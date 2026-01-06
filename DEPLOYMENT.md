# Local Deployment Guide

This guide provides step-by-step instructions to deploy the ISO Compliance & GHG Platform locally on both Windows and Linux systems.

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Prerequisites Installation](#prerequisites-installation)
   - [Windows](#windows-prerequisites)
   - [Linux](#linux-prerequisites)
3. [Local Deployment Steps](#local-deployment-steps)
   - [Windows](#windows-deployment)
   - [Linux](#linux-deployment)
4. [Configuration](#configuration)
5. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum Hardware Requirements
- **CPU**: 2 cores or higher
- **RAM**: 4 GB minimum (8 GB recommended)
- **Storage**: 10 GB free space
- **Network**: Internet connection for npm/pnpm package downloads

### Software Requirements
- **Node.js**: 22.x or higher
- **pnpm**: 10.x or higher
- **MySQL**: 8.0 or higher (or compatible database)
- **Git**: Latest version

---

## Prerequisites Installation

### Windows Prerequisites

#### Step 1: Install Node.js

1. Visit [nodejs.org](https://nodejs.org/)
2. Download the LTS version (22.x or higher)
3. Run the installer (.msi file)
4. Follow the installation wizard:
   - Accept the license agreement
   - Choose installation directory (default is fine)
   - Keep "Add to PATH" checked (important!)
   - Install tools for native modules (optional but recommended)
5. Click "Install"
6. Verify installation:
   ```cmd
   node --version
   npm --version
   ```

#### Step 2: Install pnpm

1. Open Command Prompt or PowerShell as Administrator
2. Run the following command:
   ```cmd
   npm install -g pnpm
   ```
3. Verify installation:
   ```cmd
   pnpm --version
   ```

#### Step 3: Install MySQL

**Option A: MySQL Community Server (Recommended)**

1. Visit [mysql.com/downloads](https://www.mysql.com/downloads/mysql/)
2. Download MySQL Community Server (8.0 or higher)
3. Run the installer (.msi file)
4. Follow the MySQL Installer wizard:
   - Choose "Developer Default" setup type
   - Accept the default products
   - Click "Next" through the configuration options
   - Choose "Standalone MySQL Server"
   - Configure MySQL Server:
     - Port: 3306 (default)
     - Config Type: Development Machine
     - MySQL Server Type: TCP/IP
     - Port: 3306
     - Named Pipe: Disabled
   - Configure MySQL as a Windows Service:
     - Check "Configure MySQL Server as a Windows Service"
     - Service Name: MySQL80 (or your version)
     - Check "Start the MySQL Server at System Startup"
   - Set root password (remember this!)
   - Complete the installation

5. Verify installation by opening Command Prompt:
   ```cmd
   mysql --version
   mysql -u root -p
   ```
   Enter your root password when prompted. You should see the `mysql>` prompt.

**Option B: Docker (Alternative)**

If you prefer Docker:

1. Install [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop)
2. Run MySQL in Docker:
   ```cmd
   docker run --name iso-mysql -e MYSQL_ROOT_PASSWORD=your_password -p 3306:3306 -d mysql:8.0
   ```

#### Step 4: Install Git

1. Visit [git-scm.com](https://git-scm.com/)
2. Download Git for Windows
3. Run the installer (.exe file)
4. Follow the installation wizard (default settings are fine)
5. Verify installation:
   ```cmd
   git --version
   ```

#### Step 5: Install a Code Editor (Optional)

- **Visual Studio Code**: [code.visualstudio.com](https://code.visualstudio.com/)
- **WebStorm**: [jetbrains.com/webstorm](https://www.jetbrains.com/webstorm/)

---

### Linux Prerequisites

#### Ubuntu/Debian

```bash
# Update package manager
sudo apt update && sudo apt upgrade -y

# Install Node.js (22.x)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install pnpm
npm install -g pnpm

# Install MySQL Server
sudo apt install -y mysql-server

# Install Git
sudo apt install -y git

# Install build tools (required for some npm packages)
sudo apt install -y build-essential python3

# Verify installations
node --version
pnpm --version
mysql --version
git --version
```

#### Fedora/RHEL/CentOS

```bash
# Update package manager
sudo dnf upgrade -y

# Install Node.js (22.x)
curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -
sudo dnf install -y nodejs

# Install pnpm
npm install -g pnpm

# Install MySQL Server
sudo dnf install -y mysql-server

# Start MySQL service
sudo systemctl start mysqld
sudo systemctl enable mysqld

# Install Git
sudo dnf install -y git

# Install build tools
sudo dnf install -y gcc gcc-c++ make python3

# Verify installations
node --version
pnpm --version
mysql --version
git --version
```

#### macOS

```bash
# Install Homebrew (if not already installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node@22

# Install pnpm
npm install -g pnpm

# Install MySQL
brew install mysql

# Start MySQL service
brew services start mysql

# Install Git
brew install git

# Verify installations
node --version
pnpm --version
mysql --version
git --version
```

---

## Local Deployment Steps

### Windows Deployment

#### Step 1: Clone the Repository

1. Open Command Prompt or PowerShell
2. Navigate to where you want to store the project:
   ```cmd
   cd C:\Users\YourUsername\Documents
   ```
3. Clone the repository:
   ```cmd
   git clone https://github.com/teekaysharma/ISO-Compliance-GHG-Platform.git
   cd ISO-Compliance-GHG-Platform
   ```

#### Step 2: Create Database

1. Open Command Prompt and connect to MySQL:
   ```cmd
   mysql -u root -p
   ```
2. Enter your root password
3. Create the database:
   ```sql
   CREATE DATABASE iso_compliance_platform;
   CREATE USER 'iso_user'@'localhost' IDENTIFIED BY 'your_secure_password';
   GRANT ALL PRIVILEGES ON iso_compliance_platform.* TO 'iso_user'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

#### Step 3: Configure Environment Variables

1. In the project root directory, create a `.env.local` file:
   ```cmd
   copy .env.example .env.local
   ```
   (If `.env.example` doesn't exist, create `.env.local` manually)

2. Edit `.env.local` with your configuration:
   ```
   DATABASE_URL=mysql://iso_user:your_secure_password@localhost:3306/iso_compliance_platform
   JWT_SECRET=your_jwt_secret_key_here_min_32_chars
   VITE_APP_ID=your_manus_app_id
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://portal.manus.im
   BUILT_IN_FORGE_API_URL=https://api.manus.im
   BUILT_IN_FORGE_API_KEY=your_api_key
   VITE_FRONTEND_FORGE_API_KEY=your_frontend_key
   VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
   NODE_ENV=development
   ```

#### Step 4: Install Dependencies

1. Open Command Prompt in the project directory
2. Install dependencies:
   ```cmd
   pnpm install
   ```
   This may take 5-10 minutes depending on your internet speed.

#### Step 5: Set Up Database Schema

1. In Command Prompt, run:
   ```cmd
   pnpm db:push
   ```
   This creates all necessary tables in your database.

#### Step 6: Start the Development Server

1. In Command Prompt, run:
   ```cmd
   pnpm dev
   ```
2. Wait for the server to start. You should see:
   ```
   Server running on http://localhost:3000/
   ```

#### Step 7: Access the Application

1. Open your web browser
2. Navigate to: `http://localhost:3000`
3. You should see the ISO Compliance & GHG Platform home page

---

### Linux Deployment

#### Step 1: Clone the Repository

```bash
# Navigate to your projects directory
cd ~/projects

# Clone the repository
git clone https://github.com/teekaysharma/ISO-Compliance-GHG-Platform.git
cd ISO-Compliance-GHG-Platform
```

#### Step 2: Create Database

```bash
# Connect to MySQL
mysql -u root -p

# In MySQL prompt, run:
CREATE DATABASE iso_compliance_platform;
CREATE USER 'iso_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON iso_compliance_platform.* TO 'iso_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Step 3: Configure Environment Variables

```bash
# Create .env.local file
cat > .env.local << 'EOF'
DATABASE_URL=mysql://iso_user:your_secure_password@localhost:3306/iso_compliance_platform
JWT_SECRET=your_jwt_secret_key_here_min_32_chars
VITE_APP_ID=your_manus_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your_api_key
VITE_FRONTEND_FORGE_API_KEY=your_frontend_key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
NODE_ENV=development
EOF
```

#### Step 4: Install Dependencies

```bash
pnpm install
```

#### Step 5: Set Up Database Schema

```bash
pnpm db:push
```

#### Step 6: Start the Development Server

```bash
pnpm dev
```

You should see:
```
Server running on http://localhost:3000/
```

#### Step 7: Access the Application

Open your web browser and navigate to: `http://localhost:3000`

---

## Configuration

### Environment Variables Explained

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | MySQL connection string | `mysql://user:pass@localhost:3306/dbname` |
| `JWT_SECRET` | Secret key for session tokens (min 32 chars) | `your_random_secret_key_here` |
| `VITE_APP_ID` | Manus OAuth application ID | `app_xxxxx` |
| `OAUTH_SERVER_URL` | Manus OAuth server URL | `https://api.manus.im` |
| `VITE_OAUTH_PORTAL_URL` | Manus login portal URL | `https://portal.manus.im` |
| `NODE_ENV` | Environment mode | `development` or `production` |

### Database Connection String Format

```
mysql://username:password@hostname:port/database_name
```

**Example**:
```
mysql://iso_user:MySecurePass123@localhost:3306/iso_compliance_platform
```

### Generating JWT Secret

On Windows (PowerShell):
```powershell
[System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).ToString() + (New-Guid).ToString())) | Select-Object -First 1
```

On Linux/macOS:
```bash
openssl rand -base64 32
```

---

## Running the Application

### Development Mode

```bash
pnpm dev
```

The application will:
- Start the backend server on `http://localhost:3000`
- Start the frontend development server
- Enable hot reload for code changes
- Show detailed error messages

### Production Build

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run specific test file
pnpm test server/platform.test.ts
```

### Type Checking

```bash
pnpm check
```

### Code Formatting

```bash
pnpm format
```

---

## Troubleshooting

### Common Issues and Solutions

#### Issue: "pnpm: command not found"

**Windows Solution**:
```cmd
npm install -g pnpm
```

**Linux Solution**:
```bash
npm install -g pnpm
```

Then restart your terminal.

---

#### Issue: "Cannot find module 'mysql2'"

**Solution**:
```bash
pnpm install
pnpm db:push
```

---

#### Issue: "ECONNREFUSED 127.0.0.1:3306" (MySQL Connection Error)

**Windows**:
1. Check if MySQL service is running:
   - Open Services (services.msc)
   - Look for "MySQL80" or similar
   - If stopped, right-click and select "Start"

**Linux**:
```bash
sudo systemctl start mysql
sudo systemctl status mysql
```

**macOS**:
```bash
brew services start mysql
```

---

#### Issue: "Port 3000 already in use"

**Windows**:
```cmd
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Linux/macOS**:
```bash
lsof -i :3000
kill -9 <PID>
```

---

#### Issue: "DATABASE_URL not found"

**Solution**:
1. Verify `.env.local` file exists in project root
2. Ensure all required variables are set
3. Restart the development server:
   ```bash
   pnpm dev
   ```

---

#### Issue: "npm ERR! code EACCES" (Permission Error on Linux)

**Solution**:
```bash
sudo chown -R $(whoami) ~/.npm
pnpm install
```

---

#### Issue: "TypeScript compilation errors"

**Solution**:
```bash
pnpm check
```

This will show detailed TypeScript errors. Fix them and try again.

---

#### Issue: "Database tables not created"

**Solution**:
```bash
# Regenerate migrations
pnpm db:push

# If that fails, manually create database:
mysql -u root -p
DROP DATABASE iso_compliance_platform;
CREATE DATABASE iso_compliance_platform;
EXIT;

# Then run:
pnpm db:push
```

---

### Getting Help

If you encounter issues not listed above:

1. Check the [GitHub Issues](https://github.com/teekaysharma/ISO-Compliance-GHG-Platform/issues)
2. Review the [README.md](./README.md) for additional information
3. Check logs in the terminal for error messages
4. Ensure all prerequisites are installed correctly

---

## Next Steps

After successful deployment:

1. **Create an Organization**: Click "Create Organization" on the home page
2. **Set Up Organizational Context**: Provide industry and business details
3. **Generate ISO Documents**: Use the AI-powered document generator
4. **Create Audits**: Plan and execute ISO audits
5. **Track Emissions**: Start recording GHG data

---

## Performance Tips

1. **Use SSD**: Store the project on an SSD for faster performance
2. **Allocate Resources**: Ensure sufficient RAM (8GB+ recommended)
3. **Close Unnecessary Apps**: Free up system resources
4. **Use Latest Node.js**: Keep Node.js updated to the latest LTS version
5. **Clear npm Cache**: `pnpm store prune` to free up disk space

---

## Security Notes

⚠️ **Important**: Never commit `.env.local` to version control. It contains sensitive information.

For production deployment:
- Use strong, unique passwords
- Rotate JWT_SECRET regularly
- Enable HTTPS/SSL
- Use environment-specific configurations
- Implement rate limiting
- Enable database backups

---

## Support

For additional help or questions about deployment, please refer to:
- [README.md](./README.md) - Project overview and features
- [GitHub Issues](https://github.com/teekaysharma/ISO-Compliance-GHG-Platform/issues) - Report bugs or request features
- [Manus Documentation](https://help.manus.im) - For Manus-specific configuration

---

**Happy deploying! 🚀**
