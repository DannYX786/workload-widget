<!-- eabf21b8-83b7-465f-acc7-9a0b07cc57f1 2bfc87cd-4430-4671-bf83-d452b6b232af -->
# Google Calendar Appointments to monday.com - Frontend Implementation

## Overview

Create a new Board View app at `apps/google-appointment-app` that connects to the existing deployed backend (`https://calsync-a36c94478b4e.herokuapp.com`) to sync Google Calendar appointments to monday.com boards.

## Architecture

**Frontend Stack:**

- React 18
- monday-sdk-js for monday.com integration
- Existing monorepo structure & shared components

**Backend (Already Deployed):**

- Heroku: `https://calsync-a36c94478b4e.herokuapp.com`
- Postgres database for token storage
- OAuth flows for Google & Monday
- Webhook handling for real-time sync

## Implementation Steps

### 1. Create App Structure

Create new directory `apps/google-appointment-app` with standard React app structure:

- Copy package.json from `apps/google-calendar-app` as template
- Update app name and dependencies
- Create `src/` with main components
- Copy `public/` folder structure
- Add app icon/images

### 2. Core Components

**App.js (Main Component)**

- Initialize monday SDK
- Get user context (userId, theme, isViewOnly)
- Theme detection and updates
- Route between ViewPage (for viewers) and main configuration interface

**ConfigurationPanel.js**

- Step-by-step wizard interface:

  1. Authentication (Google & Monday)
  2. Calendar selection
  3. Board selection  
  4. Column mapping
  5. Sync activation

- Use monday SDK storage for persisting configuration

**AuthenticationSection.js**

- Check auth status for Google and Monday via backend API
- OAuth popup buttons for both services
- Listen for OAuth callback messages (postMessage)
- Display connection status with visual indicators
- Disconnect buttons

**CalendarSelector.js**

- Fetch user's Google Calendars from backend
- Dropdown to select which calendar to sync
- Display calendar name and details

**BoardSelector.js**

- Fetch user's Monday boards from backend (using server-held OAuth token)
- Dropdown to select target board
- Fetch and display board columns for mapping

**ColumnMapper.js**

- Interactive UI to map Google Calendar fields to Monday columns:
  - Event Title (required) → Text column
  - Start Date/Time (required) → Date column
  - End Date/Time → Date column
  - Attendee Email → Text/Email column
  - Attendee Name → Text/Person column
  - Event Status → Status column
  - Description → Long Text column
  - Location → Text column
  - Event URL → Link column
  - External ID (hidden) → Text column
- Validate column types match
- Save mapping to backend

**SyncControl.js**

- Start/Stop sync buttons
- Display webhook status (active/inactive)
- Show webhook expiration date
- Manual sync trigger button

**SyncLogs.js**

- Fetch and display sync logs from backend
- Real-time log updates
- Filter by status (success/error)
- Show event details, timestamps, actions

**StatusIndicator.js**

- Visual status display (connected/syncing/error)
- Show last sync time
- Display sync statistics

### 3. API Integration

Create `services/api.js` with functions for:

- `checkGoogleAuth(userId)` - GET `/auth/status/:userId`
- `checkMondayAuth(userId)` - GET `/auth/monday/status/:userId`
- `initiateGoogleAuth(userId)` - Open OAuth popup
- `initiateMondayAuth(userId)` - Open OAuth popup
- `getCalendars(userId)` - GET `/api/calendars/:userId`
- `getBoards(userId)` - GET `/api/boards?userId=`
- `getBoardDetails(boardId, userId)` - GET `/api/boards/:boardId?userId=`
- `saveSyncConfig(userId, config)` - POST `/api/sync-config`
- `getSyncConfig(userId)` - GET `/api/sync-config/:userId`
- `getSyncStatus(userId)` - GET `/api/sync-status/:userId`
- `startSync(userId)` - POST `/api/start-sync`
- `stopSync(userId)` - POST `/api/stop-sync`
- `getSyncLogs(userId, limit)` - GET `/api/sync-status/:userId?limit=`

### 4. OAuth Flow Implementation

**Google OAuth:**

1. User clicks "Connect Google Calendar"
2. Open popup: `BACKEND_URL/auth/google?userId={userId}`
3. User authenticates with Google
4. Callback closes popup and sends postMessage
5. Frontend listens for `GOOGLE_AUTH_SUCCESS` message
6. Update UI to show connected status

**Monday OAuth:**

1. User clicks "Connect monday.com"
2. Open popup: `BACKEND_URL/auth/monday?userId={userId}`
3. User authenticates with monday
4. Callback closes popup and sends postMessage
5. Frontend listens for `MONDAY_AUTH_SUCCESS` message
6. Update UI to show connected status

### 5. State Management

Use React hooks for:

- `useAuth()` - Manage authentication state
- `useConfig()` - Manage sync configuration
- `useSyncStatus()` - Track sync status
- `useTheme()` - Monday theme integration

### 6. UI/UX Design

**Layout:**

- Header with app logo and name
- Progress indicators for setup steps
- Clean, modern interface following Monday's design system
- Responsive layout
- Loading states
- Error handling with helpful messages

**User Flow:**

1. Open app in monday board
2. If viewer → show ViewPage
3. If not authenticated → show auth buttons
4. Once authenticated → show configuration wizard
5. Select calendar → select board → map columns
6. Start sync → show status and logs

### 7. Error Handling

- Network errors with retry logic
- OAuth failures with clear messages
- Invalid configuration warnings
- Token expiration handling
- Backend unavailability fallback

### 8. Testing Considerations

- Test OAuth flows in popup windows
- Verify postMessage communication
- Test with different board column types
- Handle monday SDK context variations
- Test theme switching

## Key Files to Create

```
apps/google-appointment-app/
├── package.json
├── public/
│   ├── index.html
│   ├── manifest.json
│   ├── calendar-icon.png
│   └── bootstrap.css
├── src/
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   ├── index.css
│   ├── viewPage.js
│   ├── components/
│   │   ├── ConfigurationPanel.js
│   │   ├── AuthenticationSection.js
│   │   ├── CalendarSelector.js
│   │   ├── BoardSelector.js
│   │   ├── ColumnMapper.js
│   │   ├── SyncControl.js
│   │   ├── SyncLogs.js
│   │   └── StatusIndicator.js
│   └── services/
│       └── api.js
└── README.md
```

## Backend Issues to Address (Optional)

While implementing frontend, consider these backend improvements:

1. **Add monday item mapping table** for faster lookups instead of searching all items
2. **Implement webhook auto-renewal** cron job before expiration
3. **Add explicit cancelled event handling** for deletions
4. **Improve column type validation** before data insertion

## Configuration for Monday App

Set these in monday app settings:

- **Redirect URLs:** 
  - `https://calsync-a36c94478b4e.herokuapp.com/auth/google/callback`
  - `https://calsync-a36c94478b4e.herokuapp.com/auth/monday/callback`
- **Webhook URL:** `https://calsync-a36c94478b4e.herokuapp.com/monday/app-events`
- **OAuth Scopes:** `boards:read boards:write users:read`

## Environment Variables

Frontend will use:

- `REACT_APP_BACKEND_URL=https://calsync-a36c94478b4e.herokuapp.com`

Backend already has all necessary environment variables configured.

### To-dos

- [ ] Create apps/google-appointment-app directory with package.json, public folder, and basic React structure
- [ ] Create App.js with monday SDK initialization, user context, and theme handling
- [ ] Create services/api.js with all backend API integration functions
- [ ] Create AuthenticationSection component with OAuth flows for Google and Monday
- [ ] Create CalendarSelector component to fetch and display user's Google Calendars
- [ ] Create BoardSelector component to fetch and display user's Monday boards
- [ ] Create ColumnMapper component for mapping Google Calendar fields to Monday columns
- [ ] Create SyncControl component with start/stop sync functionality
- [ ] Create SyncLogs component to display sync history and status
- [ ] Create ConfigurationPanel component to orchestrate the setup wizard flow
- [ ] Create viewPage.js for read-only viewers
- [ ] Add CSS styling for all components with Monday design system compatibility
- [ ] Test complete flow: OAuth, calendar selection, board selection, column mapping, and sync activation