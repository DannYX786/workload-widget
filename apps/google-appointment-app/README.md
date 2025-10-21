# Google Calendar Appointment Sync for Monday.com

A Monday.com app that automatically syncs Google Calendar appointments to Monday boards in real-time.

## Features

- **Real-time Sync**: Automatically creates Monday items when appointments are booked
- **Two-way Updates**: Handles appointment changes and cancellations
- **Custom Field Mapping**: Map Google Calendar fields to Monday columns
- **Dashboard Widget**: Compact status view for dashboards
- **Board View**: Full configuration interface
- **Error Handling**: Robust retry logic and deduplication
- **Secure**: OAuth 2.0 authentication with Google

## Installation

### Prerequisites

- Monday.com account with API access
- Google Calendar account
- Backend service deployed (see backend README)

### Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Backend URL**
   Create a `.env` file in the app directory:
   ```bash
   REACT_APP_BACKEND_URL=https://your-backend.herokuapp.com
   ```

3. **Build the App**
   ```bash
   npm run build
   ```

4. **Pack for Upload**
   ```bash
   npm run pack
   ```

5. **Upload to Monday.com**
   - Go to your Monday.com account
   - Navigate to Apps & Integrations
   - Upload the generated `build.zip` file

## Usage

### Board View (Configuration)

1. **Connect Google Calendar**
   - Click "Connect Google Calendar"
   - Authorize the app in the popup window

2. **Select Calendar**
   - Choose which Google Calendar to sync
   - Primary calendar is recommended

3. **Configure Monday.com**
   - Enter your Monday API token
   - Select the target board
   - Map calendar fields to board columns

4. **Start Sync**
   - Click "Start Sync" to begin real-time synchronization
   - Monitor sync status and logs

### Dashboard Widget (Status)

- View sync status (Active/Inactive)
- See last sync time
- Monitor recent activity
- Quick access to configuration

## Field Mapping

The app supports mapping the following Google Calendar fields to Monday columns:

- **Event Title** → Text Column
- **Start Date/Time** → Date Column
- **End Date/Time** → Date Column
- **Attendee Email** → Email Column
- **Attendee Name** → Text Column
- **Event Status** → Status Column
- **Event Description** → Text Column
- **Event Location** → Text Column
- **Event URL** → Link Column

## Configuration Options

### Required Mappings
- Event Title (required)
- Start Date/Time (required)

### Optional Mappings
- All other fields are optional
- Can be configured based on your board structure

## Sync Behavior

### Automatic Item Creation
- New appointments → New Monday items
- Appointment updates → Monday item updates
- Cancellations → Status change or item deletion

### Deduplication
- Events are tracked by unique ID
- Prevents duplicate items
- Handles event modifications correctly

### Error Handling
- Retry failed operations
- Log all sync activities
- Graceful error recovery

## Troubleshooting

### Common Issues

1. **Authentication Failed**
   - Check Google OAuth configuration
   - Verify redirect URI settings
   - Re-authenticate if tokens expire

2. **Sync Not Working**
   - Verify Monday API token permissions
   - Check board and column mappings
   - Review sync logs for errors

3. **Missing Items**
   - Ensure proper column mapping
   - Check board permissions
   - Verify calendar access

### Debug Mode

Enable debug logging by checking browser console for detailed error messages.

## Development

### Local Development

1. **Start Backend**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start Frontend**
   ```bash
   cd apps/google-appointment-app
   npm start
   ```

3. **Configure Environment**
   - Set `REACT_APP_BACKEND_URL=http://localhost:3001`
   - Ensure backend is running on port 3001

### Building for Production

```bash
npm run build
npm run pack
```

## Security

- OAuth 2.0 authentication with Google
- Secure token storage
- HTTPS required for production
- CORS protection
- Input validation and sanitization

## Support

For technical support and questions:
- Check the documentation
- Review error logs
- Contact the development team

## License

This app is provided as-is for Monday.com integration purposes.
