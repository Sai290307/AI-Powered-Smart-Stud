# UI Fixes Plan

## Issues to Fix:

### 1. Missing Navbar on Pages

- [ ] `/documents/page.tsx` - Add shared navbar (currently has NO navbar)
- [ ] `/progress/page.tsx` - Add shared navbar (currently has NO navbar)
- [ ] `/profile/page.tsx` - Already has custom header ✅ (but clean up)
- [ ] `/settings/page.tsx` - Already has custom header ✅

### 2. Clean Up Chat Area (Unnecessary Buttons)

- [ ] Remove "Upgrade Features" button from desktop header
- [ ] Remove "Pro" badge from mobile header
- [ ] Remove "Pro Feature" card from right panel
- [ ] Remove "Podcast" from quick actions (non-functional)
- [ ] Remove mock generate content buttons that don't work
- [ ] Remove mock "Recent Chats" with hardcoded data
- [ ] Remove mock "Your Documents" with hardcoded data
- [ ] Remove mock "Learning Tools" & "Achievements" with hardcoded data
- [ ] Simplify sidebar to only functional elements

### 3. UI Errors

- [ ] Fix `variant="premium"` - Add "premium" variant to button.tsx
- [ ] Add `.gradient-brand` bg class references consistency
- [ ] Documents page needs the shared header/navbar

### 4. Create Shared Dashboard Navbar Component

- [ ] Create `frontend/components/layout/dashboard-header.tsx` - reusable header with user menu
