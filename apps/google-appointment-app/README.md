# CalSync - Appointments to monday.com

Automatically sync Google Calendar appointments to your monday.com boards in real-time.

## Features

- 🔄 **Automatic Sync**: Real-time syncing of calendar appointments to monday.com items
- 🔐 **Secure OAuth**: Uses OAuth 2.0 for both Google Calendar and monday.com
- 🎯 **Custom Mapping**: Map calendar fields to any board columns
- 📊 **Sync Logs**: Track all sync activities and troubleshoot errors
- 🎨 **Theme Support**: Automatically adapts to monday.com dark/light themes
- ⚡ **Webhook-based**: Instant updates using Google Calendar webhooks

## Setup Instructions

### 1. Prerequisites

- Node.js 18 or higher
- A monday.com account with board admin access
- A Google account with Google Calendar
- Backend deployed at `https://calsync-a36c94478b4e.herokuapp.com`

### 2. Installation

```bash
cd apps/google-appointment-app
npm install
```

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_BACKEND_URL=https://calsync-a36c94478b4e.herokuapp.com
```

### 4. Development

Start the development server:

```bash
npm start
```

The app will open at `http://localhost:3000`

### 5. Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

### 6. Deploy to monday.com

1. Build the app: `npm run build`
2. Create a zip file: `npm run pack`
3. Upload `build.zip` to monday.com app management
4. Configure OAuth redirect URLs in monday.com app settings:
   - `https://calsync-a36c94478b4e.herokuapp.com/auth/google/callback`
   - `https://calsync-a36c94478b4e.herokuapp.com/auth/monday/callback`
5. Set webhook URL: `https://calsync-a36c94478b4e.herokuapp.com/monday/app-events`

## Usage

### First-Time Setup

1. **Connect Accounts**: Authenticate with both Google Calendar and monday.com
2. **Select Calendar**: Choose which Google Calendar to sync from
3. **Select Board**: Choose which monday.com board to sync to
4. **Map Columns**: Map calendar fields to board columns
5. **Activate Sync**: Start the automatic sync

### Managing Sync

- **View Status**: See real-time sync status and last sync time
- **Sync Logs**: Review all sync activities and errors
- **Stop/Start**: Pause and resume syncing at any time
- **Reconfigure**: Change calendar, board, or column mappings

## Column Mapping

The app syncs the following Google Calendar fields:

| Calendar Field | Recommended Column Type | Required |
|---------------|------------------------|----------|
| Event Title | Text, Name | ✅ Yes |
| Start Date/Time | Date, DateTime | ✅ Yes |
| End Date/Time | Date, DateTime | No |
| Attendee Email | Text, Email | No |
| Attendee Name | Text, People | No |
| Event Status | Status, Text | No |
| Description | Long Text | No |
| Location | Text, Location | No |
| Event URL | Link, Text | No |
| External ID | Text | No (recommended) |

## Troubleshooting

### Authentication Issues

- Make sure popup blockers are disabled
- Check that OAuth redirect URLs are correctly configured
- Verify that backend is accessible

### Sync Not Working

- Check sync logs for specific errors
- Verify column mappings are correct
- Ensure webhook hasn't expired (restart sync if needed)
- Check that both Google and monday.com are authenticated

### No Calendars/Boards Showing

- Verify OAuth authentication is successful
- Check backend logs for API errors
- Ensure you have proper permissions

## Architecture

```
Frontend (React)
    ↓
Backend (Node.js/Express)
    ↓
PostgreSQL Database
    ↓
Google Calendar API ←→ monday.com GraphQL API
```

## Tech Stack

- **Frontend**: React 18, monday-sdk-js
- **Backend**: Node.js, Express, PostgreSQL
- **APIs**: Google Calendar API, monday.com GraphQL API
- **Hosting**: Backend on Heroku, Frontend on monday.com
- **Database**: PostgreSQL (Heroku addon)

## Support

For issues, feature requests, or questions:
- Visit: https://satisfactiondrivers.com/contact-us
- Documentation: https://satisfactiondrivers.com/calsync-documentation

## License

Proprietary - Satisfaction Drivers © 2025

## Developer Notes

### Project Structure

```
src/
├── components/
│   ├── AuthenticationSection.js   # OAuth flows
│   ├── CalendarSelector.js        # Calendar picker
│   ├── BoardSelector.js           # Board picker
│   ├── ColumnMapper.js            # Field mapping
│   ├── SyncControl.js             # Start/stop sync
│   ├── SyncLogs.js                # Log viewer
│   ├── StatusIndicator.js         # Status display
│   └── ConfigurationPanel.js      # Main wizard
├── services/
│   └── api.js                     # Backend API calls
├── App.js                          # Main app component
├── viewPage.js                     # Viewer-only page
└── index.js                        # Entry point
```

### Backend Endpoints Used

- `GET /auth/status/:userId` - Check Google auth
- `GET /auth/monday/status/:userId` - Check Monday auth
- `GET /auth/google?userId=` - Initiate Google OAuth
- `GET /auth/monday?userId=` - Initiate Monday OAuth
- `POST /auth/revoke/:userId` - Revoke Google auth
- `GET /api/calendars/:userId` - Get calendars
- `GET /api/boards?userId=` - Get boards
- `GET /api/boards/:boardId?userId=` - Get board details
- `POST /api/sync-config` - Save configuration
- `GET /api/sync-config/:userId` - Get configuration
- `GET /api/sync-status/:userId` - Get sync status
- `POST /api/start-sync` - Start sync
- `POST /api/stop-sync` - Stop sync






