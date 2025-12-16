# 🚀 Deployment Guide

## Production Deployment Options

### Option 1: Traditional Server Deployment

#### Backend (Spring Boot)

1. **Build the application**
```bash
mvn clean package -DskipTests
```

2. **Deploy JAR file**
```bash
# Copy target/expense-intelligence-1.0.0.jar to your server

# Run with production profile
java -jar expense-intelligence-1.0.0.jar --spring.profiles.active=prod
```

3. **Environment Variables**
```bash
export DB_URL=jdbc:postgresql://your-db-host:5432/financedb
export DB_USERNAME=your_username
export DB_PASSWORD=your_password
export JWT_SECRET=your_super_secret_key
export MAIL_USERNAME=your-email@gmail.com
export MAIL_PASSWORD=your-app-password
```

4. **Run as a Service (Linux)**

Create `/etc/systemd/system/finance-backend.service`:
```ini
[Unit]
Description=Finance Intelligence Backend
After=syslog.target

[Service]
User=your-user
ExecStart=/usr/bin/java -jar /path/to/expense-intelligence-1.0.0.jar
SuccessExitStatus=143
Environment="SPRING_PROFILES_ACTIVE=prod"
Environment="DB_URL=jdbc:postgresql://localhost:5432/financedb"
Environment="JWT_SECRET=your_secret_key"

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable finance-backend
sudo systemctl start finance-backend
```

#### Frontend (React)

1. **Build for production**
```bash
cd frontend
npm run build
```

2. **Deploy to web server**

**Option A: Nginx**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/finance-frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

**Option B: Apache**
```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/finance-frontend/dist

    <Directory /var/www/finance-frontend/dist>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
        
        RewriteEngine On
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>

    ProxyPass /api http://localhost:8080/api
    ProxyPassReverse /api http://localhost:8080/api
</VirtualHost>
```

---

### Option 2: Docker Deployment

#### Create Dockerfile for Backend

`Dockerfile`:
```dockerfile
FROM openjdk:17-jdk-slim
WORKDIR /app
COPY target/expense-intelligence-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

#### Create Dockerfile for Frontend

`frontend/Dockerfile`:
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

`frontend/nginx.conf`:
```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

#### Docker Compose

`docker-compose.yml`:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: financedb
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/financedb
      SPRING_DATASOURCE_USERNAME: postgres
      SPRING_DATASOURCE_PASSWORD: postgres
      JWT_SECRET: ${JWT_SECRET}
      MAIL_USERNAME: ${MAIL_USERNAME}
      MAIL_PASSWORD: ${MAIL_PASSWORD}
    depends_on:
      - postgres

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

**Deploy:**
```bash
docker-compose up -d
```

---

### Option 3: Cloud Platform Deployment

#### AWS Elastic Beanstalk

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize**
```bash
eb init -p java-17 finance-app
```

3. **Create environment**
```bash
eb create finance-prod
```

4. **Deploy**
```bash
mvn clean package
eb deploy
```

#### Heroku

1. **Create app**
```bash
heroku create finance-intelligence-app
```

2. **Add PostgreSQL**
```bash
heroku addons:create heroku-postgresql:hobby-dev
```

3. **Set environment variables**
```bash
heroku config:set JWT_SECRET=your_secret
heroku config:set MAIL_USERNAME=your_email
heroku config:set MAIL_PASSWORD=your_password
```

4. **Deploy**
```bash
git push heroku main
```

#### Frontend on Netlify

1. **Connect GitHub repository**
2. **Build settings:**
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`

3. **Environment variables:**
   - `VITE_API_URL`: Your backend URL

4. **Deploy** - Automatic on push!

#### Frontend on Vercel

```bash
cd frontend
vercel --prod
```

---

### Option 4: Kubernetes Deployment

#### Backend Deployment

`k8s/backend-deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: finance-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: finance-backend
  template:
    metadata:
      labels:
        app: finance-backend
    spec:
      containers:
      - name: backend
        image: your-registry/finance-backend:latest
        ports:
        - containerPort: 8080
        env:
        - name: SPRING_DATASOURCE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: app-secret
              key: jwt-secret
---
apiVersion: v1
kind: Service
metadata:
  name: finance-backend-service
spec:
  selector:
    app: finance-backend
  ports:
  - protocol: TCP
    port: 8080
    targetPort: 8080
  type: LoadBalancer
```

#### Frontend Deployment

`k8s/frontend-deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: finance-frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: finance-frontend
  template:
    metadata:
      labels:
        app: finance-frontend
    spec:
      containers:
      - name: frontend
        image: your-registry/finance-frontend:latest
        ports:
        - containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: finance-frontend-service
spec:
  selector:
    app: finance-frontend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 80
  type: LoadBalancer
```

**Deploy:**
```bash
kubectl apply -f k8s/
```

---

## Database Migration

### PostgreSQL Setup

```sql
-- Create database
CREATE DATABASE financedb;

-- Create user
CREATE USER financeapp WITH PASSWORD 'your_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE financedb TO financeapp;
```

### Backup & Restore

**Backup:**
```bash
pg_dump -U postgres financedb > backup.sql
```

**Restore:**
```bash
psql -U postgres financedb < backup.sql
```

---

## SSL/HTTPS Configuration

### Let's Encrypt with Nginx

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Spring Boot SSL

Add to `application.yml`:
```yaml
server:
  ssl:
    enabled: true
    key-store: classpath:keystore.p12
    key-store-password: your_password
    key-store-type: PKCS12
    key-alias: tomcat
```

---

## Performance Optimization

### Backend

1. **Enable caching**
```java
@EnableCaching
public class Application {
    @Bean
    public CacheManager cacheManager() {
        return new ConcurrentMapCacheManager("analytics", "predictions");
    }
}
```

2. **Database connection pooling**
```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
```

3. **Enable compression**
```yaml
server:
  compression:
    enabled: true
    mime-types: application/json,application/xml,text/html,text/xml,text/plain
```

### Frontend

1. **Build optimizations** (already in Vite)
2. **Enable gzip in Nginx**
```nginx
gzip on;
gzip_types text/plain application/json application/javascript text/css;
```

3. **CDN for static assets**
4. **Lazy loading routes**

---

## Monitoring & Logging

### Spring Boot Actuator

Add to `pom.xml`:
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
```

Enable endpoints in `application.yml`:
```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics
```

### Logging

```yaml
logging:
  level:
    com.finance.expenseintelligence: INFO
  file:
    name: logs/application.log
  pattern:
    file: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
```

### ELK Stack

- **Elasticsearch**: Store logs
- **Logstash**: Process logs
- **Kibana**: Visualize logs

---

## Security Checklist

- ✅ Change default passwords
- ✅ Use environment variables for secrets
- ✅ Enable HTTPS
- ✅ Set up firewall rules
- ✅ Regular security updates
- ✅ Enable CORS properly
- ✅ Rate limiting
- ✅ Input validation
- ✅ SQL injection prevention
- ✅ XSS protection

---

## Backup Strategy

1. **Database backups** - Daily automated backups
2. **File backups** - Application files and configurations
3. **Off-site storage** - Store backups in different location
4. **Test restores** - Regularly test backup restoration

---

## Scaling

### Horizontal Scaling
- Multiple backend instances behind load balancer
- Database replication (master-slave)
- Redis for session management
- CDN for static assets

### Vertical Scaling
- Increase server resources (CPU, RAM)
- Optimize database queries
- Add database indexes

---

## Troubleshooting

### Backend not starting
```bash
# Check logs
tail -f logs/application.log

# Verify Java version
java -version

# Check port availability
netstat -tulpn | grep 8080
```

### Database connection issues
```bash
# Test connection
psql -h localhost -U postgres -d financedb

# Check PostgreSQL status
sudo systemctl status postgresql
```

### Frontend build issues
```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## Post-Deployment

1. ✅ Test all API endpoints
2. ✅ Verify email functionality
3. ✅ Check scheduled jobs
4. ✅ Monitor logs
5. ✅ Set up alerts
6. ✅ Update documentation
7. ✅ Train users

---

**Need help?** Check logs first, then refer to the troubleshooting section!
