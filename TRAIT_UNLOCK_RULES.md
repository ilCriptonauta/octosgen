# Trait Unlock Rules — Octos Generator (`OCTOS-b92236` → `Octos Evolution`)

This document defines the conditional trait unlock rules in the generator based on the GEN 0 (**`OCTOS-b92236`**) NFTs held in the user's MultiversX wallet.
The active technical configuration in the dApp is located in [`src/config/traitUnlockRules.ts`](src/config/traitUnlockRules.ts).

---

## Rules Table (Split into 2 Parts)

### Master Rule — Octos Prime (`ALL ACCESS`)

| # | PART 1: What to Hold in Wallet (`OCTOS-b92236`) | PART 2: What It Unlocks in Generator | Unlocked Technical IDs |
| :-: | :--- | :--- | :--- |
| **★** | **Prime Octo** (At least 1 NFT with `Prime` attribute/rarity/name) | **ALL generator traits** (full bypass of every lock) | All traits across all categories |

### Rule 1 — Special Backgrounds (`Background`)

| # | PART 1: What to Hold in Wallet (`OCTOS-b92236`) | PART 2: What It Unlocks in Generator | Unlocked Technical ID |
| :-: | :--- | :--- | :--- |
| **1.1** | **Golden Octo** (At least 1 NFT with `Body: Golden` / `Gold`) | **Golden Background (`Golden`)** in *Background* | `bg_golden` |
| **1.2** | **Astronaut Helmet Octo** (At least 1 NFT with `Head: Astronaut Helmet`) | **Space Background (`Space`)** in *Background* | `bg_space` |

### Rule 2 — Body Colors (`Body`)
Available body colors in the generator depend strictly on the GEN 0 (`OCTOS-b92236`) body colors held in the connected wallet:

| # | PART 1: What to Hold in Wallet (`OCTOS-b92236`) | PART 2: What It Unlocks in Generator (`Body`) | Unlocked Technical IDs |
| :-: | :--- | :--- | :--- |
| **2.1** | **Blue Octo** (`Body: Blue ...`) | All **Blue** Bodies (*Doubtful, Hallucinated, Irretrievable*) | `body_blue_doubtful`, `body_blue_hallucinated`, `body_blue_irretrievable` |
| **2.2** | **Pink Octo** (`Body: Pink ...`) | All **Pink** Bodies (*Doubtful, Hallucinated, Irretrievable*) | `body_pink_doubtful`, `body_pink_hallucinated`, `body_pink_irretrievable` |
| **2.3** | **Orange Octo** (`Body: Orange ...`) | All **Orange** Bodies (*Doubtful, Hallucinated, Irretrievable*) | `body_orange_doubtful`, `body_orange_hallucinated`, `body_orange_irretrievable` |
| **2.4** | **Green Octo** (`Body: Green ...`) | All **Green** Bodies (*Doubtful, Hallucinated, Irretrievable*) | `body_green_doubtful`, `body_green_hallucinated`, `body_green_irretrievable` |
| **2.5** | **Purple Octo** (`Body: Purple ...`) | All **Purple** Bodies (*Doubtful, Hallucinated, Irretrievable*) | `body_purple_doubtful`, `body_purple_hallucinated`, `body_purple_irretrievable` |
| **2.6** | **White Octo** (`Body: White ...`) | All **White** Bodies (*Doubtful, Hallucinated, Irretrievable*) | `body_white_doubtful`, `body_white_hallucinated`, `body_white_irretrievable` |
| **2.7** | **Black Octo** (`Body: Black ...`) | All **Black** Bodies (*Doubtful, Hallucinated, Irretrievable*) | `body_black_doubtful`, `body_black_hallucinated`, `body_black_irretrievable` |
| **2.8** | **Iris Octo** (`Body: Iris ...`) | All **Iris** Bodies (*Doubtful, Hallucinated, Irretrievable*) | `body_iris_doubtful`, `body_iris_hallucinated`, `body_iris_irretrievable` |
| **2.9** | **Golden Octo** (`Body: Golden ...`) | All **Golden** Bodies (*Doubtful, Hallucinated, Irretrievable*) | `body_golden_doubtful`, `body_golden_hallucinated`, `body_golden_irretrievable` |

### Rule 3 — Special Head Traits (`Head`)

| # | PART 1: What to Hold in Wallet (`OCTOS-b92236`) | PART 2: What It Unlocks in Generator (`Head`) | Unlocked Technical ID |
| :-: | :--- | :--- | :--- |
| **3.1** | **Head: Squid Octo** (At least 1 NFT with `Head` containing `Squid`) | **Baby Octos** in *Head* | `head_baby_octos` |
| **3.2** | **Head: Bear Ears Octo** (At least 1 NFT with `Head: Bear Ears`) | **Honey** in *Head* | `head_honey` |

### Rule 4 — Special Accessories (`Accessory`)

| # | PART 1: What to Hold in Wallet (`OCTOS-b92236`) | PART 2: What It Unlocks in Generator (`Accessory`) | Unlocked Technical ID |
| :-: | :--- | :--- | :--- |
| **4** | **Back: Sword Octo** (At least 1 NFT with `Back` containing `Sword`) | **Katana** in *Accessory* | `acc_katana` |
