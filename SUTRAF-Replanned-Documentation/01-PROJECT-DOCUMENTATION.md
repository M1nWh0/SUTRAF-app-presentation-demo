# SUTRAF --- Project Documentation

**Project type:** Learning / portfolio presentation\
**Product scope:** Passenger-facing urban and intercity transport
demonstration\
**Initial release:** Frontend-first web application, installable as an
Android app through Capacitor\
**Status:** Replanned from scratch --- this document is the source of
truth

## 1. Product purpose

SUTRAF is a mobile-first demonstration of an Algerian public-bus
information application. It allows passengers to explore urban lines and
intercity journeys, inspect stops and buses on maps, and view estimated
arrival times. It also demonstrates separate Driver and Admin
workspaces.

This is **not a production transport service**. Routes, schedules,
vehicles, drivers, seats, positions and arrival estimates are curated
mock data. There is no real GPS fleet tracking, ticketing, payment,
booking, identity verification or operational dispatch.

The project exists to teach and demonstrate frontend architecture,
SvelteKit, maps, state management, data modelling, responsive design,
localization, testing, deployment and basic mobile packaging.

## 2. Product principles and non-goals

### Principles

- Mobile-first: the application remains a phone-shaped experience on
  desktop; it must not expand into a desktop dashboard.
- Fit small and large phones, including safe areas and browser
  viewport changes.
- Clear, calm, modern transport UI. Avoid generic AI-generated visual
  patterns, excessive gradients, decorative cards and meaningless
  icons.
- Green is the primary brand color. Create a distinctive, elegant
  letter **S** as the SUTRAF mark.
- English and Arabic must both work correctly, including RTL layout,
  text alignment, icons, navigation order and directional controls.
- Light and dark themes.
- Keep map loading lazy and map layers/markers limited to what the
  current screen needs.
- Keep implementation understandable to a learner. Prefer simple
  explicit modules over abstractions without a demonstrated need.

### Explicit non-goals

- Real user registration, password recovery, production authentication
  or role permissions.
- Real driver GPS tracking or background location tracking.
- Real-time multi-device synchronization.
- Ticket sales, payment, seat reservations or booking confirmation.
- Live schedules, real operator integrations, GTFS feeds or
  authoritative transport data.
- Production-grade offline maps.
- A complete QR urban-card system.
- Complex backend, microservices, queues, WebSockets or a production
  database.

## 3. User roles and navigation

Three fixed demonstration identities are provided. They are not real
accounts.

---

Role Path Main responsibility

---

Passenger `/passenger` Discover urban lines
and intercity trips;
inspect buses, routes
and stops

Driver `/driver` View assigned bus/trip,
inspect own
demonstration profile
and simulate trip
progress

Admin `/admin` Create and edit routes,
stops, buses, drivers
and trips; assign
resources and control
simulations
-----------------------------------------------------------------------

At first launch, show a simple role/account selection screen. Each role
has a separate visual workspace. A user may also navigate directly to
the role path. Do not build account registration or a user-management
system.

Provide three fixed demo credentials in a clearly labelled demo-access
area. They are only a presentation gate, not security. Keep the
credentials in a single demo configuration module, never scattered
through components. Do not reuse real passwords.

Suggested demo credentials (change before publishing if desired): -
Passenger: `passenger` / `sutraf-demo` - Driver: `driver` /
`sutraf-demo` - Admin: `admin` / `sutraf-demo`

Because this is a frontend demonstration, client-side credentials can be
inspected. Never describe this as secure authentication.

## 4. Shared application shell

### Header

- SUTRAF logo/wordmark.
- Language toggle: English ↔ العربية.
- Location control with a clear enabled/disabled/permission-denied
  state.
- Location is optional. If unavailable or denied, provide manual
  wilaya selection.
- The header must not become crowded on narrow screens.

### Bottom navigation

Passenger has four primary destinations: 1. Home 2. Urban 3. Intercity 4. Profile / Settings

Driver and Admin use role-appropriate navigation rather than forcing the
passenger navigation onto them.

### Global settings

- Theme: light / dark, persisted locally.
- Language: English / Arabic, persisted locally.
- Selected wilaya and city, persisted locally.
- Respect system preferences on first visit where appropriate, but
  explicit user choice wins.

## 5. Passenger experience

### 5.1 Home

The home page should provide a useful starting point rather than an
arbitrary dashboard: - Greeting and selected city/wilaya. - Prominent
Urban and Intercity entry points. - A short list of urban lines
available in the selected city. - A small "nearby stops" or "popular
routes" section using mock data. - Clear location/manual-area selection
affordance. - No map should initialize on the home page unless a map
preview is deliberately opened.

### 5.2 Area selection and location

The app may request browser/device location after the user chooses the
location control or an explanatory onboarding action. Do not repeatedly
prompt.

Location identifies a likely city and wilaya using a mock
reverse-geocoding lookup or a simple predefined coordinate-to-area
mapping. It must not assume that a wilaya is a city. If the location is
ambiguous, unavailable, or maps to the wrong area, show a searchable
selection flow: 1. Select wilaya. 2. Select city/municipality within
that wilaya.

Manual selection must always be available. The UI must explain why
location is requested.

### 5.3 Urban transport

- Show urban lines available in the currently selected city.
- Each line card displays a line name/number, origin and destination,
  service status and a compact route summary.
- Selecting a line opens its map view.
- The map displays the selected line geometry, ordered bus stops and
  buses assigned to active trips on that line.
- Bus positions are simulated and updated locally over time or through
  explicit demo controls.
- Arrival estimates at upcoming stops update from the simulated
  progress.
- Tapping a bus opens a compact information panel.
- Pressing/holding a bus opens additional details: driver name,
  vehicle identifier, capacity/seats and current trip status. Also
  make this information accessible through a normal tap or an
  accessible details action; long-press must not be the only way.
- Pressing/holding a stop shows the estimated arrival of the closest
  active bus. Also expose the same information through a tap/details
  action for accessibility.
- Marker density must be controlled by zoom. At low zoom, hide
  individual stop icons or use a restrained cluster/count. Reveal stop
  markers only when sufficiently zoomed in. Never render decorative
  icons for every map feature at every zoom.
- Map controls must not obscure attribution or essential route
  information.

### 5.4 Intercity transport

- Provide two searchable city selectors: From and To.
- City options belong to wilayas. Display city and wilaya where needed
  to avoid ambiguity.
- Prevent selecting the same origin and destination.
- Show matching mock trips after both fields are selected.
- Trip cards show operator/company, bus, departure time, arrival
  estimate, available seats and intermediate stops.
- Selecting a trip opens its route map with route geometry, ordered
  stops and planned arrival times at each stop.
- Allow the passenger to choose an intermediate boarding stop, not
  only the first stop.
- Include a "I'll wait here" demonstration action. It records a local
  UI state for that selected trip and stop; it is not a reservation,
  ticket or notification to a real operator.
- Make the distinction between planned times and live estimates
  visible.

## 6. Driver experience

Driver has a separate interface and navigation. - Dashboard shows
assigned vehicle, route, next stop, trip state and basic driver
profile. - Show only the driver's assigned demonstration trip(s). -
Driver can start, pause and finish a trip. - Driver can advance
simulated progress or set a demonstration position using a route
progress control/map interaction. - Passenger map views reflect the same
local mock vehicle state when viewed in the same browser
origin/profile. - Driver profile displays mock name, phone/contact
placeholder, licence/category placeholder and assigned vehicle. - Do not
request continuous/background GPS. A manual/simulated position is
sufficient. - Clearly label all positions as simulated.

## 7. Admin experience

Admin has a separate operations workspace. The most important admin
capability is creating and maintaining transport data without editing
source files.

### 7.1 Urban route/line editor

Admin can: 1. Create a line with line number/name, city, wilaya, origin,
destination, color and description. 2. Add stops manually by entering a
stop name and coordinates, selecting a point on the map, or choosing a
location from a simple map interaction. 3. Reorder stops. 4. Edit/delete
stops. 5. Define route geometry by drawing a polyline on the map or
adding/editing route points. If route drawing is too complex for the
first usable version, provide a simple ordered-point editor and a clear
fallback. 6. Save and preview the line. 7. Assign one or more
vehicles/drivers to trips operating on the line.

### 7.2 Intercity route editor

- Create an origin and destination city.
- Add ordered intermediate stops.
- Define planned arrival/departure times per stop.
- Define a route line/geometry.
- Create trips that use the route and assign a bus/driver.
- Set total capacity and available seats for mock presentation.

### 7.3 Fleet and driver management

- Create/edit/delete mock buses.
- Fields: vehicle ID/registration label, model, capacity, status and
  notes.
- Create/edit mock driver profiles.
- Assign a driver and bus to a trip.
- Avoid collecting real personal information.

### 7.4 Monitoring and simulation

- Show active mock trips and their current state.
- Pause/resume simulation or manually advance a vehicle.
- Provide a clear status label such as Scheduled, Running, Paused,
  Completed or Inactive.
- Monitoring is a visualization of local mock data, not a real
  dispatch system.

## 8. QR urban card

Include a camera-scanner entry point labelled "Scan urban card" in
Passenger Profile/Settings. Request camera permission only after the
user chooses to scan. For this project phase, show a polished scanner
demonstration state and a clear explanation that card validation/meaning
is not implemented. Do not invent a card format, fare logic or user
benefit. Keep the feature isolated so it can be defined later.

## 9. Data model

Use a small, coherent, GTFS-inspired domain model. Do not implement the
full GTFS standard.

Core entities: - `Wilaya`: id, nameEn, nameAr. - `City`: id, wilayaId,
nameEn, nameAr, optional coordinates. - `UrbanLine`: id, cityId,
wilayaId, code, name, color, originLabel, destinationLabel, stopIds,
geometry, status. - `IntercityRoute`: id, originCityId,
destinationCityId, stopIds, geometry, name. - `Stop`: id, cityId,
wilayaId, nameEn, nameAr, coordinates, kind. - `Bus`: id, label, model,
capacity, status. - `Driver`: id, displayName, avatar, contactLabel,
assignedTripIds. - `Trip`: id, routeType, routeId, busId, driverId,
departureTime, stopTimes, availableSeats, status. - `VehiclePosition`:
tripId, coordinates, progress, updatedAt, isSimulated. -
`PassengerIntent`: tripId, boardingStopId, localStatus. This is only a
local "I'll wait here" demonstration state.

Use stable IDs and references rather than duplicating full objects. Keep
domain data separate from presentation components. Keep map geometry as
GeoJSON LineString or a clearly documented equivalent. Coordinates must
use `[longitude, latitude]` when represented as GeoJSON.

## 10. Architecture and data flow

Recommended flow:

`Svelte page/component → domain service → repository → mock data + local persistence`

- Components render state and dispatch user actions.
- Services implement domain operations such as creating a line,
  assigning a bus or calculating a mock ETA.
- Repositories read/write the data source.
- Seed data supplies the initial demonstration scenario.
- A persistence adapter stores editable mock state locally.
- Simulation logic updates vehicle progress in a controlled and
  testable way.

Do not place all application logic in Svelte components. Do not create a
complex enterprise architecture.

### Persistence boundary

Use browser local storage (or IndexedDB only if a concrete requirement
justifies it) for editable demo data and preferences. Keep a
reset-to-seed-data action in Admin/Developer tools. Ensure SSR-safe
access: browser storage must only be accessed in the browser.

This means edits persist in the same browser profile, but do not
synchronize to another device/browser. No shared cloud database is part
of the initial scope.

### Minimal backend and deployment

Deployment does not inherently require a custom backend. Use SvelteKit
with the official Vercel adapter. A tiny health/status endpoint may be
added if useful, but transport data remains local mock data. Do not
create API routes merely to make the project seem full-stack.

If multi-device synchronization becomes a requirement later, it will
need a real shared data store and server-side authorization. That is
explicitly out of scope now.

## 11. Technology stack

- pnpm
- SvelteKit
- Svelte 5
- JavaScript only --- no TypeScript files
- Tailwind CSS
- shadcn-svelte
- Mode Watcher for theme management
- MapLibre GL JS for maps
- OpenStreetMap-compatible map data/tile source, configurable
- Capacitor for Android packaging after the web app is stable
- Vercel with `@sveltejs/adapter-vercel`

Use current compatible package versions when the project is initialized.
Do not blindly copy outdated installation commands from old
documentation. Record Node.js and pnpm versions in the README.

## 12. Map and performance requirements

- MapLibre is the rendering engine; the tile/style provider is a
  separate configuration.
- Do not initialize MapLibre on pages that do not display a map.
- Dynamically import the map module when the map screen opens.
- Destroy map instances and event listeners when the screen/component
  is removed.
- Load only the style and tiles needed for the visible viewport.
- Do not bulk-download public OSM tiles or claim offline map support.
- Always display required map/data attribution.
- Keep route/stop/bus overlays separate from base-map tiles.
- Use one GeoJSON source per logical overlay where practical; update
  source data instead of recreating the whole map.
- Use map layers for route lines and stop/bus symbols rather than a
  large number of heavyweight DOM markers.
- Hide stop symbols at low zoom; use zoom-based layer visibility and
  clustering only where it adds value.
- Update vehicle source data at a modest interval or on explicit
  simulation actions; do not rebuild the map for each tick.
- Reduce motion/update frequency when the map is not visible.
- Provide a graceful fallback if WebGL or map tiles fail.
- Avoid unnecessary geolocation calls and never run continuous
  background location tracking.

The standard OSM tile service is community-funded, best-effort and
governed by its own usage policy. It is acceptable for controlled
development/demo use when policy is followed, but it is not an unlimited
production tile backend. Keep the provider configurable.

## 13. Mobile layout, accessibility and interaction

- On desktop, center a phone-width application frame with a sensible
  maximum width; do not switch to a desktop dashboard.
- On mobile, use the full available viewport width and height.
- Account for safe-area insets and dynamic browser viewport height.
- Test narrow widths (320px and above), common Android sizes and
  larger phones.
- Avoid horizontal overflow.
- Use semantic buttons, labels and keyboard-accessible controls.
- Do not make long-press the only way to access important information.
- Provide visible focus states and sufficient contrast.
- Ensure dialogs, dropdowns and bottom sheets fit short screens.
- Respect reduced-motion preferences.
- Arabic mode must set document direction to RTL and use
  direction-aware layout utilities. Do not merely right-align text:
  check back/forward arrows, chevrons, map controls, form order,
  bottom navigation, spacing and mixed Arabic/Latin content.
- Keep icon use restrained and meaningful.

## 14. Design direction

- Primary brand: green, supported by neutral surfaces and carefully
  chosen semantic colors.
- Create a custom S monogram and wordmark. Avoid a generic bus
  clip-art logo.
- Use a consistent spacing, radius, typography and elevation system.
- Prefer clear hierarchy, compact information density and purposeful
  whitespace.
- Avoid excessive glassmorphism, gradients, oversized hero headings,
  random decorative blobs and repetitive card grids.
- Passenger screens should feel like a practical transport utility.
- Driver screens should emphasize the current assignment and trip
  controls.
- Admin screens should prioritize data entry, editing and operational
  overview while remaining inside the mobile frame.

## 15. Quality requirements

Every phase must: - Run the relevant lint/check/build scripts available
in the project. - Test the affected flows manually or with automated
tests. - Inspect console errors and failed network requests. - Verify
mobile layout and at least one narrow viewport. - Verify both themes
where the phase touches UI. - Verify English and Arabic where the phase
touches text/layout. - Avoid leaving placeholder buttons that appear
functional but do nothing. - Update the implementation progress tracker
with completed work, tests, known issues and next phase.

Before final delivery: - Clean install with pnpm. - Production build
succeeds. - Vercel deployment succeeds and all deep links work. -
Refreshing a nested route does not produce a 404. - No TypeScript files
are introduced. - Passenger, Driver and Admin routes remain separate. -
Admin-created routes/stops persist locally and appear in passenger
views. - Simulated driver progress appears consistently in the same
browser profile. - Map loading is lazy and attribution visible. - Arabic
RTL and English LTR are checked screen by screen. - Test on a real
Android device if available.

## 16. Deployment and Capacitor

### Vercel

A deployment-ready build means the project can be installed from its
lockfile, built in a clean environment using the configured Vercel
adapter, and served by Vercel with correct environment configuration and
routes. It does not mean the application has a production database or
real transport data.

Connect the Git repository to Vercel, configure the project root and
build settings, and deploy. Vercel creates a hosted deployment URL.
Subsequent pushes can create new deployments; preview deployments allow
checking changes before production promotion. Do not commit secrets.

### Capacitor

Capacitor packages the web application into a native Android shell. It
does not automatically turn a web app into a native application or
provide backend hosting.

First make the web app work at its deployed URL. Then configure
Capacitor, add Android, sync the web assets/configuration and open the
native project in Android Studio. Test permissions, status/navigation
bars, keyboard behavior, camera access and map rendering on a
device/emulator. Do not attempt Android packaging before the web app is
stable.

For a SvelteKit app using server-side rendering or server routes, the
native app must reach a deployed server; a static asset copy alone
cannot provide server functionality. Keep the initial application usable
as a hosted web app.

## 17. Definition of done

SUTRAF is complete for this learning presentation when: - A visitor can
enter the Passenger, Driver or Admin demonstration workspace. -
Passenger can browse urban lines and intercity trips. - Passenger can
inspect routes, stops, buses and mock ETAs on maps. - Driver can control
a simulated assigned trip. - Admin can create/edit urban and intercity
routes and manually add/reorder stops. - Admin can create buses/drivers
and assign them to trips. - Admin changes persist locally and are
reflected in other role views in the same browser profile. -
English/Arabic, RTL/LTR, light/dark and mobile layout work. - Map loads
only when required and uses a configurable, attributed provider. - The
application builds and deploys to Vercel. - Capacitor Android packaging
is demonstrated if time permits. - Limitations are documented honestly.
