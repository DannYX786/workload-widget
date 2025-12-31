# Workload Widget for monday.com

A dashboard widget that shows accurate workload per person by combining assignees from multiple People columns, supporting effort-based calculations, and providing drill-down task visibility.

## 🎯 Problem Statement

On monday.com, the native Workload widget can only use one People column and treats tasks mostly as equal units. Teams that use multiple People columns (Owner, Designer, Reviewer, QA, etc.) can't see the true workload of all contributors, and secondary assignees are effectively invisible in capacity planning. Workload also doesn't properly reflect effort (hours, story points, logged time).

## ✨ Solution

This widget provides accurate workload tracking by:
- **Combining assignees** from multiple People columns on a board
- **Using an optional Effort column** (Number or Time Tracking) instead of plain task count
- **Handling shared tasks** via Split vs Sum logic
- **Drill-down capability** to see which tasks are driving someone's workload
- **No backend service** - All logic runs in the React widget using monday SDK + Storage API

## 🚀 Core Features (MVP)

### 1. Configuration UI (Vibe UI)
- Select board automatically from context
- Choose one Date/Timeline column
- Select multiple People columns
- Optional Effort column (Number or Time Tracking)
- Choose distribution mode: Split vs Sum
- Set alert threshold for overload detection

### 2. Workload Calculation
- **With Effort column**: workload = sum of effort values
- **Without Effort column**: workload = task count
- **Split mode**: effort ÷ number of assignees
- **Sum mode**: full effort assigned to each person

### 3. Dashboard View
- One card per person showing:
  - Name with avatar
  - Total workload number
  - Task count
  - Overload indicator (⚠️ badge + red border)
  - Status badge (✓ OK or ⚠️ Overloaded)
- Expandable rows to see task details:
  - Task name
  - Effort value
  - Date/Timeline
- Click any task to open the item in monday.com

### 4. Manual Sync
- "Sync Now" button to refetch and recalculate workload
- Loading states during data fetch
- Error handling with user-friendly messages

### 5. Theme Support
- Automatically matches monday.com theme (Light/Dark/Night/Black)
- All colors and borders adapt dynamically
- Professional Vibe UI components throughout

## 🛠️ Technology Stack

- **Frontend**: React 18 (create-react-app)
- **UI Library**: @vibe/core v8.19.0 (monday.com design system)
- **Icons**: @vibe/icons v1.28.0
- **Layout**: @vibe/layout (Box, Flex components)
- **SDK**: monday-sdk-js
- **APIs**: 
  - monday.com GraphQL API (board data)
  - monday.storage.instance (configuration persistence)

## 📋 Prerequisites

- Node.js 14+ and npm
- Access to monday.com board with:
  - At least one People column
  - Optional: Date/Timeline column
  - Optional: Number or Time Tracking column

## 🔧 Installation & Setup

### 1. Install Dependencies
```bash
cd apps/workload-widget
npm install
```

### 2. Development Mode
```bash
npm start
```
Opens at http://localhost:3000 with mock data enabled.

### 3. Production Build
```bash
npm run build
```
Creates optimized build in `build/` folder.

## 📝 Configuration

### Mock Data Mode
For local development, mock data is enabled by default:
```javascript
// src/mockData.js
export const USE_MOCK_DATA = true; // Change to false for production
```

Mock data includes 3 users (D, Alice, FT) with 4 sample tasks.

### OAuth Scopes Required
Configure these scopes in monday.com Developer Portal:
- `boards:read` - Read board data
- `storage:read` - Read widget configuration
- `storage:write` - Save widget configuration
- `me:read` - Get user context and theme

## 🎮 Usage

### First-Time Setup
1. Add widget to your monday.com board
2. Configuration modal appears automatically
3. Select your columns:
   - **Date/Timeline Column**: Required (e.g., "Timeline", "Due Date")
   - **People Columns**: Select one or more (e.g., "Owner", "Designer", "QA")
   - **Effort Column**: Optional (e.g., "Story Points", "Hours")
4. Choose distribution mode:
   - **Split**: Divide effort equally among assignees
   - **Sum**: Give full effort to each assignee
5. Set overload threshold (default: 15)
6. Click "Save Configuration"

### Daily Use
1. View dashboard showing all team members
2. Check workload numbers and overload indicators
3. Click on a person card to expand and see their tasks
4. Click any task to open it in monday.com
5. Click "Sync Now" to refresh data
6. Access ⚙️ Settings to reconfigure anytime

## 📊 How Workload is Calculated

### Example 1: Split Mode with Effort
**Task**: "Design UI Components" (8 hours)  
**Assignees**: D, Alice  
**Result**: D gets 4 hours, Alice gets 4 hours

### Example 2: Sum Mode with Effort
**Task**: "Backend API" (16 hours)  
**Assignees**: D, Alice  
**Result**: D gets 16 hours, Alice gets 16 hours

### Example 3: No Effort Column
**Task**: "Documentation"  
**Assignees**: D, Alice  
**Result**: Each gets 1 unit (task count)

### Example 4: Multiple People Columns
**Task**: "QA Testing"  
**Owner**: Alice (from Owner column)  
**Designer**: D (from Designer column)  
**QA**: FT (from QA column)  
**Result**: Workload distributed to all 3 people

## 🎨 UI Components

### Configuration Modal
- Vibe Modal with header, content, and footer
- Native HTML `<select>` dropdowns (Vibe Dropdown replaced for reliability)
- Vibe Checkboxes for people column selection
- Vibe TextField for threshold input
- Vibe Buttons for save/cancel

### Dashboard
- Vibe Box cards with responsive CSS Grid layout
- Vibe Avatar components with initials
- Vibe IconButton for expand/collapse
- Vibe Button for sync action
- Vibe Loader for loading states
- Custom status badges (OK/Overloaded)

## 🔍 Project Structure

```
workload-widget/
├── src/
│   ├── components/
│   │   ├── ConfigModal-vibe.js      # Configuration UI (Vibe components)
│   │   └── WorkloadDashboard-vibe.js # Dashboard UI (Vibe components)
│   ├── services/
│   │   ├── dataService.js            # GraphQL data fetching
│   │   ├── storageService.js         # Storage API wrapper
│   │   └── workloadCalculator.js     # Workload calculation logic
│   ├── App.js                         # Main app component
│   ├── App.css                        # App-level styles
│   ├── mockData.js                    # Mock data for development
│   └── index.js                       # Entry point with Vibe CSS imports
├── public/
│   ├── index.html
│   ├── manifest.json
│   └── bootstrap.css
├── build/                             # Production build output
├── package.json
└── README.md
```

## 🧪 Testing

### Local Testing with Mock Data
1. Set `USE_MOCK_DATA = true` in `src/mockData.js`
2. Run `npm start`
3. Test all features:
   - Configuration modal
   - Workload calculations
   - Expand/collapse
   - Theme switching (simulate in browser DevTools)

### Production Testing
1. Set `USE_MOCK_DATA = false`
2. Build: `npm run build`
3. Deploy build folder
4. Test with real monday.com board
5. Verify OAuth scopes are configured

## 🐛 Troubleshooting

### Issue: Dropdowns not working
**Solution**: We use native HTML `<select>` instead of Vibe Dropdown. Ensure you're using the `ConfigModal-vibe.js` component.

### Issue: Vibe components not styled
**Solution**: Ensure these imports are in `src/index.js`:
```javascript
import 'monday-ui-style/dist/index.min.css';
import '@vibe/core/tokens';
```

### Issue: Theme not matching
**Solution**: All theme logic is in `App.js` `setupThemeListener()`. Verify monday SDK is initialized.

### Issue: Storage API not persisting
**Solution**: 
1. Check OAuth scopes: `storage:read` + `storage:write`
2. Verify you're not in mock mode
3. Check browser console for errors

## 📈 Performance Considerations

- **Pagination**: Handles large boards with cursor-based pagination
- **Text Truncation**: Long names/tasks use ellipsis
- **Responsive Grid**: Uses `minmax()` for dynamic column sizing
- **Efficient Rendering**: Expand/collapse uses React state, no DOM manipulation
- **Theme Transitions**: Smooth color transitions (0.3s)

## 🔐 Security & Privacy

- No backend server - all processing client-side
- Configuration stored in monday.com servers (Storage API)
- No external API calls
- OAuth scopes follow principle of least privilege

## 📦 Deployment

### Option 1: monday.com App Feature
1. Create app in monday.com Developer Portal
2. Upload `build/` folder contents
3. Configure OAuth scopes
4. Set app URL to your hosting
5. Install app on workspace

### Option 2: Custom Deployment
1. Host `build/` folder on any static hosting (Netlify, Vercel, AWS S3)
2. Update app URL in monday.com settings
3. Ensure CORS is configured for monday.com domains

## 🚧 Future Enhancements (v1.1)

Not included in current MVP, planned for future releases:
- Multi-board aggregation
- Drag-and-drop reassignment
- Auto background sync
- Capacity per person (hours/week)
- Custom effort allocation per person
- Out-of-office sync
- Slack/email overload notifications


## 🙏 Acknowledgments

- monday.com for SDK and Vibe UI library
- React team for create-react-app
- Design inspiration from monday.com native widgets

---


## ⚡ Quick Start

1. **Install dependencies:**
  ```bash
  npm install
  ```
2. **Start in development mode:**
  ```bash
  npm start
  ```
  (Opens with mock data at http://localhost:3000)
3. **Build for production:**
  ```bash
  npm run build
  ```
4. **Add the widget to your monday.com dashboard.**
5. **Configure columns and settings in the modal.**

## 🧩 Feature Explanation

| Feature                | Description                                                                 |
|------------------------|-----------------------------------------------------------------------------|
| Multi-People Columns   | Combine workload from multiple People columns (Owner, Designer, QA, etc.)    |
| Effort Column Support  | Use Number or Time Tracking columns for effort-based workload                |
| Split vs Sum           | Split: Effort divided among assignees. Sum: Full effort to each assignee     |
| Drill-down             | Expand a person to see all their assigned tasks                             |
| Click-to-Open          | Click any task to open it in monday.com                                     |
| Manual Sync            | "Sync Now" button to refresh data                                           |
| Overload Alert         | Custom threshold for overload, with visual indicator                        |
| Theme Support          | Adapts to monday.com Light/Dark/Night/Black themes                         |
| No Backend             | All logic runs in the browser; config stored via monday Storage API         |

## 🧮 How Workload is Calculated (Details)

| Mode   | Formula                                      | Example (Effort=8, 2 people) |
|--------|-----------------------------------------------|------------------------------|
| Split  | Effort / Number of Assignees                  | 8 / 2 = 4 per person         |
| Sum    | Effort assigned fully to each assignee        | 8 to each person             |
| None   | No effort column: 1 unit per task per person  | 1 per person                 |

**Edge Cases:**
- If no effort column: each task = 1 unit
- If a person is in multiple People columns for the same task, they are only counted once
- If effort column is empty, defaults to 0 for that task

## 🚦 Known Limitations (MVP)

- Only supports a single board per widget instance
- No drag-and-drop or reassignment from the dashboard
- No per-person capacity (e.g., hours/week)
- No calendar or out-of-office sync
- No multi-board aggregation
- No Slack/email notifications

## ❓ FAQ

**Q: Can I use more than one board?**
A: Not in this MVP. Each widget instance supports one board.

**Q: What if I have no Effort column?**
A: Each task counts as 1 unit for workload.

**Q: How are shared tasks handled?**
A: Use Split mode to divide effort, or Sum mode to credit full effort to each assignee.

**Q: Can I see which tasks are overloading someone?**
A: Yes! Expand their row to see all assigned tasks and their effort values.

**Q: Where is my data stored?**
A: All configuration is stored securely in monday.com via the Storage API. No external servers are used.

## 🗺️ Roadmap

- Multi-board support
- Per-person capacity and availability
- Drag-and-drop task reassignment
- Calendar integration
- Slack/email overload alerts
- Custom effort allocation per person


**Version**: 1.0.0 (MVP)
