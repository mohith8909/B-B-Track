# AdTrack — Marketing Campaign Management System

AdTrack is a professional, internal-use-only tool for marketing teams to manage campaigns, deliverables, and budgets across multiple channels.

## Setup

1. **Install Dependencies**  
   `npm install`

2. **Run Development Server**  
   `npm run dev`

3. **Build for Production**  
   `npm run build`

## Features

- **Multi-channel Support**: Dedicated forms for Meta (FB/IG), Google Ads, Print (Newspaper/Magazine), OOH, and more.
- **Unified Dashboard**: Real-time KPI tracking and activity feed.
- **Approvals Workflow**: Centralized queue for creative sign-off.
- **Reporting**: Visual data charts (Recharts) and Excel/CSV exports (SheetJS).
- **Zustand Persistence**: All data is saved locally in your browser workspace.

## How to add a new Channel Type

1. Add the channel constant to `src/lib/constants.js`.
2. Define the Zod schema in `src/lib/validators.js`.
3. Create a new form component in `src/components/channels/`.
4. Register the form in `CampaignNewPage.jsx`.

## Keyboard Shortcuts

- `Cmd/Ctrl + K`: Global Search focus.
- `Esc`: Close drawers/modals.
- `Enter`: Submit most forms.
