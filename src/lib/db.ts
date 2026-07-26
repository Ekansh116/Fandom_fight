// Static Data from migrations
export const RARITIES = [
  { id: "r-common", name: "Common", slug: "common", order_index: 1, glow_color: "#6b7280", stat_multiplier: 1 },
  { id: "r-rare", name: "Rare", slug: "rare", order_index: 2, glow_color: "#3b82f6", stat_multiplier: 1.5 },
  { id: "r-epic", name: "Epic", slug: "epic", order_index: 3, glow_color: "#a855f7", stat_multiplier: 2.2 },
  { id: "r-legendary", name: "Legendary", slug: "legendary", order_index: 4, glow_color: "#f59e0b", stat_multiplier: 3.5 },
  { id: "r-mythic", name: "Mythic", slug: "mythic", order_index: 5, glow_color: "#ef4444", stat_multiplier: 5 }
];

export const CATEGORIES = [
  { id: "c-gadgets", name: "Gadgets", slug: "gadgets" },
  { id: "c-superpowers", name: "Superpowers", slug: "superpowers" },
  { id: "c-weapons", name: "Weapons", slug: "weapons" },
  { id: "c-characters", name: "Characters", slug: "characters" },
  { id: "c-transformations", name: "Transformations", slug: "transformations" },
  { id: "c-magic", name: "Magic", slug: "magic" },
  { id: "c-creatures", name: "Creatures", slug: "creatures" },
  { id: "c-vehicles", name: "Vehicles", slug: "vehicles" },
  { id: "c-artifacts", name: "Artifacts", slug: "artifacts" }
];

export const FANDOMS = [
  { id: "f-doraemon", name: "Doraemon", slug: "doraemon" },
  { id: "f-naruto", name: "Naruto", slug: "naruto" },
  { id: "f-one-piece", name: "One Piece", slug: "one-piece" },
  { id: "f-dragon-ball", name: "Dragon Ball", slug: "dragon-ball" },
  { id: "f-pokemon", name: "Pokemon", slug: "pokemon" },
  { id: "f-ben-10", name: "Ben 10", slug: "ben-10" },
  { id: "f-marvel", name: "Marvel", slug: "marvel" },
  { id: "f-dc", name: "DC", slug: "dc" },
  { id: "f-shinchan", name: "Shinchan", slug: "shinchan" },
  { id: "f-harry-potter", name: "Harry Potter", slug: "harry-potter" },
  { id: "f-bleach", name: "Bleach", slug: "bleach" },
  { id: "f-demon-slayer", name: "Demon Slayer", slug: "demon-slayer" },
  { id: "f-jujutsu-kaisen", name: "Jujutsu Kaisen", slug: "jujutsu-kaisen" },
  { id: "f-attack-on-titan", name: "Attack on Titan", slug: "attack-on-titan" },
  { id: "f-solo-leveling", name: "Solo Leveling", slug: "solo-leveling" },
  { id: "f-chainsaw-man", name: "Chainsaw Man", slug: "chainsaw-man" }
];

export const ITEMS = [
  { id: "i-anywhere-door", name: "Anywhere Door", description: "A pink door that opens to any location", category_id: "c-gadgets", fandom_id: "f-doraemon", rarity_id: "r-legendary", power: 9200, enabled: true },
  { id: "i-take-copter", name: "Take-copter", description: "Bamboo helicopter for flight", category_id: "c-gadgets", fandom_id: "f-doraemon", rarity_id: "r-rare", power: 3400, enabled: true },
  { id: "i-memory-bread", name: "Memory Bread", description: "Copies pages onto bread to memorize", category_id: "c-gadgets", fandom_id: "f-doraemon", rarity_id: "r-common", power: 900, enabled: true },
  { id: "i-rasengan", name: "Rasengan", description: "Spiraling sphere of chakra", category_id: "c-superpowers", fandom_id: "f-naruto", rarity_id: "r-epic", power: 6500, enabled: true },
  { id: "i-sharingan", name: "Sharingan", description: "Copy Wheel Eye", category_id: "c-superpowers", fandom_id: "f-naruto", rarity_id: "r-legendary", power: 9500, enabled: true },
  { id: "i-kurama-mode", name: "Kurama Mode", description: "Nine-Tails chakra cloak", category_id: "c-transformations", fandom_id: "f-naruto", rarity_id: "r-mythic", power: 15000, enabled: true },
  { id: "i-gomu-gomu", name: "Gomu Gomu no Mi", description: "Rubber-Rubber Fruit", category_id: "c-superpowers", fandom_id: "f-one-piece", rarity_id: "r-epic", power: 7200, enabled: true },
  { id: "i-yoru", name: "Yoru", description: "Black sword of Mihawk", category_id: "c-weapons", fandom_id: "f-one-piece", rarity_id: "r-legendary", power: 9800, enabled: true },
  { id: "i-gear5", name: "Gear 5", description: "Sun God Nika awakening", category_id: "c-transformations", fandom_id: "f-one-piece", rarity_id: "r-mythic", power: 15800, enabled: true },
  { id: "i-kamehameha", name: "Kamehameha", description: "Turtle Destruction Wave", category_id: "c-superpowers", fandom_id: "f-dragon-ball", rarity_id: "r-epic", power: 7100, enabled: true },
  { id: "i-ultra-instinct", name: "Ultra Instinct", description: "Autonomous godly reflex", category_id: "c-transformations", fandom_id: "f-dragon-ball", rarity_id: "r-mythic", power: 16500, enabled: true },
  { id: "i-senzu-bean", name: "Senzu Bean", description: "Instantly restores health", category_id: "c-artifacts", fandom_id: "f-dragon-ball", rarity_id: "r-rare", power: 3200, enabled: true },
  { id: "i-pikachu", name: "Pikachu", description: "Electric mouse Pokemon", category_id: "c-creatures", fandom_id: "f-pokemon", rarity_id: "r-rare", power: 3600, enabled: true },
  { id: "i-charizard", name: "Charizard", description: "Fire-breathing dragon", category_id: "c-creatures", fandom_id: "f-pokemon", rarity_id: "r-epic", power: 7300, enabled: true },
  { id: "i-mewtwo", name: "Mewtwo", description: "Genetically engineered psychic", category_id: "c-creatures", fandom_id: "f-pokemon", rarity_id: "r-legendary", power: 9600, enabled: true },
  { id: "i-omnitrix", name: "Omnitrix", description: "DNA-transformation watch", category_id: "c-gadgets", fandom_id: "f-ben-10", rarity_id: "r-legendary", power: 9400, enabled: true },
  { id: "i-four-arms", name: "Four Arms", description: "Tetramand transformation", category_id: "c-transformations", fandom_id: "f-ben-10", rarity_id: "r-epic", power: 6800, enabled: true },
  { id: "i-xlr8", name: "XLR8", description: "Kineceleran speedster", category_id: "c-transformations", fandom_id: "f-ben-10", rarity_id: "r-rare", power: 3800, enabled: true },
  { id: "i-mjolnir", name: "Mjolnir", description: "Hammer of Thor", category_id: "c-weapons", fandom_id: "f-marvel", rarity_id: "r-legendary", power: 9700, enabled: true },
  { id: "i-ironman-suit", name: "Iron Man Suit", description: "Mark 85 armor", category_id: "c-gadgets", fandom_id: "f-marvel", rarity_id: "r-epic", power: 7400, enabled: true },
  { id: "i-infinity-gauntlet", name: "Infinity Gauntlet", description: "Wielder of six stones", category_id: "c-artifacts", fandom_id: "f-marvel", rarity_id: "r-mythic", power: 17000, enabled: true },
  { id: "i-batmobile", name: "Batmobile", description: "Armored crime-fighting vehicle", category_id: "c-vehicles", fandom_id: "f-dc", rarity_id: "r-epic", power: 6900, enabled: true },
  { id: "i-kryptonian-power", name: "Kryptonian Power", description: "Superman abilities", category_id: "c-superpowers", fandom_id: "f-dc", rarity_id: "r-legendary", power: 9900, enabled: true },
  { id: "i-lasso-truth", name: "Lasso of Truth", description: "Wonder Woman lasso", category_id: "c-artifacts", fandom_id: "f-dc", rarity_id: "r-rare", power: 3500, enabled: true },
  { id: "i-action-kamen", name: "Action Kamen Mask", description: "Hero mask of Shinchan", category_id: "c-artifacts", fandom_id: "f-shinchan", rarity_id: "r-common", power: 800, enabled: true },
  { id: "i-butt-dance", name: "Butt Dance", description: "Signature move", category_id: "c-superpowers", fandom_id: "f-shinchan", rarity_id: "r-common", power: 700, enabled: true },
  { id: "i-shiro", name: "Shiro", description: "Loyal white puppy", category_id: "c-creatures", fandom_id: "f-shinchan", rarity_id: "r-rare", power: 3100, enabled: true },
  { id: "i-elder-wand", name: "Elder Wand", description: "Most powerful wand", category_id: "c-weapons", fandom_id: "f-harry-potter", rarity_id: "r-mythic", power: 15500, enabled: true },
  { id: "i-invisibility-cloak", name: "Invisibility Cloak", description: "Deathly Hallow cloak", category_id: "c-artifacts", fandom_id: "f-harry-potter", rarity_id: "r-legendary", power: 9300, enabled: true },
  { id: "i-expelliarmus", name: "Expelliarmus", description: "Disarming charm", category_id: "c-magic", fandom_id: "f-harry-potter", rarity_id: "r-common", power: 950, enabled: true },
  { id: "i-zangetsu", name: "Zangetsu", description: "Ichigo's zanpakuto", category_id: "c-weapons", fandom_id: "f-bleach", rarity_id: "r-epic", power: 7000, enabled: true },
  { id: "i-bankai", name: "Bankai", description: "Final release of a zanpakuto", category_id: "c-transformations", fandom_id: "f-bleach", rarity_id: "r-legendary", power: 9600, enabled: true },
  { id: "i-hollow-mask", name: "Hollow Mask", description: "Vizard mask", category_id: "c-artifacts", fandom_id: "f-bleach", rarity_id: "r-rare", power: 3700, enabled: true },
  { id: "i-nichirin", name: "Nichirin Blade", description: "Demon-slaying sword", category_id: "c-weapons", fandom_id: "f-demon-slayer", rarity_id: "r-epic", power: 6700, enabled: true },
  { id: "i-sun-breathing", name: "Sun Breathing", description: "Origin breathing style", category_id: "c-superpowers", fandom_id: "f-demon-slayer", rarity_id: "r-legendary", power: 9500, enabled: true },
  { id: "i-demon-king", name: "Demon King Mode", description: "Muzan awakening", category_id: "c-transformations", fandom_id: "f-demon-slayer", rarity_id: "r-mythic", power: 15900, enabled: true },
  { id: "i-domain-expansion", name: "Domain Expansion", description: "Innate technique domain", category_id: "c-superpowers", fandom_id: "f-jujutsu-kaisen", rarity_id: "r-legendary", power: 9700, enabled: true },
  { id: "i-cursed-fingers", name: "Cursed Fingers", description: "Sukuna's finger relic", category_id: "c-artifacts", fandom_id: "f-jujutsu-kaisen", rarity_id: "r-epic", power: 7500, enabled: true },
  { id: "i-black-flash", name: "Black Flash", description: "Cursed energy strike", category_id: "c-superpowers", fandom_id: "f-jujutsu-kaisen", rarity_id: "r-rare", power: 3900, enabled: true },
  { id: "i-odm-gear", name: "ODM Gear", description: "Vertical maneuver gear", category_id: "c-gadgets", fandom_id: "f-attack-on-titan", rarity_id: "r-rare", power: 3600, enabled: true },
  { id: "i-founding-titan", name: "Founding Titan", description: "King of all Titans", category_id: "c-transformations", fandom_id: "f-attack-on-titan", rarity_id: "r-mythic", power: 16200, enabled: true },
  { id: "i-attack-titan", name: "Attack Titan", description: "Titan of freedom", category_id: "c-transformations", fandom_id: "f-attack-on-titan", rarity_id: "r-legendary", power: 9400, enabled: true },
  { id: "i-shadow-army", name: "Shadow Army", description: "Monarch of Shadows soldiers", category_id: "c-creatures", fandom_id: "f-solo-leveling", rarity_id: "r-legendary", power: 9800, enabled: true },
  { id: "i-kasakas-fang", name: "Kasaka's Venom Fang", description: "Legendary dagger", category_id: "c-weapons", fandom_id: "f-solo-leveling", rarity_id: "r-epic", power: 7200, enabled: true },
  { id: "i-system", name: "System", description: "Player leveling interface", category_id: "c-artifacts", fandom_id: "f-solo-leveling", rarity_id: "r-mythic", power: 15700, enabled: true },
  { id: "i-chainsaw-devil", name: "Chainsaw Devil", description: "Denji's hybrid form", category_id: "c-transformations", fandom_id: "f-chainsaw-man", rarity_id: "r-legendary", power: 9500, enabled: true },
  { id: "i-blood-sword", name: "Blood Sword", description: "Power's weapon", category_id: "c-weapons", fandom_id: "f-chainsaw-man", rarity_id: "r-epic", power: 6900, enabled: true },
  { id: "i-ghost-devil", name: "Ghost Devil", description: "Right hand of Himeno", category_id: "c-creatures", fandom_id: "f-chainsaw-man", rarity_id: "r-rare", power: 3400, enabled: true }
];

// Helper to get from localstorage
function getStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : defaultValue;
}

function setStorage<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

// Initial Storage Setup
if (typeof window !== 'undefined') {
  if (!localStorage.getItem('fa_seeded_items')) {
    setStorage('fa_items', ITEMS);
    setStorage('fa_seeded_items', true);
  }
}

export const db = {
  auth: {
    async getSession() {
      const session = getStorage('fa_session', null);
      return { data: { session }, error: null };
    },
    async getUser() {
      const session = getStorage<any>('fa_session', null);
      return { data: { user: session?.user ?? null }, error: null as any };
    },
    async signUp({ email, password, options }: any) {
      const username = options?.data?.username || email.split('@')[0];
      const users = getStorage<any[]>('fa_users', []);
      if (users.find(u => u.email === email || u.username === username)) {
        return { data: { user: null, session: null }, error: new Error("Username or Email already exists") };
      }
      const newUser = {
        id: crypto.randomUUID(),
        email,
        username,
        created_at: new Date().toISOString()
      };
      users.push(newUser);
      setStorage('fa_users', users);

      // Create profile
      const profiles = getStorage<any[]>('fa_profiles', []);
      profiles.push({
        id: newUser.id,
        username: newUser.username,
        avatar_url: null,
        created_at: newUser.created_at
      });
      setStorage('fa_profiles', profiles);

      // Set session
      const session = {
        access_token: "mock-jwt-token",
        user: {
          id: newUser.id,
          email: newUser.email,
          user_metadata: { username: newUser.username }
        }
      };
      setStorage('fa_session', session);
      return { data: { user: session.user, session }, error: null };
    },
    async signInWithPassword({ email, password }: any) {
      const usernameOrEmail = email.toLowerCase();
      const users = getStorage<any[]>('fa_users', []);
      const user = users.find(u => u.email.toLowerCase() === usernameOrEmail || u.username.toLowerCase() === usernameOrEmail);
      if (!user) {
        return { data: { session: null }, error: new Error("Invalid login credentials") };
      }

      const session = {
        access_token: "mock-jwt-token",
        user: {
          id: user.id,
          email: user.email,
          user_metadata: { username: user.username }
        }
      };
      setStorage('fa_session', session);
      return { data: { session, user: session.user }, error: null };
    },
    async signOut() {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('fa_session');
      }
      return { error: null };
    }
  },

  from(table: string) {
    const queryState = {
      operation: 'select' as 'select' | 'insert' | 'upsert' | 'update' | 'delete',
      payload: null as any,
      eqFilters: [] as { col: string; val: any }[],
      neqFilters: [] as { col: string; val: any }[],
      inFilters: [] as { col: string; val: any[] }[],
      orFilters: [] as string[],
      ordering: null as { col: string; ascending: boolean } | null,
      limiting: null as number | null,
      counting: false
    };

    const runQuery = () => {
      let data: any[] = [];
      if (table === 'items') {
        data = getStorage('fa_items', ITEMS);
      } else if (table === 'user_items') {
        data = getStorage('fa_user_items', []);
      } else if (table === 'profiles') {
        data = getStorage('fa_profiles', []);
      } else if (table === 'daily_pulls') {
        data = getStorage('fa_daily_pulls', []);
      } else if (table === 'feed_events') {
        data = getStorage('fa_feed_events', [
          { id: "e1", message: "Welcome to Fandom Arena!", created_at: new Date().toISOString(), type: "system" }
        ]);
      } else if (table === 'decks') {
        data = getStorage('fa_decks', []);
      } else if (table === 'deck_cards') {
        data = getStorage('fa_deck_cards', []);
      } else if (table === 'ranked_stats') {
        data = getStorage('fa_ranked_stats', []);
      } else {
        data = getStorage(`fa_${table}`, []);
      }

      // Apply Filters
      for (const filter of queryState.eqFilters) {
        data = data.filter(row => {
          const actualVal = row[filter.col];
          return String(actualVal) === String(filter.val);
        });
      }

      for (const filter of queryState.neqFilters) {
        data = data.filter(row => {
          const actualVal = row[filter.col];
          return String(actualVal) !== String(filter.val);
        });
      }

      for (const filter of queryState.inFilters) {
        data = data.filter(row => {
          const actualVal = row[filter.col];
          return filter.val.map(v => String(v)).includes(String(actualVal));
        });
      }

      if (queryState.orFilters.length > 0) {
        for (const orExpr of queryState.orFilters) {
          const parts = orExpr.split(',');
          data = data.filter(row => {
            return parts.some(part => {
              const match = part.match(/^([^.]+)\.eq\.(.+)$/);
              if (match) {
                const [, col, val] = match;
                return String(row[col]) === String(val);
              }
              return false;
            });
          });
        }
      }

      // Expand Relations
      if (table === 'items') {
        data = data.map(item => ({
          ...item,
          fandom: FANDOMS.find(f => f.id === item.fandom_id) || null,
          category: CATEGORIES.find(c => c.id === item.category_id) || null,
          rarity: RARITIES.find(r => r.id === item.rarity_id) || null
        }));
      } else if (table === 'user_items') {
        const itemsList = getStorage('fa_items', ITEMS);
        data = data.map(ui => {
          const rawItem = itemsList.find(it => it.id === ui.item_id) || ITEMS[0];
          return {
            ...ui,
            item: {
              ...rawItem,
              fandom: FANDOMS.find(f => f.id === rawItem.fandom_id) || null,
              category: CATEGORIES.find(c => c.id === rawItem.category_id) || null,
              rarity: RARITIES.find(r => r.id === rawItem.rarity_id) || null
            }
          };
        });
      }

      // Ordering
      if (queryState.ordering) {
        const { col, ascending } = queryState.ordering;
        data.sort((a, b) => {
          let valA = a[col];
          let valB = b[col];
          if (typeof valA === 'string') {
            return ascending ? valA.localeCompare(valB) : valB.localeCompare(valA);
          }
          return ascending ? valA - valB : valB - valA;
        });
      }

      // Limiting
      if (queryState.limiting !== null) {
        data = data.slice(0, queryState.limiting);
      }

      return data;
    };

    const executeInsert = async (rows: any | any[]) => {
      const toInsert = Array.isArray(rows) ? rows : [rows];
      const currentData = getStorage(`fa_${table}`, []);
      const inserted = toInsert.map(r => ({
        id: r.id || crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...r
      }));
      setStorage(`fa_${table}`, [...currentData, ...inserted]);
      return { data: inserted, error: null as any };
    };

    const executeUpsert = async (rows: any | any[]) => {
      const toUpsert = Array.isArray(rows) ? rows : [rows];
      let currentData = getStorage<any[]>(`fa_${table}`, []);
      const upserted = toUpsert.map(r => {
        const id = r.id || crypto.randomUUID();
        const matchIndex = currentData.findIndex(item => item.id === id);
        const updatedItem = {
          id,
          created_at: new Date().toISOString(),
          ...r
        };
        if (matchIndex >= 0) {
          currentData[matchIndex] = updatedItem;
        } else {
          currentData.push(updatedItem);
        }
        return updatedItem;
      });
      setStorage(`fa_${table}`, currentData);
      return { data: upserted, error: null as any };
    };

    const executeUpdate = async (updates: any) => {
      let currentData = getStorage<any[]>(`fa_${table}`, []);
      let updated: any[] = [];
      currentData = currentData.map(row => {
        let match = true;
        for (const filter of queryState.eqFilters) {
          if (String(row[filter.col]) !== String(filter.val)) {
            match = false;
            break;
          }
        }
        if (match) {
          const newRow = { ...row, ...updates };
          updated.push(newRow);
          return newRow;
        }
        return row;
      });
      setStorage(`fa_${table}`, currentData);
      return { data: updated, error: null as any };
    };

    const executeDelete = async () => {
      let currentData = getStorage<any[]>(`fa_${table}`, []);
      let deleted: any[] = [];
      currentData = currentData.filter(row => {
        let match = true;
        for (const filter of queryState.eqFilters) {
          if (String(row[filter.col]) !== String(filter.val)) {
            match = false;
            break;
          }
        }
        if (match) {
          deleted.push(row);
          return false;
        }
        return true;
      });
      setStorage(`fa_${table}`, currentData);
      return { data: deleted, error: null as any };
    };

    const builder = {
      select(columns = "*", options?: { count?: string; head?: boolean }) {
        if (options?.count === 'exact') {
          queryState.counting = true;
        }
        return this;
      },
      eq(col: string, val: any) {
        queryState.eqFilters.push({ col, val });
        return this;
      },
      neq(col: string, val: any) {
        queryState.neqFilters.push({ col, val });
        return this;
      },
      in(col: string, val: any[]) {
        queryState.inFilters.push({ col, val });
        return this;
      },
      or(expr: string) {
        queryState.orFilters.push(expr);
        return this;
      },
      order(col: string, options?: { ascending?: boolean }) {
        queryState.ordering = { col, ascending: options?.ascending !== false };
        return this;
      },
      limit(n: number) {
        queryState.limiting = n;
        return this;
      },
      async maybeSingle() {
        const res = runQuery();
        return { data: res[0] || null, error: null as any };
      },
      async single() {
        const res = runQuery();
        if (res.length === 0) return { data: null, error: new Error("Row not found") };
        return { data: res[0], error: null as any };
      },
      insert(rows: any | any[]) {
        queryState.operation = 'insert';
        queryState.payload = rows;
        return this;
      },
      upsert(rows: any | any[], options?: any) {
        queryState.operation = 'upsert';
        queryState.payload = rows;
        return this;
      },
      update(updates: any) {
        queryState.operation = 'update';
        queryState.payload = updates;
        return this;
      },
      delete() {
        queryState.operation = 'delete';
        return this;
      },
      // Promise compatibility
      then(onfulfilled?: ((value: any) => any) | null, onrejected?: ((reason: any) => any) | null): Promise<any> {
        let resultPromise: Promise<any>;
        if (queryState.operation === 'select') {
          const data = runQuery();
          resultPromise = Promise.resolve({ data, error: null as any, count: queryState.counting ? data.length : undefined });
        } else if (queryState.operation === 'insert') {
          resultPromise = executeInsert(queryState.payload);
        } else if (queryState.operation === 'upsert') {
          resultPromise = executeUpsert(queryState.payload);
        } else if (queryState.operation === 'update') {
          resultPromise = executeUpdate(queryState.payload);
        } else if (queryState.operation === 'delete') {
          resultPromise = executeDelete();
        } else {
          resultPromise = Promise.resolve({ data: [], error: null as any });
        }
        return onfulfilled ? resultPromise.then(onfulfilled, onrejected) : resultPromise;
      }
    };
    return builder;
  },

  async rpc(func: string, params: any = {}): Promise<any> {
    const session = getStorage<any>('fa_session', null);
    const userId = session?.user?.id;

    if (func === 'perform_pull') {
      if (!userId) throw new Error("Not authenticated");
      const itemsList = getStorage<any[]>('fa_items', ITEMS);
      
      // Pull a random item
      const item = itemsList[Math.floor(Math.random() * itemsList.length)];
      
      // Save user_item
      const userItems = getStorage<any[]>('fa_user_items', []);
      const existing = userItems.find(ui => ui.user_id === userId && ui.item_id === item.id);
      let userItemId = crypto.randomUUID();
      if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
        userItemId = existing.id;
      } else {
        userItems.push({
          id: userItemId,
          user_id: userId,
          item_id: item.id,
          quantity: 1,
          level: 1,
          first_pulled_at: new Date().toISOString()
        });
      }
      setStorage('fa_user_items', userItems);

      // Save daily pull
      const dailyPulls = getStorage<any[]>('fa_daily_pulls', []);
      const slot = dailyPulls.filter(dp => dp.user_id === userId && dp.pull_date === new Date().toISOString().slice(0, 10)).length + 1;
      dailyPulls.push({
        id: crypto.randomUUID(),
        user_id: userId,
        item_id: item.id,
        pull_date: new Date().toISOString().slice(0, 10),
        slot,
        power: item.power
      });
      setStorage('fa_daily_pulls', dailyPulls);

      // Feed event
      const feedEvents = getStorage<any[]>('fa_feed_events', []);
      feedEvents.push({
        id: crypto.randomUUID(),
        message: `@${session.user.user_metadata.username} pulled a ${item.name} (${item.power} power)!`,
        created_at: new Date().toISOString(),
        type: "pull"
      });
      setStorage('fa_feed_events', feedEvents);

      return {
        data: {
          item_id: item.id,
          name: item.name,
          description: item.description,
          image_url: item.image_url,
          power: item.power,
          rarity_id: item.rarity_id,
          slot
        },
        error: null
      };
    }

    if (func === 'start_battle') {
      const challengerId = userId;
      const opponentId = params._opponent_id;
      
      // Perform automated battle simulation
      const rand = Math.random() > 0.4;
      const winnerId = rand ? challengerId : opponentId;
      
      // Record match
      const matches = getStorage<any[]>('fa_battle_matches', []);
      const battleId = crypto.randomUUID();
      matches.push({
        id: battleId,
        challenger_id: challengerId,
        opponent_id: opponentId,
        winner_id: winnerId,
        is_draw: false,
        created_at: new Date().toISOString()
      });
      setStorage('fa_battle_matches', matches);

      return {
        data: {
          battle_id: battleId,
          winner_id: winnerId,
          is_draw: false,
          challenger_power: 12000,
          opponent_power: 10000
        },
        error: null
      };
    }

    if (func === 'get_daily_leaderboard') {
      const users = getStorage<any[]>('fa_users', []);
      const dailyPulls = getStorage<any[]>('fa_daily_pulls', []);
      const list = users.map(u => {
        const pulls = dailyPulls.filter(dp => dp.user_id === u.id);
        const power = pulls.reduce((sum, p) => sum + p.power, 0);
        return {
          user_id: u.id,
          username: u.username,
          daily_power: power || 1200,
          top_item_name: "Anywhere Door",
          top_item_rarity: "legendary"
        };
      });
      list.sort((a,b) => b.daily_power - a.daily_power);
      return { data: list, error: null };
    }

    if (func === 'get_lifetime_leaderboard') {
      const users = getStorage<any[]>('fa_users', []);
      const list = users.map((u, i) => ({
        user_id: u.id,
        username: u.username,
        lifetime_power: 24000 - i * 1500,
        total_items: 12,
        battles_won: 5
      }));
      return { data: list, error: null };
    }

    if (func === 'resolve_battle') {
      const challengerId = userId;
      const opponentId = params._opponent_id;
      const mode = params._mode || 'casual';
      const winnerId = Math.random() > 0.4 ? challengerId : opponentId;
      const matchId = crypto.randomUUID();

      const userItems = getStorage<any[]>('fa_user_items', []);
      const itemsList = getStorage<any[]>('fa_items', ITEMS);
      
      const getDeckCards = (uid: string) => {
        const uis = userItems.filter(ui => ui.user_id === uid).slice(0, 3);
        return uis.map((ui, index) => {
          const rawItem = itemsList.find(it => it.id === ui.item_id) || ITEMS[0];
          return {
            pos: index + 1,
            user_item_id: ui.id,
            item_id: rawItem.id,
            name: rawItem.name,
            image: rawItem.image_url,
            element: "neutral",
            level: ui.level || 1,
            rarity: rawItem.rarity_id.replace('r-', ''),
            hp: rawItem.power * 2,
            max_hp: rawItem.power * 2,
            atk: rawItem.power / 2,
            def: rawItem.power / 4,
            spd: 100 + index * 10,
            ap: rawItem.power / 3,
            crit: 10,
            shield: 0
          };
        });
      };

      const challengerCards = getDeckCards(challengerId || "mock-user");
      const opponentCards = getDeckCards(opponentId || "mock-opponent");

      const log = [
        {
          round: 1,
          side: "c" as const,
          attacker: 0,
          target: 0,
          attacker_name: challengerCards[0]?.name || "Challenger Card",
          target_name: opponentCards[0]?.name || "Opponent Card",
          damage: 1500,
          crit: false,
          ability: false,
          target_hp: Math.max(0, (opponentCards[0]?.hp || 2000) - 1500),
          target_max_hp: opponentCards[0]?.max_hp || 2000,
          shield: 0,
          ko: false
        },
        {
          round: 2,
          side: "o" as const,
          attacker: 0,
          target: 0,
          attacker_name: opponentCards[0]?.name || "Opponent Card",
          target_name: challengerCards[0]?.name || "Challenger Card",
          damage: 1800,
          crit: true,
          ability: true,
          target_hp: Math.max(0, (challengerCards[0]?.hp || 2000) - 1800),
          target_max_hp: challengerCards[0]?.max_hp || 2000,
          shield: 0,
          ko: false
        },
        {
          round: 3,
          side: "c" as const,
          attacker: 0,
          target: 0,
          attacker_name: challengerCards[0]?.name || "Challenger Card",
          target_name: opponentCards[0]?.name || "Opponent Card",
          damage: 2000,
          crit: false,
          ability: false,
          target_hp: 0,
          target_max_hp: opponentCards[0]?.max_hp || 2000,
          shield: 0,
          ko: true
        }
      ];

      return {
        data: {
          match_id: matchId,
          winner_id: winnerId,
          is_draw: false,
          rounds: 3,
          challenger_damage: 3500,
          opponent_damage: 1800,
          challenger_cards: challengerCards,
          opponent_cards: opponentCards,
          log: log,
          rewards: {
            gold: winnerId === challengerId ? 100 : 20,
            xp: winnerId === challengerId ? 50 : 10,
            battle_points: winnerId === challengerId ? 10 : 2,
            bonus: false,
            rank_points: winnerId === challengerId ? 15 : -10
          },
          mode: mode
        },
        error: null
      };
    }

    if (func === 'find_opponent') {
      const users = getStorage<any[]>('fa_users', []);
      const opponent = users.find(u => u.id !== userId) || { id: "mock-opponent", username: "ArenaLegend" };
      return {
        data: {
          user_id: opponent.id,
          username: opponent.username,
          deck_power: 14500,
          my_power: 12000
        },
        error: null
      };
    }

    if (func === 'create_battle_room') {
      const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const roomId = crypto.randomUUID();
      return {
        data: {
          id: roomId,
          code: roomCode
        },
        error: null
      };
    }

    if (func === 'join_battle_room') {
      // Simulate battle in joined room
      return this.rpc('resolve_battle', { _opponent_id: "room-guest" });
    }

    if (func === 'get_ranked_leaderboard') {
      const users = getStorage<any[]>('fa_users', []);
      const list = users.map((u, i) => ({
        user_id: u.id,
        username: u.username,
        avatar_url: null,
        rank_points: 1500 - i * 100,
        tier: "Gold",
        wins: 15 - i,
        losses: 5 + i,
        win_rate: 75 - i * 5
      }));
      return { data: list, error: null };
    }

    return { data: null, error: new Error(`Mock RPC ${func} not implemented`) };
  },

  channel(name: string, options?: any) {
    return {
      on(event: string, opts: any, callback: any) {
        return this;
      },
      subscribe(callback?: any) {
        if (callback) callback("SUBSCRIBED");
        return {
          unsubscribe() {}
        };
      },
      track(state: any) {
        return this;
      },
      presenceState() {
        return {};
      }
    };
  },

  removeChannel(channel: any) {
    // Mock implementation
  },

  storage: {
    from(bucket: string) {
      return {
        async upload(path: string, file: any, options?: any) {
          return { data: { path }, error: null as any };
        },
        async remove(paths: string[]) {
          return { data: paths, error: null as any };
        },
        async createSignedUrl(path: string, expiresIn: number) {
          return { data: { signedUrl: path }, error: null as any };
        }
      };
    }
  }
};

export const supabase = db;
