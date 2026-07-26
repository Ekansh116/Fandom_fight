# 🌌 Fandom Arena

Fandom Arena is a card-collecting and automated battler game where you collect weapons, characters, gadgets, and transformations from popular anime and pop-culture universes (such as Naruto, One Piece, Dragon Ball, Marvel, DC, Jujutsu Kaisen, and more), build decks, and battle other players.

This project is built using **TanStack Start**, **React**, **Vite**, and **Tailwind CSS**. It runs as a local prototype utilizing `localStorage` to save all state (sessions, cards, collections, and battle histories) offline.

## 📸 Screenshots

### Home Screen

<img src="./screenshots/home.png" width="900">

### Card Collection

<img src="./screenshots/collection.png" width="900">

### Deck Builder

<img src="./screenshots/deck-builder.png" width="900">

### Arena Battle

<img src="./screenshots/battle.png" width="900">

### Leaderboards

<img src="./screenshots/leaderboard.png" width="900">

---

## 🎮 Game Features

### 1. Daily Pulls
* Get free item pulls every day!
* Pull cards across 5 different rarities: **Common**, **Rare**, **Epic**, **Legendary**, and **Mythic**.
* Each card features unique custom attributes and artwork styled dynamically using card-specific rarity gradients and glows.

### 2. Collection Management
* Browse your permanent collection of items.
* View item details (power level, serial numbers, categories, and fandom stats).
* Filter your cards by Fandom, Category, Rarity, and search keywords.

### 3. Deck Building
* Build your custom fighting deck.
* Set cards into your active battle slot.
* View total deck power calculation dynamically.

### 4. Arena Battle (PvP Auto-Battler)
* Battle against AI or other player decks in Casual or Ranked play.
* Turn-based automated combat engine: speed decides turn orders, and card elements/power determine damage output.
* Detailed round-by-round combat logs showing hits, critical strikes, ability triggers, and KOs.
* Gain XP, Gold, and Rank Points to climb the leaderboards!

### 5. Ranked Leaderboards
* Climb the daily and lifetime leaderboards.
* Track wins, losses, win rates, and tier ranks (Bronze to Grandmaster).

---

## 🛠 Tech Stack

* **Framework**: [TanStack Start](https://tanstack.com/router/v1/docs/start/overview) (React SSR + Client Hydration)
* **Styling**: Tailwind CSS (v4) with custom Glassmorphism/Dark Mode elements
* **Build System**: Vite (v8)
* **Data Layer**: Local Storage client database for fully offline play

---

## 🚀 Getting Started

### Prerequisites

You will need **Node.js** (v18+ recommended) and `npm` installed.

> [!NOTE]
> **No Database or API Keys required!**
> This project runs entirely offline using a browser-based `localStorage` database client. You do **not** need to set up any environment variables (`.env`) or external Supabase services to play or run the application.

### Installation & Run

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open the browser**:
   Navigate to [http://localhost:5173/](http://localhost:5173/) (or the port shown in your terminal output) to play!

### Additional Commands

* **Code Formatting**:
  ```bash
  npm run format
  ```
* **Lint Check**:
  ```bash
  npm run lint
  ```
* **Build for Production**:
  ```bash
  npm run build
  ```
* **Preview Production Build**:
  ```bash
  npm run preview
  ```

---

## 💾 Storage Architecture

The application uses an offline storage adapter that redirects data persistence to the browser's `localStorage` API. 

* **State Keys**:
  * `fa_session`: User login session.
  * `fa_users`: Registered user accounts.
  * `fa_user_items`: Collected cards.
  * `fa_decks` & `fa_deck_cards`: Battle decks.
  * `fa_battle_matches`: Battle history logs.
  * `fa_feed_events`: Global activity feed.
