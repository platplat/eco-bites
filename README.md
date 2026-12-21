![EcoBites logo](./src/assets/ecobites_full_logo.png)

> **Connecting campus food providers with hungry students to help eliminate food waste.**

---

## 📌 Project Overview

**EcoBites** is a React web application in development for **CS385 Mobile Application Development**. Developed under the theme of **"A Sustainable Environment,"** EcoBites bridges the gap between campus food providers (canteens, catering, event organizers) with surplus food and students seeking affordable or free meals.

By facilitating food drop discovery, location details, and listings, EcoBites aims to reduce campus food waste while supporting student food accessibility.

---

## ✨ Current Features & Architecture

- **Single-Page View Routing:** Top-level conditional rendering in `App.js` using `useState` and short-circuit evaluation (`&&`) to swap complete page views (`LandingPage`, `StudentView`, `ProviderView`) cleanly without external routing libraries.
- **Unidirectional Data Flow:** React props and callback handlers (`onNavigate`, `onGoHome`) pass state updates between parent and child components.
- **Interactive Student View:**
  - **Category Pills Filtering:** Quick dietary filter buttons (`All`, `Vegan`, `Vegetarian`, `Gluten-Free`) matching tags on food drops.
  - **Dynamic Food Card Grid:** Renders available food drops dynamically using `.map()` with unique `key` attributes.
  - **Search Bar:** Real-time search bar filtering food drops by title, location, or dietary tag using a controlled input (`searchTerm`), `.filter()`, and case-insensitive `.includes()` string matching.

---

## 🗺️ Project Roadmap

- [x] **Phase 1: Core Architecture**
  - [x] **Single-Page View Routing:** Top-level conditional rendering in `App.js` using `useState` to swap between views
  - [x] **Custom Branding Integration:** Asset integration featuring custom PNG graphical branding
  - [x] **Automated CI/CD Pipeline:** Continuous deployment via GitHub Actions (`.github/workflows/deploy.yml`) that automatically builds and deploys updates to GitHub Pages

- [x] **Phase 2: Student View**
  - [x] **Search Bar:** Controlled input filtering `foodDrops` by title, location, or dietary tags using `.filter()`.
  - [x] **Dynamic Card Grid:** Rendering filtered items using `.map()` with unique `key` props.
  - [x] **Category Pills/Filters:** Quick filter buttons (`All`, `Vegan`, `Vegetarian`, `Gluten-Free`).
  - [x] **Claim Action & State Update:** "Claim" button that reduces available quantity in state and displays a pickup confirmation pass
  - [x] **Student Impact Dashboard:** Analytics view displaying total meals saved, estimated CO₂ offset, and personal claim history

- [ ] **Phase 3: Provider View**
  - [x] **Controlled Form:** Input fields for Title, Quantity, Expiry, and Tag checkboxes.
  - [x] **Validation:** Ensuring empty submissions are prevented.
  - [x] **Submission Handler**
  - [ ] **Provider Analytics:** Waste reduction summary metrics for campus food vendors

- [x] **Phase 4: API Integration & Data Fetching**
  - [x] Replace static data with dynamic API calls

<br>

## 🛠️ Tech Stack

- **Framework / Library:** React.js
- **Build Tool:** Vite
- **Language:** JavaScript, HTML, CSS

---

## 📁 Directory Structure

```
ecobites/
├── .github/
│ ├── workflows/
│ └── deploy.yml
├── src/
│   ├── assets/
│   │   ├── ecobites_full_logo.png
│   │   ├── ecobites_icon.png
|   |   ├── food_pattern.png
│   │   ├── green_search_icon.png
│   │   └── spicecoders_icon.png
│   ├── components/
│   │   ├── CategoryPills.jsx
│   │   ├── Countdown.jsx
│   │   ├── FoodCard.jsx
│   │   ├── LandingPage.jsx       # Main entry screen
│   │   ├── LoginScreen.jsx       # Login Screen
│   │   ├── ProviderView.jsx      # Provider portal
│   │   ├── StudentDashboard.jsx
│   │   └── StudentView.jsx       # Student portal
│   ├── App.jsx                   # Top-level view router
│   ├── index.jsx
│   ├── styles.css
│   └── supabaseClient.js
├── supabase/
│   └── schema.sql       # Database tables, RPC, and RLS policies
├── .env.example
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```

---

## 🚀 Getting Started

You can view our live preview below, or continue to Local Setup & Execution if you wish to run the project locally.

### View our live preview!

[EcoBites Live Preview](https://platplat.github.io/eco-bites/)

### Local Setup & Execution

#### Prerequisites

- [Node.js](https://nodejs.org/) (v20 or higher) and npm installed on your machine
- A [Supabase](https://supabase.com/) project created for EcoBites

#### Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/platplat/eco-bites.git
   cd eco-bites
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Supabase environment variables:**
   Create a `.env.local` file in the project root (based on `.env.example`) and add your Supabase project credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
   > **Note:** `.env.local` is git-ignored. Without valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` values, login and food drop data fetching will fail.

4. **Set up the Supabase database & users:**
   - Open your Supabase project's **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql) to create the `providers`, `food_drops`, and `claims` tables, the `claim_food_drop(p_drop_id)` RPC function, and the Row Level Security (RLS) policies.
   - In **Authentication → Users**, create users using the email format `<username>@ecobites.local` with `role` (`student` or `provider`) set in `user_metadata` (the login screen pre-fills `demo-student` / `demo-provider` with password `demo123` for demo accounts).
   - For provider accounts, add a matching row in `public.providers` (where `providers.id` matches the provider's `auth.users.id`).

5. **Start the local development server:**
   ```bash
   npm start
   ```

6. **Open in browser:**
   Navigate to `http://localhost:3000` to view the application in action.

---

## 👥 Development Team

Built with ❤️ by **SpiceCoders** for **CS385 Mobile Application Development**:
- 🤓 [Áine](https://www.github.com/platplat/)
- 😇 [Allison](https://github.com/manman79999-bot/)
- 🤪 [Megumi](https://github.com/mokinaka0925-meow/)
- 🥰 [Zara](https://github.com/zaraduffin-student/)

<br>

## 📄 License

This project is created for educational purposes as part of the CS385 curriculum.
