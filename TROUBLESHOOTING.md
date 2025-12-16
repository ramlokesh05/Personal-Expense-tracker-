# Troubleshooting Guide

## Java Version Compatibility Issues

### Problem: Build Fails with Lombok Error

**Error Message:**
```
java.lang.ExceptionInInitializerError
Caused by: java.lang.NoSuchFieldException: com.sun.tools.javac.code.TypeTag :: UNKNOWN
```

**Root Cause:** Java 25 is too new - Lombok doesn't support Java 25's internal compiler APIs yet.

**Solution:** Install Java 17 LTS or Java 21 LTS

---

## Installing Java 17 LTS (Recommended)

### Step 1: Download Java 17

1. Visit: **https://adoptium.net/temurin/releases/?version=17**
2. Select:
   - **Operating System:** Windows
   - **Architecture:** x64
   - **Package Type:** JDK
   - **File Type:** .msi
3. Download the installer (approximately 150 MB)

### Step 2: Install Java 17

1. Run the downloaded `.msi` installer
2. Follow the installation wizard:
   - Accept the license agreement
   - Use default installation path: `C:\Program Files\Eclipse Adoptium\jdk-17`
   - **Important:** Check the box for "Add to PATH" if available
   - Complete the installation

### Step 3: Set JAVA_HOME Environment Variable

Open PowerShell **as Administrator** and run:

```powershell
# Set JAVA_HOME to Java 17
[System.Environment]::SetEnvironmentVariable('JAVA_HOME', 'C:\Program Files\Eclipse Adoptium\jdk-17', 'Machine')

# Add Java to PATH (if not already added)
$path = [System.Environment]::GetEnvironmentVariable('Path', 'Machine')
if ($path -notlike "*jdk-17*") {
    [System.Environment]::SetEnvironmentVariable('Path', $path + ';C:\Program Files\Eclipse Adoptium\jdk-17\bin', 'Machine')
}
```

### Step 4: Verify Installation

**Close and reopen PowerShell** (to load new environment variables), then run:

```powershell
java -version
```

**Expected Output:**
```
openjdk version "17.0.x" 2024-xx-xx LTS
OpenJDK Runtime Environment Temurin-17.0.x
OpenJDK 64-Bit Server VM Temurin-17.0.x
```

### Step 5: Rebuild the Project

```powershell
cd "c:\Users\ABC\Documents\Devops Project"
mvn clean install -DskipTests -s maven-settings.xml
```

**Expected Result:** BUILD SUCCESS

---

## Alternative: Installing Java 21 LTS

If you prefer Java 21 (newer LTS version):

1. Visit: **https://adoptium.net/temurin/releases/?version=21**
2. Follow the same steps as Java 17
3. Update `JAVA_HOME` to point to Java 21:

```powershell
[System.Environment]::SetEnvironmentVariable('JAVA_HOME', 'C:\Program Files\Eclipse Adoptium\jdk-21', 'Machine')
```

---

## Common Issues After Java Installation

### Issue 1: "java -version" Still Shows Java 25

**Solution:** Restart your terminal or computer to reload environment variables.

```powershell
# Force refresh environment variables in current session
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17"
$env:Path = [System.Environment]::GetEnvironmentVariable('Path', 'Machine')
```

### Issue 2: Multiple Java Versions Installed

**Check all Java installations:**

```powershell
Get-ChildItem -Path "C:\Program Files\Eclipse Adoptium", "C:\Program Files\Java" -ErrorAction SilentlyContinue
```

**Ensure JAVA_HOME points to Java 17/21:**

```powershell
echo $env:JAVA_HOME
java -version
mvn -version
```

### Issue 3: Maven Still Uses Wrong Java Version

**Check Maven's Java version:**

```powershell
mvn -version
```

If it shows Java 25, update `JAVA_HOME` and restart terminal.

---

## SSL Certificate Issues (Already Resolved)

If you encounter SSL errors when downloading Maven dependencies:

**Error:**
```
PKIX path building failed: unable to find valid certification path
```

**Solution:** The project includes `maven-settings.xml` that uses HTTP mirror:

```powershell
mvn clean install -s maven-settings.xml
```

---

## Other Build Issues

### Issue: Port Already in Use

**Error when starting application:**
```
Port 8080 is already in use
```

**Solution:**

```powershell
# Find process using port 8080
netstat -ano | findstr :8080

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

Or change the port in `application.yml`:

```yaml
server:
  port: 8081
```

### Issue: Database Connection Failed

**For development (H2 database):** No action needed - H2 is embedded.

**For production (PostgreSQL):** Ensure PostgreSQL is running and credentials are correct in `application.yml`.

---

## Verification Checklist

Before starting the application, ensure:

- ✅ Java 17 or Java 21 is installed
- ✅ `java -version` shows correct version
- ✅ `mvn -version` shows correct Java version
- ✅ `JAVA_HOME` environment variable is set correctly
- ✅ Maven build succeeds: `mvn clean install -DskipTests -s maven-settings.xml`
- ✅ Frontend dependencies installed: `cd frontend && npm install`
- ✅ Port 8080 (backend) and 5173 (frontend) are available

---

## Quick Start After Fixing Java

Once Java 17/21 is installed and build succeeds:

```powershell
# Terminal 1: Start Backend
cd "c:\Users\ABC\Documents\Devops Project"
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Terminal 2: Start Frontend
cd "c:\Users\ABC\Documents\Devops Project\frontend"
npm install
npm run dev
```

Access the application at: **http://localhost:5173**

---

## Need More Help?

1. Check logs in `target/` directory
2. Run with debug: `mvn spring-boot:run -X`
3. Review `README.md` for complete documentation
4. Check `API_DOCS.md` for API reference

---

## Version Compatibility Matrix

| Component | Recommended Version | Minimum Version | Maximum Tested |
|-----------|-------------------|-----------------|----------------|
| Java | 17 LTS | 17 | 21 |
| Maven | 3.9.x | 3.6.0 | 3.9.11 |
| Node.js | 20.x | 18.0.0 | 20.x |
| PostgreSQL | 15.x | 12.0 | 16.x |
| Spring Boot | 3.2.0 | 3.2.0 | 3.2.x |
| Lombok | 1.18.36 | 1.18.30 | 1.18.36 |

**Note:** Java 25 is NOT supported by Lombok yet. Stick with Java 17 or 21 LTS.
