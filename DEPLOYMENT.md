# Deployment Guide for Event Management App

This guide provides step-by-step instructions for deploying the Event Management Monolith Application to Render.com.

## 🚀 Prerequisites

Before deploying, ensure you have:

1. **GitHub Repository**: Your code pushed to a public GitHub repository
2. **Neon Account**: Free PostgreSQL database hosting
3. **Ethereal Account**: Free email testing service
4. **Render Account**: Free hosting platform

## 📋 Pre-Deployment Checklist

### 1. Code Preparation
- [ ] All code is committed and pushed to GitHub
- [ ] `package.json` includes all necessary dependencies
- [ ] `tsconfig.json` is properly configured
- [ ] `render.yaml` configuration file exists
- [ ] Environment variables are documented

### 2. Database Setup
- [ ] Neon account created
- [ ] PostgreSQL database created
- [ ] Connection string obtained
- [ ] Prisma schema is ready

### 3. Email Service Setup
- [ ] Ethereal account created
- [ ] Username and password obtained
- [ ] Email service configured

## 🌐 Step-by-Step Deployment

### Step 1: Set Up Neon Database

1. **Create Neon Account**
   - Go to [neon.tech](https://neon.tech)
   - Sign up for a free account
   - Create a new project

2. **Get Connection String**
   - Copy the connection string from your Neon dashboard
   - Format: `postgresql://username:password@host:port/database`

3. **Test Connection**
   ```bash
   # Update your local .env file
   DATABASE_URL="your-neon-connection-string"
   
   # Test the connection
   npm run db:generate
   npm run db:migrate
   ```

### Step 2: Set Up Ethereal Email Service

1. **Create Ethereal Account**
   - Go to [ethereal.email](https://ethereal.email)
   - Sign up for a free account
   - Note your username and password

2. **Test Email Service**
   ```bash
   # Update your local .env file
   ETHEREAL_USERNAME="your-ethereal-username"
   ETHEREAL_PASSWORD="your-ethereal-password"
   
   # Test email sending
   npm run dev
   # Try signing up a user and check console for email preview URL
   ```

### Step 3: Deploy to Render

1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up for a free account
   - Connect your GitHub account

2. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Choose the repository containing your code

3. **Configure Service Settings**
   ```
   Name: event-monolith-app
   Environment: Node
   Region: Oregon (US West)
   Branch: main (or your default branch)
   Root Directory: (leave empty)
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

4. **Set Environment Variables**
   In the Render dashboard, add these environment variables:
   ```
   NODE_ENV=production
   PORT=10000
   DATABASE_URL=your-neon-connection-string
   JWT_SECRET=your-super-secure-jwt-secret-key
   ETHEREAL_USERNAME=your-ethereal-username
   ETHEREAL_PASSWORD=your-ethereal-password
   ```

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete (5-10 minutes)
   - Note your service URL (e.g., `https://event-monolith-app.onrender.com`)

### Step 4: Database Migration

After deployment, run database migrations:

1. **Access Render Shell** (if available) or use local connection:
   ```bash
   # Set production DATABASE_URL
   export DATABASE_URL="your-neon-connection-string"
   
   # Run migrations
   npm run db:deploy
   ```

2. **Alternative: Use Prisma Studio**
   ```bash
   # Connect to production database
   DATABASE_URL="your-neon-connection-string" npm run db:studio
   ```

### Step 5: Verify Deployment

1. **Check Service Status**
   - Visit your Render service URL
   - Should see: `{"message":"Event Management API","version":"1.0.0","docs":"/swagger"}`

2. **Test API Documentation**
   - Visit `https://your-app.onrender.com/swagger`
   - Verify all endpoints are documented

3. **Test Authentication**
   ```bash
   curl -X POST https://your-app.onrender.com/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"password123","role":"ORGANIZER"}'
   ```

4. **Test WebSocket**
   - Connect to `wss://your-app.onrender.com/ws`
   - Verify connection works

## 🔧 Configuration Files

### render.yaml
```yaml
services:
  - type: web
    name: event-monolith-app
    env: node
    plan: free
    buildCommand: npm install && npm run build
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 10000
    healthCheckPath: /
```

### Environment Variables
```env
# Production Environment
NODE_ENV=production
PORT=10000

# Database
DATABASE_URL=postgresql://username:password@host:port/database

# JWT Secret (use a strong, random string)
JWT_SECRET=your-super-secure-jwt-secret-key-change-this

# Ethereal Email
ETHEREAL_USERNAME=your-ethereal-username
ETHEREAL_PASSWORD=your-ethereal-password
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Build Failures
**Problem**: Build command fails
**Solutions**:
- Check `package.json` dependencies
- Verify `tsconfig.json` configuration
- Ensure all TypeScript files compile

#### 2. Database Connection Issues
**Problem**: Cannot connect to database
**Solutions**:
- Verify DATABASE_URL is correct
- Check Neon database is running
- Ensure Prisma client is generated

#### 3. Environment Variable Issues
**Problem**: Environment variables not loaded
**Solutions**:
- Check variable names match exactly
- Verify values don't contain special characters
- Restart service after adding variables

#### 4. WebSocket Issues
**Problem**: WebSocket connections fail
**Solutions**:
- Check Render supports WebSockets
- Verify WebSocket URL format
- Check firewall settings

#### 5. Email Service Issues
**Problem**: Emails not sending
**Solutions**:
- Verify Ethereal credentials
- Check console logs for errors
- Test email service locally first

### Debugging Steps

1. **Check Render Logs**
   - Go to Render dashboard
   - Click on your service
   - View "Logs" tab for error messages

2. **Test Locally with Production Config**
   ```bash
   # Set production environment variables
   export NODE_ENV=production
   export DATABASE_URL="your-neon-connection-string"
   export JWT_SECRET="your-jwt-secret"
   
   # Test locally
   npm run build
   npm start
   ```

3. **Verify Database Connection**
   ```bash
   # Test database connection
   DATABASE_URL="your-neon-connection-string" npm run db:studio
   ```

## 🔒 Security Considerations

### Production Security

1. **JWT Secret**
   - Use a strong, random JWT secret
   - Never commit secrets to version control
   - Rotate secrets regularly

2. **Database Security**
   - Use connection pooling
   - Enable SSL connections
   - Regular backups

3. **API Security**
   - Rate limiting (consider adding)
   - Input validation
   - CORS configuration

4. **Environment Variables**
   - Never expose sensitive data
   - Use Render's environment variable system
   - Regular security audits

## 📊 Monitoring & Maintenance

### Health Checks

1. **Service Health**
   - Monitor Render service status
   - Check response times
   - Monitor error rates

2. **Database Health**
   - Monitor connection count
   - Check query performance
   - Monitor storage usage

3. **Application Health**
   - Monitor WebSocket connections
   - Check email service status
   - Monitor API response times

### Maintenance Tasks

1. **Regular Updates**
   - Update dependencies monthly
   - Monitor security advisories
   - Update Node.js version

2. **Database Maintenance**
   - Regular backups
   - Monitor storage usage
   - Optimize queries

3. **Performance Monitoring**
   - Monitor response times
   - Check memory usage
   - Monitor WebSocket connections

## 🎯 Post-Deployment Testing

### Automated Tests
```bash
# Test all endpoints
curl https://your-app.onrender.com/swagger

# Test authentication
curl -X POST https://your-app.onrender.com/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","role":"ORGANIZER"}'

# Test WebSocket
# Use WebSocket testing tools or browser console
```

### Manual Testing Checklist
- [ ] Service starts successfully
- [ ] API documentation accessible
- [ ] Authentication works
- [ ] Event CRUD operations work
- [ ] RSVP system works
- [ ] WebSocket connections work
- [ ] Email service works
- [ ] Role-based access control works
- [ ] Realtime updates work

## 📈 Scaling Considerations

### Free Tier Limitations
- Render free tier has limitations
- Consider upgrading for production use
- Monitor usage and performance

### Scaling Options
1. **Upgrade Render Plan**
   - Better performance
   - More resources
   - Better support

2. **Database Scaling**
   - Upgrade Neon plan
   - Connection pooling
   - Read replicas

3. **Application Scaling**
   - Multiple instances
   - Load balancing
   - Caching

## 🎉 Success Criteria

Deployment is successful when:
- [ ] Service is accessible via HTTPS
- [ ] All API endpoints work
- [ ] Database connections are stable
- [ ] WebSocket connections work
- [ ] Email service is functional
- [ ] Authentication and authorization work
- [ ] Realtime features work
- [ ] Performance is acceptable
- [ ] Security measures are in place

---

## 📞 Support

If you encounter issues:
1. Check Render logs
2. Verify environment variables
3. Test locally with production config
4. Check service status
5. Contact support if needed

Happy Deploying! 🚀

