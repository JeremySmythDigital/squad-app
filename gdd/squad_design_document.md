# Squad - App Design Document
**Version 1.0**  
**Last Updated: March 2, 2026**

---

## Executive Summary

**Product Name:** Squad  
**Tagline:** Simple team communication for youth sports  
**Target Market:** Recreational youth sports teams (softball, baseball, soccer)  
**Platform:** Progressive Web App (PWA)  
**Pricing Model:** $20 per team per season

Squad is a streamlined team communication hub designed to replace chaotic group text messages with structured, low-noise coordination for volunteer coaches and non-technical parents. The app prioritizes simplicity above feature richness, focusing on the essential workflows that make youth sports teams function smoothly.

---

## 1. Product Vision & Design Philosophy

### 1.1 Core Problem Statement

Youth sports teams currently rely on group text messages for coordination, which creates:
- Information chaos with no clear separation between announcements and conversation
- Lost messages about game times, practice changes, and volunteer needs
- Difficulty tracking who's attending which events
- No centralized place for rosters, schedules, and assignments
- Frustration for non-technical parents who need simple tools

### 1.2 Solution Philosophy

Squad solves this by providing **just enough structure** without overwhelming users:

**Simplicity First**
- If a feature adds complexity, it doesn't belong in v1
- UI should be intuitive for parents who rarely use apps
- Onboarding should take less than 2 minutes

**Low-Noise Communication**
- One-way announcements prevent reply-all chaos
- Event-specific comment threads keep conversations scoped
- Clear visual hierarchy separates critical info from discussion

**Mobile-First PWA**
- Installable on iOS and Android without app store friction
- Works offline for viewing rosters and schedules
- Push notifications for important updates

### 1.3 What Squad Is NOT

Squad explicitly avoids becoming:
- A full sports management platform (no stats, performance tracking)
- A league-wide admin tool (focused on single teams)
- A social network with media galleries and complex chat
- A replacement for specialized coaching tools

---

## 2. Target Users & User Stories

### 2.1 Primary User Personas

#### Persona 1: The Volunteer Coach
**Name:** Sarah, 38, Marketing Manager  
**Tech Comfort:** Medium  
**Pain Points:**
- Spends 30+ minutes coordinating each game via group text
- Can't track who's bringing snacks or doing first base coaching
- Parents miss important announcements in long text threads

**Goals:**
- Post practice/game info once, reach everyone
- See who can attend each event at a glance
- Assign volunteer roles without back-and-forth texting

#### Persona 2: The Non-Technical Parent
**Name:** Mike, 44, Construction Supervisor  
**Tech Comfort:** Low  
**Pain Points:**
- Group texts are overwhelming and hard to follow
- Misses game time changes buried in conversation
- Doesn't know how to use complex apps with many features

**Goals:**
- Quickly see when and where the next game is
- RSVP if his daughter can attend
- Get reminded about snack duty without digging through texts

### 2.2 User Stories

#### Coach Stories
1. As a coach, I want to post an announcement about a practice change so all parents see it without getting lost in replies
2. As a coach, I want to create a game event with time/location so parents know where to be
3. As a coach, I want to see who's attending each game so I know if we have enough players
4. As a coach, I want to assign volunteer roles (snack duty, first base coach) so responsibilities are clear
5. As a coach, I want to create a practice plan so I stay organized and can share drills with assistant coaches

#### Parent Stories
1. As a parent, I want to see upcoming games and practices in one place so I can plan our schedule
2. As a parent, I want to RSVP for my child's attendance so the coach knows who's coming
3. As a parent, I want to leave a note if we're running late so the coach isn't worried
4. As a parent, I want to volunteer for snack duty or base coaching in a simple way
5. As a parent, I want to sync the team schedule to my Google Calendar so it appears with my other commitments

#### Admin Stories
1. As a team admin, I want to add players to the roster so everyone is in the system
2. As a team admin, I want to invite parents via email/link so they can join the team
3. As a team admin, I want to assign coach/parent roles so permissions are appropriate

---

## 3. Feature Specifications

### 3.1 MVP Feature Set (Phase 1-8)

The following features represent the complete MVP, organized by build phase:

#### Phase 1: Foundation & Authentication
- User registration and login (email/password)
- Team creation by admin
- Join team via invite code or link
- User profile (name, role)

#### Phase 2: Roster Management
- Add/edit/remove players
- Assign parent relationships to players
- View team roster with player names and parent contacts
- Player uniform numbers and positions (optional fields)

#### Phase 3: Event Management
- Create events (game, practice, team meeting)
- Event details: date, time, location, opponent (for games)
- Edit and delete events
- View events in chronological list
- Mark events as "game" vs "practice" with visual distinction

#### Phase 4: RSVP System
- Players can RSVP: Attending / Not Attending / Maybe
- Parents RSVP on behalf of their children
- View attendance count and list for each event
- Late/early arrival notes (optional text field)
- Absence notifications visible to coaches

#### Phase 5: Announcements
- Create team-wide announcements
- Announcements are one-way (no replies)
- Pin important announcements to top
- Delete announcements (coaches only)
- Push notification for new announcements

#### Phase 6: Event Comments
- Threaded comments per event (separate from announcements)
- Parents and coaches can participate
- Comments scoped to specific event (no general chat)
- Push notification for new comments on events you've interacted with

#### Phase 7: Volunteer Management
- Create volunteer slots for events (snack duty, base coach, etc.)
- Sign up for volunteer slots
- View who signed up for each slot
- Unfilled slot indicators
- Reminder notifications for upcoming volunteer duties

#### Phase 8: Calendar Integration & Practice Plans
- Google Calendar export (iCal feed)
- Sync team schedule to personal calendar
- Practice plan template (warm-up, drills, scrimmage)
- Attach practice plan to practice events
- View practice plans (coaches and assistant coaches only)

### 3.2 Features Explicitly Excluded from MVP

The following will NOT be built in initial version:

**Payment Processing**
- Defer until product-market fit is validated
- Initial teams can be manually provisioned

**Player Statistics & Performance**
- Out of scope for recreational focus
- Adds complexity parents don't need

**Media Galleries**
- File uploads and photo sharing create moderation burden
- Can be added post-MVP if requested

**League-Wide Administration**
- MVP focuses on single-team use case
- Multi-team organization features are future consideration

**Complex Messaging**
- No direct messages between users
- No general team chat room
- Keeps noise low and focus clear

**SMS Notifications**
- Cost and complexity too high for MVP
- Push notifications sufficient for PWA users

---

## 4. Technical Architecture

### 4.1 Technology Stack

**Frontend**
- **React 18+** - Component-based UI library
- **TypeScript** - Type safety and developer experience
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first styling
- **PWA Features** - Service worker, manifest, offline support

**Backend**
- **Supabase** - Backend-as-a-Service
  - PostgreSQL database
  - Row-level security (RLS)
  - Real-time subscriptions
  - Authentication (email/password, social auth ready)
  - Edge functions for server-side logic

**Payments (Post-MVP)**
- **Stripe** - Subscription billing

**Infrastructure**
- **Vercel** or **Netlify** - Frontend hosting
- **Supabase Cloud** - Managed backend
- **Custom Domain** - squad.app or similar

### 4.2 Database Schema

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Teams Table
```sql
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  sport TEXT, -- 'softball', 'baseball', 'soccer', etc.
  season TEXT, -- 'Spring 2026', 'Fall 2025'
  invite_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Team Members Table (Junction)
```sql
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL, -- 'coach', 'assistant_coach', 'parent'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);
```

#### Players Table
```sql
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  jersey_number INTEGER,
  position TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Player Parents Table (Junction)
```sql
CREATE TABLE player_parents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(player_id, user_id)
);
```

#### Events Table
```sql
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'game', 'practice', 'meeting'
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT,
  opponent TEXT, -- For games
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### RSVPs Table
```sql
CREATE TABLE rsvps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  status TEXT NOT NULL, -- 'attending', 'not_attending', 'maybe'
  notes TEXT, -- Late arrival, early departure, etc.
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, player_id)
);
```

#### Announcements Table
```sql
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  pinned BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Comments Table
```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Volunteer Slots Table
```sql
CREATE TABLE volunteer_slots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  role TEXT NOT NULL, -- 'snack_duty', 'first_base_coach', etc.
  assigned_to UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Practice Plans Table
```sql
CREATE TABLE practice_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  warmup TEXT,
  drills TEXT,
  scrimmage TEXT,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Subscriptions Table (Post-MVP)
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL, -- 'active', 'canceled', 'past_due'
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4.3 Row-Level Security (RLS) Rules

All tables use Supabase RLS to enforce access control:

**Teams Table**
- Users can only see teams they're members of
- Only coaches can update team details

**Events Table**
- All team members can view events
- Only coaches can create/update/delete events

**RSVPs Table**
- Parents can create/update RSVPs for their own players
- All team members can view all RSVPs

**Announcements Table**
- All team members can view announcements
- Only coaches can create/update/delete announcements

**Comments Table**
- All team members can create comments
- Users can update/delete their own comments
- Coaches can delete any comment

**Volunteer Slots Table**
- All team members can view and sign up for slots
- Coaches can create and delete slots

**Practice Plans Table**
- Only coaches and assistant coaches can view/edit practice plans

### 4.4 API Structure

Supabase provides automatic REST API and real-time subscriptions for all tables.

**Key API Patterns:**

**Authentication**
```typescript
// Sign up
supabase.auth.signUp({ email, password })

// Sign in
supabase.auth.signInWithPassword({ email, password })

// Get current user
supabase.auth.getUser()
```

**Data Operations**
```typescript
// Fetch team events
const { data, error } = await supabase
  .from('events')
  .select('*')
  .eq('team_id', teamId)
  .order('event_date', { ascending: true })

// Create RSVP
const { data, error } = await supabase
  .from('rsvps')
  .insert({
    event_id: eventId,
    player_id: playerId,
    status: 'attending',
    created_by: userId
  })

// Real-time subscription
supabase
  .channel('team-announcements')
  .on('postgres_changes', 
    { event: 'INSERT', schema: 'public', table: 'announcements' },
    (payload) => {
      // Handle new announcement
    }
  )
  .subscribe()
```

### 4.5 PWA Configuration

**Manifest (manifest.json)**
```json
{
  "name": "Squad",
  "short_name": "Squad",
  "description": "Simple team communication for youth sports",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#065f46",
  "theme_color": "#065f46",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

**Service Worker Features**
- Cache static assets for offline viewing
- Background sync for queued actions
- Push notification support

**Push Notifications**
- New announcements
- Event reminders (24 hours before, 2 hours before)
- Volunteer duty reminders
- New comments on events user has interacted with
- RSVP changes for coaches

---

## 5. User Interface Design

### 5.1 Design System

**Color Palette**
- **Primary Green:** Forest green (#065f46, #047857, #10b981)
- **Accent Amber:** Warm amber (#f59e0b, #fbbf24, #fcd34d)
- **Neutrals:** Gray scale for backgrounds and text
- **Status Colors:**
  - Success/Attending: Green
  - Error/Not Attending: Red
  - Warning/Maybe: Amber
  - Info: Blue

**Typography**
- **Headings:** Inter or System UI, bold
- **Body:** Inter or System UI, regular
- **Buttons:** Inter or System UI, medium weight

**Spacing**
- 4px base unit
- Consistent padding: 16px for mobile, 24px for desktop
- Card spacing: 12px between elements

**Components**
- Rounded corners (8px standard, 12px for cards)
- Subtle shadows for elevation
- Clear tap targets (minimum 44px height)

### 5.2 Navigation Structure

**Bottom Tab Bar (Mobile)**
1. **Home** - Upcoming events and quick actions
2. **Schedule** - Full calendar view
3. **Roster** - Team members and players
4. **Announcements** - Team-wide messages

**Top Navigation**
- Team name (center)
- Notifications bell (right)
- Settings/profile menu (right)

**Side Navigation (Desktop)**
- Persistent sidebar with same sections as mobile tabs
- Team switcher at top (for users in multiple teams)

### 5.3 Key Screen Wireframes

#### Home Screen
```
┌─────────────────────────────┐
│ Squad         🔔  ⚙️        │
├─────────────────────────────┤
│                             │
│  👋 Hi Sarah!                │
│                             │
│  NEXT GAME                  │
│  ┌─────────────────────┐   │
│  │ vs. Tigers          │   │
│  │ Sat, Mar 8 • 10:00am│   │
│  │ 📍 Field 3          │   │
│  │ ✅ 8/12 attending   │   │
│  └─────────────────────┘   │
│                             │
│  QUICK ACTIONS              │
│  [Post Announcement]        │
│  [Create Event]             │
│                             │
│  UPCOMING                   │
│  • Practice - Wed 6pm       │
│  • Game vs Eagles - Sat     │
│                             │
└─────────────────────────────┘
┌─────────────────────────────┐
│ Home  Schedule  Roster  📢 │
└─────────────────────────────┘
```

#### Event Detail Screen
```
┌─────────────────────────────┐
│ ← Game vs. Tigers           │
├─────────────────────────────┤
│                             │
│  📅 Saturday, March 8       │
│  🕐 10:00 AM - 12:00 PM    │
│  📍 Lincoln Park Field 3    │
│  ⚾ Home Game               │
│                             │
│  ATTENDANCE (8/12)          │
│  ┌─────────────────────┐   │
│  │ ✅ Emma S.           │   │
│  │ ✅ Jake M.           │   │
│  │ ❌ Lily P. (sick)   │   │
│  │ ❓ Noah K.           │   │
│  └─────────────────────┘   │
│                             │
│  VOLUNTEERS                 │
│  • Snacks: Mike P.          │
│  • First Base: [Sign up]    │
│                             │
│  COMMENTS (3)               │
│  💬 "Running 10 min late"   │
│  💬 "Can I bring drinks?"   │
│                             │
│  [Add Comment]              │
│                             │
└─────────────────────────────┘
```

#### Announcements Screen
```
┌─────────────────────────────┐
│ Announcements      [+ New]  │
├─────────────────────────────┤
│                             │
│  📌 PINNED                  │
│  ┌─────────────────────┐   │
│  │ Season Schedule     │   │
│  │ Updated              │   │
│  │ Posted 3 days ago   │   │
│  └─────────────────────┘   │
│                             │
│  📢 RECENT                  │
│  ┌─────────────────────┐   │
│  │ Practice Canceled   │   │
│  │ Tomorrow's practice │   │
│  │ is canceled due...  │   │
│  │ 2 hours ago         │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ Uniform Pickup      │   │
│  │ Uniforms are ready  │   │
│  │ Yesterday           │   │
│  └─────────────────────┘   │
│                             │
└─────────────────────────────┘
```

#### Roster Screen
```
┌─────────────────────────────┐
│ Roster              [+ Add]  │
├─────────────────────────────┤
│                             │
│  COACHES                    │
│  👤 Sarah Johnson (You)     │
│  👤 Tom Williams            │
│                             │
│  PLAYERS (12)               │
│  ┌─────────────────────┐   │
│  │ #7 Emma Smith       │   │
│  │    Mike & Lisa Smith│   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ #12 Jake Martinez   │   │
│  │    Carlos Martinez  │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ #3 Lily Peterson    │   │
│  │    Amy Peterson     │   │
│  └─────────────────────┘   │
│                             │
└─────────────────────────────┘
```

### 5.4 Component Library

**Buttons**
- Primary (green): Main actions
- Secondary (outlined): Alternative actions
- Danger (red): Delete/remove actions
- Text: Low-priority actions

**Cards**
- Event cards: Title, date/time, location, attendance count
- Announcement cards: Title, preview, timestamp, pin indicator
- Player cards: Name, number, parent info

**Forms**
- Text inputs with clear labels
- Date/time pickers optimized for mobile
- Radio buttons for RSVP status
- Textareas for notes and comments

**Lists**
- Event list: Chronological, grouped by upcoming/past
- Attendance list: Checkmarks, X marks, question marks
- Volunteer slots: Role name, assigned user or "Sign up" button

**Modals**
- Create event form
- Create announcement form
- Edit player form
- Confirm delete actions

---

## 6. User Flows

### 6.1 Onboarding Flow (Coach Creates Team)

1. User signs up with email/password
2. Sees "Create Your First Team" screen
3. Enters team name, sport, season
4. Gets unique invite code and shareable link
5. Prompted to add first players
6. Adds 2-3 players to get started
7. Arrives at home screen with quick action prompts

**Estimated time:** Under 2 minutes

### 6.2 Parent Joining Team Flow

1. Parent receives invite link via text/email from coach
2. Clicks link, arrives at "Join [Team Name]" screen
3. Signs up with email/password
4. Automatically added to team
5. Sees prompt: "Are you a parent of a player?"
6. Selects their child(ren) from roster
7. Arrives at home screen showing next event

**Estimated time:** Under 90 seconds

### 6.3 Coach Creating Game Flow

1. From Home, taps "Create Event"
2. Selects event type: Game
3. Enters opponent name
4. Picks date/time via native date picker
5. Enters location
6. Adds optional notes
7. Taps "Create Game"
8. All team members get push notification
9. Game appears on schedule

**Estimated time:** 45 seconds

### 6.4 Parent RSVP Flow

1. Parent sees push notification: "Game vs. Tigers - Saturday"
2. Opens app to event detail
3. Sees their child's name with RSVP buttons
4. Taps "Attending"
5. Optionally adds note: "Will be 10 min late"
6. Sees confirmation and attendance count update
7. Coach instantly sees updated attendance

**Estimated time:** 15 seconds

### 6.5 Volunteer Sign-Up Flow

1. Parent views game detail
2. Scrolls to "Volunteers" section
3. Sees "Snack Duty: [Sign up]"
4. Taps "Sign up"
5. Confirmation modal: "Sign up for snack duty?"
6. Taps "Confirm"
7. Slot updates to show parent's name
8. Parent gets reminder notification 3 days before game

**Estimated time:** 10 seconds

---

## 7. Development Plan

### 7.1 Build Phases

**Phase 1: Foundation & Authentication (Week 1)**
- Set up React + Vite + TypeScript project
- Configure Tailwind CSS
- Implement Supabase auth integration
- Create login/signup screens
- Basic routing structure
- Team creation flow

**Phase 2: Roster Management (Week 1-2)**
- Players table and API integration
- Add/edit/delete players
- Parent-player relationships
- Roster display screen
- Invite code generation

**Phase 3: Event Management (Week 2-3)**
- Events table and API
- Create event form
- Event list/calendar view
- Event detail screen
- Edit/delete events

**Phase 4: RSVP System (Week 3-4)**
- RSVP table and API
- RSVP buttons on event detail
- Attendance count calculation
- Late/early notes field
- Attendance list view

**Phase 5: Announcements (Week 4)**
- Announcements table and API
- Create announcement form
- Announcements feed
- Pin/unpin functionality
- Delete announcements

**Phase 6: Event Comments (Week 5)**
- Comments table and API
- Comment thread UI
- Add comment form
- Real-time comment updates
- Delete own comments

**Phase 7: Volunteer Management (Week 5-6)**
- Volunteer slots table and API
- Create volunteer slots
- Sign-up mechanism
- Unfilled slot indicators
- Volunteer list view

**Phase 8: Calendar Integration & Practice Plans (Week 6-7)**
- iCal feed generation
- Google Calendar sync button
- Practice plans table and API
- Practice plan form (warmup, drills, scrimmage)
- Practice plan view (coaches only)

**Phase 9: PWA Features (Week 7-8)**
- Service worker setup
- Offline caching strategy
- Install prompts
- Push notification setup
- Icon generation and manifest

**Phase 10: Polish & Testing (Week 8)**
- Responsive design refinements
- Loading states and error handling
- Form validation improvements
- Cross-browser testing
- Performance optimization

### 7.2 AI-Assisted Development Approach

**Tool:** Claude Code with OpenRouter/Ollama cloud  
**Router:** claude-code-router for prompt-to-code workflows

**Development Workflow:**
1. Each phase has a dedicated prompt document
2. Feed phase prompt to Claude Code
3. Generate initial implementation
4. Test and iterate with focused follow-up prompts
5. Commit working phase before moving to next
6. Never proceed to next phase without testing current phase

**Quality Gates:**
- Each phase must build and run without errors
- Core functionality must work on mobile viewport
- Database operations must respect RLS rules
- No phase can break previous phases

### 7.3 Testing Strategy

**Manual Testing**
- Test each flow on iOS Safari (PWA mode)
- Test on Android Chrome (PWA mode)
- Test on desktop Chrome
- Verify offline behavior
- Test push notifications

**User Testing**
- Recruit 2-3 coaches from local league
- Observe onboarding process
- Watch them create first event
- Note confusion points
- Iterate on UI clarity

**Beta Testing**
- Deploy to 2-3 actual teams for full season
- Weekly feedback sessions
- Bug reports via simple form
- Feature requests tracked but deferred post-MVP

---

## 8. Business Model & Pricing

### 8.1 Pricing Strategy

**Base Model:** $20 per team per season

**Rationale:**
- Low enough for recreational teams ($1.60/player for 12-player team)
- High enough to cover costs and validate willingness to pay
- Simple to understand and communicate
- No per-user charges (removes friction)

**Payment Collection (Post-MVP):**
- Stripe subscription billing
- Seasonal billing cycle (not monthly)
- 7-day free trial for new teams
- Pause/resume for off-season

**Freemium Consideration:**
- Offer permanent free tier with limits:
  - 1 team max
  - 10 players max
  - 5 events per month
- Paid tier removes all limits

### 8.2 Cost Structure

**Fixed Costs:**
- Supabase Pro: ~$25/month (scales with usage)
- Domain: ~$15/year
- Vercel/Netlify: Free tier initially, ~$20/month later
- Stripe fees: 2.9% + $0.30 per transaction

**Variable Costs:**
- Push notification service: ~$0.05 per 1000 notifications
- Database bandwidth: Minimal with efficient queries
- Support time: Biggest hidden cost

**Target Margin:**
- At 50 teams x $20 = $1,000/season revenue
- Costs: ~$50/month infrastructure = $150/season
- Support: 5 hours/month x $50/hour = $750/season
- Net: $100/season (not sustainable)

**Sustainable Scale:**
- 200 teams x $20 = $4,000/season
- Costs: ~$100/month infrastructure = $300/season
- Support: 20 hours/month x $50/hour = $3,000/season
- Net: $700/season (viable side project)

### 8.3 Go-to-Market Strategy

**Phase 1: Local Validation (Season 1)**
- Offer free to 3-5 teams in local league
- Dogfood with own team
- Gather testimonials and feedback
- Iterate on critical issues

**Phase 2: Controlled Growth (Season 2)**
- Charge $10/team (validation pricing)
- Recruit 20-30 teams through word-of-mouth
- Active in-season support
- Build case studies

**Phase 3: Scaled Launch (Season 3+)**
- Full $20/team pricing
- Simple website with signup flow
- Testimonials from early teams
- Target 100+ teams through:
  - League partnerships
  - Coach Facebook groups
  - Youth sports forums
  - Google ads (test small budget)

**Acquisition Channels:**
- Word of mouth (primary)
- League coordinators (gatekeeper relationships)
- Coach communities online
- Simple SEO ("youth softball team app")

---

## 9. Success Metrics

### 9.1 Product Metrics

**Activation**
- % of invited parents who complete signup
- Time to first RSVP
- % of teams that create second event

**Engagement**
- Weekly active users per team
- RSVP rate per event
- Volunteer sign-up rate
- Comments per event
- Announcement views

**Retention**
- Team renewal rate season-over-season
- Coach retention (same coach, new season)
- 30-day parent retention

**Growth**
- New teams per month
- Organic invites (invite code shares)
- Net Promoter Score (NPS)

### 9.2 Business Metrics

**Revenue**
- Monthly Recurring Revenue (MRR)
- Seasonal revenue
- Average revenue per team
- Churn rate

**Costs**
- Customer Acquisition Cost (CAC)
- Infrastructure cost per team
- Support hours per team per season

**Efficiency**
- CAC payback period
- Gross margin
- Support ticket volume

### 9.3 Success Criteria (End of Season 1)

**Product Success:**
- ✅ 5 teams using Squad for full season
- ✅ 60%+ RSVP rate across all events
- ✅ 80%+ parent signup rate when invited
- ✅ NPS score > 40

**Business Success:**
- ✅ Zero critical bugs in production
- ✅ <5 hours/week support time
- ✅ 3+ teams willing to pay $20 for next season

**Technical Success:**
- ✅ PWA installable on iOS and Android
- ✅ Push notifications working reliably
- ✅ App loads in <3 seconds on 3G
- ✅ Zero data loss incidents

---

## 10. Risks & Mitigation

### 10.1 Product Risks

**Risk: Parents don't adopt, stay with group text**
- **Mitigation:** Make join process instant (1-click invite links)
- **Mitigation:** Show immediate value (next game at top of home screen)
- **Mitigation:** Coach drives adoption by posting all updates only in Squad

**Risk: Too complex for non-technical users**
- **Mitigation:** Extensive user testing with low-tech parents
- **Mitigation:** In-app tooltips on first use
- **Mitigation:** One-page quick start guide

**Risk: Push notifications don't work reliably**
- **Mitigation:** Test extensively on iOS/Android before launch
- **Mitigation:** Fallback to email notifications
- **Mitigation:** In-app notification center as backup

### 10.2 Business Risks

**Risk: Market too small to sustain**
- **Mitigation:** Expand to adjacent sports (soccer, basketball, etc.)
- **Mitigation:** Target other volunteer organizations (scouts, dance teams)
- **Mitigation:** Keep costs low enough that 100 teams = viable

**Risk: Free alternatives (Spond, BAND) good enough**
- **Mitigation:** Differentiate on extreme simplicity
- **Mitigation:** Focus on "less is more" for rec teams
- **Mitigation:** If they win, use their APIs and build on top

**Risk: Payment friction kills conversion**
- **Mitigation:** Free trial for full season 1
- **Mitigation:** League-level billing (one payment for all teams)
- **Mitigation:** Freemium tier for very small teams

### 10.3 Technical Risks

**Risk: Supabase limits hit at scale**
- **Mitigation:** Monitor usage closely
- **Mitigation:** Optimize queries early
- **Mitigation:** Upgrade plan or migrate if needed

**Risk: Real-time subscriptions cause performance issues**
- **Mitigation:** Use sparingly (only for announcements/comments)
- **Mitigation:** Polling fallback for less critical updates
- **Mitigation:** Lazy load and paginate large lists

**Risk: Calendar sync breaks with provider changes**
- **Mitigation:** Use standard iCal format (widely supported)
- **Mitigation:** Test with Google, Apple, Outlook calendars
- **Mitigation:** Provide manual import as fallback

---

## 11. Future Roadmap (Post-MVP)

### 11.1 Near-Term Enhancements (Season 2)

**Payment Integration**
- Stripe subscription setup
- Team admin billing dashboard
- Automated renewal emails

**Enhanced Notifications**
- Customizable notification preferences
- Digest mode (daily summary vs instant)
- SMS fallback for critical updates (optional)

**Improved Calendar**
- Visual calendar view (month/week grid)
- Filter events by type
- Export individual events

**Assistant Coach Support**
- Dedicated assistant coach role
- Limited edit permissions
- Practice plan collaboration

### 11.2 Medium-Term Features (Season 3+)

**Multi-Team Support**
- Users can belong to multiple teams
- Team switcher in nav
- Cross-team calendar view

**League Integration**
- League-wide schedules
- Standings tracking (optional)
- Inter-team messaging (for coordinators)

**Media Sharing (Carefully)**
- Photo upload for events
- Moderation by coaches
- Privacy controls

**Enhanced Practice Planning**
- Drill library
- Practice plan templates
- Share practice plans with other coaches

### 11.3 Long-Term Vision

**Mobile Apps**
- Native iOS app (if PWA limitations hit)
- Native Android app
- Better offline support

**Communication Enhancements**
- Read receipts for announcements
- Urgent/priority marking
- Direct messages (coach-to-parent only)

**Volunteer Ecosystem**
- Volunteer hour tracking
- Certifications/background checks
- Recurring volunteer roles

**Analytics**
- Attendance trends
- Engagement metrics for coaches
- Season-over-season comparisons

---

## 12. Appendices

### 12.1 Glossary

**Terms:**
- **Squad:** The app name
- **Team:** A single sports team (12 players, 2-3 coaches, 12-20 parents)
- **Season:** A time-bound period (Spring 2026, Fall 2025)
- **Event:** A game, practice, or team meeting
- **RSVP:** Response indicating attendance (Attending/Not Attending/Maybe)
- **Announcement:** One-way message from coaches to all team members
- **Comment:** Two-way discussion on a specific event
- **Volunteer Slot:** A role that needs to be filled (snack duty, base coach)
- **Practice Plan:** Structured outline for a practice session

### 12.2 Competitive Analysis

**Spond**
- Strengths: Solid event/RSVP system, free tier
- Weaknesses: Still feels heavy, not extremely simple
- Positioning: "Team management platform"

**BAND**
- Strengths: Excellent subgroup/messaging structure
- Weaknesses: Less sports-specific, generic group app feel
- Positioning: "Group communication platform"

**TeamSnap**
- Strengths: Full-featured, widely known
- Weaknesses: Too complex for rec teams, expensive
- Positioning: "Complete sports team management"

**Squad Differentiator:**
"The simplest team app that actually works for recreational youth sports"

### 12.3 Reference Links

**Design Inspiration:**
- Apple Health app (clarity and simplicity)
- Slack (clear information hierarchy)
- Linear (fast, focused UI)

**Technical References:**
- Supabase Documentation: https://supabase.com/docs
- PWA Best Practices: https://web.dev/progressive-web-apps/
- Tailwind CSS: https://tailwindcss.com/docs

**Market Research:**
- Youth sports participation statistics
- Parent pain points in volunteer coordination
- Adoption rates for team communication tools

---

## 13. Document Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | March 2, 2026 | Jeremy | Initial comprehensive design document |

---

## 14. Sign-Off & Approval

This design document represents the complete vision and specification for Squad v1.0 MVP. All features, technical decisions, and business assumptions are locked for the initial build phases.

**Approved for Development:** March 2, 2026

**Next Steps:**
1. Review and validate all database schema definitions
2. Set up development environment (React + Vite + Supabase)
3. Begin Phase 1: Foundation & Authentication
4. Schedule weekly check-ins to review progress

---

**End of Document**
