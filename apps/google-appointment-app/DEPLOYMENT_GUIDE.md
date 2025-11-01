# CalSync - Deployment Guide

## Overview

This guide walks you through deploying the CalSync app to monday.com.

## Prerequisites

✅ Backend already deployed at: `https://calsync-a36c94478b4e.herokuapp.com`
✅ Frontend app created in this directory
✅ monday.com app created in the monday Apps marketplace

## Step 1: Build the App

```bash
cd apps/google-appointment-app
npm install
npm run build
```

This creates an optimized production build in the `build/` folder.

## Step 2: Create Deployment Package

```bash
npm run pack
```

This creates `build.zip` in the current directory.

## Step 3: Upload to monday.com

1. Go to monday.com Apps Management: https://monday.com/apps/manage
2. Select your "CalSync" app
3. Navigate to "Build" → "Features" → "Board View"
4. Click "Upload Build"
5. Upload the `build.zip` file
6. Wait for the build to process

## Step 4: Configure OAuth & Permissions

### OAuth Redirect URLs

In the "OAuth & permissions" section, add these redirect URLs:

1. **Google Calendar OAuth:**
   ```
   https://calsync-a36c94478b4e.herokuapp.com/auth/google/callback
   ```

2. **Monday OAuth (already configured in backend):**
   ```
   https://calsync-a36c94478b4e.herokuapp.com/auth/monday/callback
   ```

### Required Scopes

Ensure these scopes are requested:
- `boards:read` - Read board data
- `boards:write` - Create and update items
- `users:read` - Get user information

## Step 5: Configure Webhooks

In the "Webhooks" section:

**Webhook URL:**
```
https://calsync-a36c94478b4e.herokuapp.com/monday/app-events
```

**Subscribe to Events:**
- `install`
- `uninstall`
- `app_subscription_created`
- `app_subscription_changed`
- `app_subscription_cancelled_by_user`
- `app_subscription_renewed`

## Step 6: App Settings

### App Name
```
CalSync - Appointments to monday.com
```

### Short Description
```
Automatically sync Google Calendar appointments to monday.com boards in real-time
```

### Long Description
```
CalSync seamlessly connects your Google Calendar with monday.com, automatically creating and updating board items whenever appointments are booked, modified, or cancelled.

Features:
• Real-time sync using webhooks
• Custom field mapping
• Two-way authentication (Google & monday.com)
• Detailed sync logs
• Theme-aware interface
• Secure OAuth 2.0 authentication

Perfect for teams managing:
- Client meetings
- Consultations
- Appointments
- Scheduled events
- Bookings
```

### App Icon
Use the `public/calendar-icon.png` file

### Screenshots
Take screenshots of:
1. Authentication screen
2. Calendar selection
3. Board selection
4. Column mapping
5. Active sync status
6. Sync logs

## Step 7: Test the App

1. Install the app on a test board
2. Complete the setup wizard:
   - Authenticate with Google Calendar
   - Authenticate with monday.com
   - Select a calendar
   - Select a board
   - Map columns
   - Start sync
3. Create a test appointment in Google Calendar
4. Verify it appears in monday.com board
5. Modify the appointment
6. Verify the update syncs
7. Check sync logs

## Step 8: Promote to Production

1. In monday Apps Management, navigate to your app
2. Click "Promote to live" button
3. Fill in the required information
4. Submit for review

## Troubleshooting

### Build Errors

**Issue:** npm run build fails
**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Upload Errors

**Issue:** Build.zip upload fails
**Solution:**
- Ensure build.zip is under 50MB
- Check that all required files are in the build folder
- Try creating the zip manually from the build folder

### App Not Loading

**Issue:** App shows blank screen
**Solution:**
1. Check browser console for errors
2. Verify backend URL in .env is correct
3. Check that backend is accessible
4. Verify OAuth credentials are correct

### Authentication Fails

**Issue:** OAuth popup closes without authentication
**Solution:**
1. Verify redirect URLs are exactly correct
2. Check popup blockers are disabled
3. Verify backend OAuth configuration
4. Check browser console for errors

### No Calendars/Boards Showing

**Issue:** Dropdowns are empty
**Solution:**
1. Check network tab for API errors
2. Verify user is authenticated (check auth status endpoint)
3. Check backend logs for errors
4. Verify user has proper permissions

### Sync Not Working

**Issue:** Appointments don't appear in monday.com
**Solution:**
1. Check sync logs in the app
2. Verify webhook is configured correctly
3. Check backend logs
4. Verify column mappings are correct
5. Test webhook manually

## Monitoring

### Check Backend Health

```bash
curl https://calsync-a36c94478b4e.herokuapp.com/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2025-10-29T...",
  "version": "1.0.0",
  "database": {
    "status": "healthy",
    "message": "Connected"
  }
}
```

### View Backend Logs

```bash
heroku logs --tail -a calsync-a36c94478b4e
```

### Monitor Database

```bash
heroku pg:info -a calsync-a36c94478b4e
```

## Maintenance

### Update Backend

1. Make changes to backend code
2. Commit and push to git
3. Deploy to Heroku:
   ```bash
   git push heroku main
   ```

### Update Frontend

1. Make changes to frontend code
2. Build: `npm run build`
3. Package: `npm run pack`
4. Upload to monday.com

### Database Maintenance

Run cleanup function to remove old logs:
```sql
SELECT cleanup_old_logs();
```

### Renew Expiring Webhooks

Google Calendar webhooks expire after ~7 days. Users should:
1. Stop sync
2. Start sync again

Or implement auto-renewal in backend (recommended).

## Support

For issues or questions:
- Email: support@satisfactiondrivers.com
- Website: https://satisfactiondrivers.com/contact-us
- Documentation: https://satisfactiondrivers.com/calsync-documentation

## Security Checklist

- [ ] OAuth redirect URLs use HTTPS
- [ ] Environment variables are not committed to git
- [ ] Backend uses HTTPS only
- [ ] Database credentials are secure
- [ ] API endpoints validate user authentication
- [ ] Webhook signatures are verified
- [ ] Tokens are stored encrypted in database
- [ ] CORS is properly configured
- [ ] Rate limiting is implemented
- [ ] Error messages don't leak sensitive information

## Performance Optimization

### Frontend
- React production build is minified
- Unused dependencies removed
- Images optimized
- Lazy loading for heavy components

### Backend
- Database queries optimized
- Connection pooling enabled
- Proper indexing on frequently queried columns
- Caching for frequently accessed data

### Database
- Regular VACUUM operations
- Index maintenance
- Old log cleanup
- Connection limit monitoring

## Compliance

Ensure compliance with:
- Google API Terms of Service
- monday.com App Terms
- GDPR (for EU users)
- Data retention policies
- Privacy policy requirements

## Next Steps

After deployment:
1. Monitor error rates
2. Collect user feedback
3. Iterate on UX improvements
4. Add advanced features:
   - Multi-calendar support
   - Filtering rules
   - Custom notifications
   - Webhook auto-renewal
   - Better error recovery

## Version History

### v1.0.0 (Current)
- Initial release
- Basic sync functionality
- OAuth authentication
- Column mapping
- Sync logs
- Theme support

