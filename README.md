# Capstone Project 1 — Deploy to AWS EC2 with Docker

A complete 3-tier application (React + FastAPI + PostgreSQL) deployed on AWS EC2 using Docker Compose.

---

## What You Get

| Service   | Technology | Port |
|-----------|-----------|------|
| Frontend  | React (nginx) | 80 |
| Backend   | FastAPI (Python) | 8000 (internal) |
| Database  | PostgreSQL | 5432 (internal) |

---

## Prerequisites

1. **An AWS account** — [Sign up here](https://aws.amazon.com/free/)
2. **A GitHub account** — [Sign up here](https://github.com/join)
3. **Git installed on your computer** — [Download here](https://git-scm.com/downloads)
4. **A terminal/SSH client**
   - Windows: Use **Git Bash** (comes with Git) or **PuTTY**
   - Mac/Linux: Use the built-in **Terminal**

---

## Step 1: Launch an EC2 Instance

### 1.1 Log into AWS
1. Go to [https://aws.amazon.com](https://aws.amazon.com) and sign in.
2. In the search bar at the top, type **EC2** and click it.

### 1.2 Launch Instance
1. Click the orange button **"Launch Instance"**.
2. **Name**: `capstone-server`
3. **Application and OS Images**: Choose **Ubuntu** (Ubuntu Server 22.04 LTS, 64-bit x86)
4. **Instance Type**: Select **t2.micro** (it says "Free tier eligible")
5. **Key Pair**: 
   - Click **"Create new key pair"**
   - Name: `capstone-key`
   - Key pair type: RSA
   - Private key file format: **.pem**
   - Click **"Create key pair"** — this downloads a file called `capstone-key.pem`. **Keep this file safe!**
6. **Network Settings**:
   - Click **"Edit"**
   - **VPC**: Default
   - **Subnet**: Default
   - **Auto-assign public IP**: Enable
   - **Firewall (Security Group)**: Select **"Create security group"**
   - **Security group name**: `capstone-sg`
   - **Description**: `Allow SSH and web traffic`
   - **Inbound rules** — click **"Add rule"** for each:
     | Type       | Protocol | Port Range | Source    | Description       |
     |------------|----------|------------|-----------|-------------------|
     | SSH        | TCP      | 22         | 0.0.0.0/0 | SSH access        |
     | HTTP       | TCP      | 80         | 0.0.0.0/0 | Frontend (nginx)  |
     | Custom TCP | TCP      | 8000       | 0.0.0.0/0 | Backend API       |
   - **Outbound rules**: Leave as default (Allow all traffic)
7. **Storage**: Leave as default (8 GiB)
8. Click **"Launch Instance"**

### 1.3 Get Your Public IP
1. Wait for the instance state to show **"Running"** (refresh the page).
2. Click on your instance name.
3. Copy the **"Public IPv4 address"** (e.g., `3.91.123.45`).
4. **Write it down** — you will need it!

---

## Step 2: Connect to Your EC2 Instance

### 2.1 Open Your Terminal

### 2.2 Set Permissions on Your Key File
```bash
chmod 400 /path/to/capstone-key.pem
```
*(Replace `/path/to/` with where you saved the file. On Windows in Git Bash, it might be like `/c/Users/YourName/Downloads/capstone-key.pem`)*

### 2.3 SSH into the Server
```bash
ssh -i /path/to/capstone-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```
*(Replace `YOUR_EC2_PUBLIC_IP` with the IP you copied)*

When it asks `Are you sure you want to continue connecting?`, type **yes** and press Enter.

You should now see a prompt like: `ubuntu@ip-172-31-...:~$`

---

## Step 3: Install Docker and Docker Compose

Run these commands **one by one** inside your EC2 terminal:

```bash
# Update package list
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common git

# Add Docker's official GPG key
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Add Docker repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Update again and install Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Add your user to the docker group (so you don't need sudo every time)
sudo usermod -aG docker ubuntu

# Apply the group change
newgrp docker

# Verify installations
docker --version
docker compose version
```

You should see version numbers for both. If `docker compose version` fails, try `docker-compose --version`.

---

## Step 4: Get the Application Code

### Option A: Using Git (Recommended)

1. **On your computer**, push this project to a GitHub repository:
   ```bash
   # In your project folder on your laptop
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/capstone-project.git
   git push -u origin main
   ```

2. **On the EC2 server**, clone it:
   ```bash
   cd ~
   git clone https://github.com/YOUR_USERNAME/capstone-project.git
   cd capstone-project
   ```

### Option B: Using SCP (if you don't want to use Git)

On your **local computer** (open a new terminal window, don't close the SSH one):
```bash
scp -i /path/to/capstone-key.pem -r /path/to/capstone-project ubuntu@YOUR_EC2_PUBLIC_IP:/home/ubuntu/
```

Then on the EC2 server:
```bash
cd ~/capstone-project
```

---

## Step 5: Build and Run Everything

### 5.1 Start the Stack
Inside the `capstone-project` folder on your EC2 server, run:
```bash
docker compose up -d --build
```

This will:
- Build the frontend and backend images
- Start PostgreSQL with a healthcheck
- Start the backend (waits for DB to be healthy)
- Start the frontend

### 5.2 Check Everything is Running
```bash
docker ps
```

You should see **3 containers** running: `capstone-db`, `capstone-backend`, `capstone-frontend`.

### 5.3 View Logs (if something goes wrong)
```bash
docker compose logs -f
```
Press `Ctrl+C` to exit logs.

---

## Step 6: Verify the App is Live

1. Open your web browser.
2. Go to: `http://YOUR_EC2_PUBLIC_IP`
3. You should see the **Capstone App** page with:
   - A green "Backend Status: Connected!" message
   - A form to add items
   - A list showing items from the database

### Test Database Persistence
1. Add a few items.
2. Run on the server:
   ```bash
   docker compose down
   docker compose up -d
   ```
3. Refresh the browser — your items should still be there!

---

## Step 7: Take Your Screenshot

Take a screenshot of your browser showing:
- The EC2 public IP in the address bar
- The working Capstone App

---

## Step 8: Stop Your Instance (IMPORTANT — Avoid Charges!)

When you're done and your project has been checked:

1. In the AWS EC2 console, select your instance.
2. Click **"Instance state"** → **"Stop instance"** (you can start it again later)
3. Or **"Terminate instance"** (permanently deletes it — do this when completely done)

---

## Project Structure

```
capstone-project/
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── index.js
│       └── App.js
├── nginx/
│   └── nginx.conf
├── docker-compose.yml
├── .env
└── .gitignore
```

---

## Requirements Checklist

| Requirement | Status | How it's met |
|-------------|--------|--------------|
| Runs on real EC2, reachable by public IP | ✅ | Frontend exposes port 80 |
| All 3 services as containers | ✅ | `docker-compose.yml` defines all 3 |
| One command start | ✅ | `docker compose up -d` |
| Named volume for DB persistence | ✅ | `postgres_data` volume |
| Services communicate by name | ✅ | `db`, `backend` service names used |
| Secrets in .env, not hardcoded | ✅ | `.env` file used |
| .env in .gitignore | ✅ | Listed in `.gitignore` |
| .dockerignore present | ✅ | In both `frontend/` and `backend/` |
| Frontend runs as non-root | ✅ | `USER appuser` in frontend Dockerfile |
| Backend waits for DB | ✅ | `depends_on` + `healthcheck` |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `Permission denied` on SSH | Make sure you ran `chmod 400` on the .pem file |
| `docker: permission denied` | Run `newgrp docker` or log out and SSH back in |
| Can't reach the app in browser | Check Security Group rules (port 80 must be open to 0.0.0.0/0) |
| Backend shows "Cannot reach backend" | Check `docker compose logs backend` |
| Database connection error | Make sure `.env` is present and `docker compose down && docker compose up -d` |
| Port 80 already in use | Run `sudo lsof -i :80` and kill the process, or change the port mapping in docker-compose.yml |

---

## Submitting Your Project

Submit:
1. **Public IP address** of your running EC2 instance
2. **GitHub repository link** with all your files
3. **Screenshot** of the working app in the browser

---

## Important Notes

- **NEVER commit `.env` files to GitHub** — they are already in `.gitignore`.
- **NEVER share your AWS keys or `.pem` file**.
- **Stop/Terminate your EC2 instance when done** to avoid charges.
