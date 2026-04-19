# TransportBook - TODO

## Phase 1: Database & Configuration
- [x] Complete database schema (13 tables)
- [x] Push database migrations
- [x] Global theming and design system
- [x] Seed data with Moroccan cities and demo companies

## Phase 2: Backend API
- [x] Search & Pricing engine (distance calc, price_per_km, fixed_route_price, commission)
- [x] Booking CRUD with state machine (pending → confirmed → assigned → in_progress → completed)
- [x] Payment system with commission split (company vs platform)
- [x] Company management (register, vehicles, routes, wallet)
- [x] Driver management (assigned trips, expenses, start/end trip)
- [x] Admin router (stats, override, block company, settings)
- [x] Notification system (createNotification helper)
- [x] Review system (customer ratings)
- [x] Wallet system (balance, pending, paid)

## Phase 3: Customer Portal
- [x] Landing page with hero section and search form
- [x] Search results page with pricing display
- [x] Booking form page
- [x] Payment page (simulated)
- [x] Booking confirmation page
- [x] Customer dashboard with tabs
- [x] Review submission form

## Phase 4: Company Portal
- [x] Company registration with document upload
- [x] Company dashboard overview
- [x] Vehicle management page
- [x] Route management page
- [x] Company bookings page
- [x] Wallet page (balance, pending, paid)
- [x] Company calendar page

## Phase 5: Admin Portal
- [x] Admin dashboard with stats cards
- [x] Admin bookings page
- [x] Dispatch panel page
- [x] Company management page
- [x] Driver management page
- [x] User management page
- [x] Payment management page
- [x] Review management page
- [x] Dispute resolution page
- [x] Admin settings page
- [x] Analytics page

## Phase 6: Driver Portal
- [x] Driver dashboard with assigned trips
- [x] Trip detail page
- [x] Start/End trip functionality
- [x] Expense management page

## Phase 7: Tests
- [x] Vitest tests (32 passing - auth, pricing engine, search, booking, company, route, admin RBAC, notifications)

## Gaps to Address
- [x] Add interactive map to BookingDetail for trip visualization
- [x] Add receipt file upload UI in DriverExpenses (file input + base64)
- [x] Strengthen double-booking prevention logic in backend (isVehicleAvailable check in booking.create)
- [x] Add refund mutation in admin router (admin.refundBooking exists)
- [x] Add commission control mutation in admin settings (admin.updateCommission exists)
- [x] Add more robust tests (32 tests passing across 3 test files - pricing, auth, admin powers, RBAC)

## Shared Transfer Feature
- [x] Add shared transfer option on landing page hero section (tabs Privé/Partagé + benefits section)
- [x] Add shared transfer tab/button on customer dashboard (quick action cards)
- [x] Add shared transfer option in search and booking flow (shared pricing, badges, per-seat calc)
- [x] Backend support for shared transfer bookings (frontend-driven pricing, shared param propagation)

## Refonte en anglais pour touristes étrangers
- [x] Convert entire UI to English (via bilingual i18n system)
- [x] Redesign Homepage: hero, search, popular routes, how it works, testimonials, partner section, footer
- [x] Redesign Navbar with English labels and all links
- [x] Create Footer component with links, contact, social media
- [x] Create About Us page
- [x] Create Contact page (form + phone + email + map)
- [x] Create FAQ page (cancellation, luggage, payment, delays, shared transfer)
- [x] Create Terms & Conditions page
- [x] Create Privacy Policy page
- [x] Redesign Search Results page in English with map integration
- [x] Redesign Booking page with flight number and special requests fields
- [x] Redesign Payment page in English
- [x] Redesign Customer Dashboard in English with overview cards
- [x] Redesign Booking Detail page with driver info, vehicle info, map, contact driver
- [x] Convert Company portal to English
- [x] Convert Driver portal to English
- [x] Convert Admin portal to English
- [x] Add flight number and special requests to booking schema and backend
- [x] Update seed data for English demo (bilingual system handles this)

## Bilingual (EN/FR) Refonte
- [x] Create i18n system with language context and translations (EN/FR)
- [x] Add language switcher in Navbar (EN/FR toggle)
- [x] Rewrite Homepage bilingue with all sections
- [x] Create Footer component bilingue
- [x] Create About Us page bilingue
- [x] Create Contact page bilingue (form + phone + email + map)
- [x] Create FAQ page bilingue
- [x] Create Terms & Conditions page bilingue
- [x] Create Privacy Policy page bilingue
- [x] Rewrite Search Results page bilingue
- [x] Rewrite Booking page bilingue with flight number + special requests
- [x] Rewrite Payment page bilingue
- [x] Rewrite Customer Dashboard bilingue
- [x] Rewrite Booking Detail page bilingue
- [x] Rewrite Review page bilingue
- [x] Convert Company portal bilingue
- [x] Convert Driver portal bilingue
- [x] Convert Admin portal bilingue
- [x] Add flightNumber and specialRequests to booking schema + backend mutation + frontend form
- [x] Update App.tsx with new routes (about, contact, faq, terms, privacy)

## Google Maps Places Autocomplete
- [x] Create reusable PlacesAutocomplete component using Google Maps Places API
- [x] Integrate autocomplete in Home page search box (departure + destination)
- [x] Integrate autocomplete in SearchResults page with editable search bar
- [x] Integrate autocomplete in BookingPage pickup/dropoff fields (establishment + geocode types)
- [x] Integrate autocomplete in CompanyRoutes fromCity/toCity fields
- [x] Restrict suggestions to Morocco (country: "ma") for city searches, unrestricted for establishments
