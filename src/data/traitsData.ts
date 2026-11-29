import type { CategoryTabConfig, QuickCombo, TraitCategory, TraitItem } from '../types/octos';

export const CATEGORY_CONFIGS: CategoryTabConfig[] = [
  {
    id: 'background',
    label: 'Background',
    icon: '🌅',
    description: 'Choose the underwater environment or sky for your Octo',
    allowNone: false,
  },
  {
    id: 'body',
    label: 'Body',
    icon: '🐙',
    description: 'Main skin color and tentacle style of your Octo',
    allowNone: false,
  },
  {
    id: 'front',
    label: 'Front',
    icon: '🫧',
    description: 'Rising bubbles, magical sparkles or drifting jellyfish',
    allowNone: true,
  },
  {
    id: 'head',
    label: 'Head',
    icon: '👑',
    description: 'Crowns, sailor caps, shell berets and party hats',
    allowNone: true,
  },
  {
    id: 'eyeglasses',
    label: 'Eyeglasses',
    icon: '👓',
    description: 'Sunglasses, monocles, and futuristic visors',
    allowNone: true,
  },
  {
    id: 'accessories',
    label: 'Accessory',
    icon: '🎀',
    description: 'Pearl necklaces, golden anchors, scarves and chest gear',
    allowNone: true,
  },
  {
    id: 'back',
    label: 'Back',
    icon: '🎒',
    description: 'Wings, scuba tanks, electric aura or shoulder buddies',
    allowNone: true,
  },
];

// Helper to generate SVG layers for immediate rich preview
// All layers share 500x500 coordinates
export const TRAITS_DATABASE: Record<TraitCategory, TraitItem[]> = {
  background: [
    {
      id: 'bg_blue_dots',
      name: 'Blue Dots',
      category: 'background',
      image: '/traits/background/Blue Dots.JPG',
      thumbnailColor: '#38BDF8',
      rarity: 'Common'
    },
    {
      id: 'bg_marine_dots',
      name: 'Marine Dots',
      category: 'background',
      image: '/traits/background/Marine Dots.JPG',
      thumbnailColor: '#0EA5E9',
      rarity: 'Common'
    },
    {
      id: 'bg_yellow_dots',
      name: 'Yellow Dots',
      category: 'background',
      image: '/traits/background/Yellow Dots.JPG',
      thumbnailColor: '#FACC15',
      rarity: 'Common'
    },
    {
      id: 'bg_red_dots',
      name: 'Red Dots',
      category: 'background',
      image: '/traits/background/Red Dots.JPG',
      thumbnailColor: '#F87171',
      rarity: 'Rare'
    },
    {
      id: 'bg_iris',
      name: 'Iris',
      category: 'background',
      image: '/traits/background/Iris.JPG',
      thumbnailColor: '#818CF8',
      rarity: 'Rare'
    },
    {
      id: 'bg_red_confetti',
      name: 'Red Confetti',
      category: 'background',
      image: '/traits/background/Red Confetti.JPG',
      thumbnailColor: '#EF4444',
      rarity: 'Epic'
    },
    {
      id: 'bg_golden',
      name: 'Golden',
      category: 'background',
      image: '/traits/background/Golden.JPG',
      thumbnailColor: '#FBBF24',
      rarity: 'Legendary'
    },
    {
      id: 'bg_game',
      name: 'Game',
      category: 'background',
      image: '/traits/background/game.JPG',
      thumbnailColor: '#10B981',
      rarity: 'Rare'
    },
    {
      id: 'bg_space',
      name: 'Space',
      category: 'background',
      image: '/traits/background/Space.JPG',
      thumbnailColor: '#1E1B4B',
      rarity: 'Epic'
    },
    {
      id: 'bg_dark_red',
      name: 'Dark Red',
      category: 'background',
      image: '/traits/background/Dark Red.JPG',
      thumbnailColor: '#991B1B',
      rarity: 'Rare'
    }
  ],


  back: [
    {
      id: 'back_none',
      name: 'None',
      category: 'back',
      image: '',
      thumbnailColor: '#E2E8F0',
      rarity: 'Common',
      isNone: true
    },
    {
      id: 'back_coral',
      name: 'Coral',
      category: 'back',
      image: '/traits/back/Coral.PNG',
      thumbnailColor: '#FB7185',
      rarity: 'Rare'
    },
    {
      id: 'back_death',
      name: 'Death',
      category: 'back',
      image: '/traits/back/Death.PNG',
      thumbnailColor: '#64748B',
      rarity: 'Epic'
    },
    {
      id: 'back_doc_ock',
      name: 'Doc Ock',
      category: 'back',
      image: '/traits/back/Doc Ock.PNG',
      thumbnailColor: '#64748B',
      rarity: 'Legendary'
    },
    {
      id: 'back_fishing_rod',
      name: 'Fishing Rod',
      category: 'back',
      image: '/traits/back/Fishing rod.PNG',
      thumbnailColor: '#38BDF8',
      rarity: 'Rare'
    },
    {
      id: 'back_pencil',
      name: 'Pencil',
      category: 'back',
      image: '/traits/back/Pencil.PNG',
      thumbnailColor: '#FBBF24',
      rarity: 'Common'
    },
    {
      id: 'back_pirate_flag',
      name: 'Pirate Flag',
      category: 'back',
      image: '/traits/back/Pirate Flag.PNG',
      thumbnailColor: '#1E293B',
      rarity: 'Rare'
    },
    {
      id: 'back_seahorse',
      name: 'Seahorse',
      category: 'back',
      image: '/traits/back/Seahorse.PNG?v=2',
      thumbnailColor: '#2DD4BF',
      rarity: 'Epic'
    },
    {
      id: 'back_sword',
      name: 'Sword',
      category: 'back',
      image: '/traits/back/Sword.PNG',
      thumbnailColor: '#94A3B8',
      rarity: 'Epic'
    }
  ],



  body: [
    {
      id: "body_blue_doubtful",
      name: "Blue Doubtful",
      category: "body",
      image: "/traits/body/Blue Doubtful.PNG",
      thumbnailColor: "#38BDF8",
      rarity: "Common"
    },
    {
      id: "body_blue_hallucinated",
      name: "Blue Hallucinated",
      category: "body",
      image: "/traits/body/Blue Hallucinated.PNG",
      thumbnailColor: "#38BDF8",
      rarity: "Common"
    },
    {
      id: "body_blue_irretrievable",
      name: "Blue Irretrievable",
      category: "body",
      image: "/traits/body/Blue Irretrievable.PNG",
      thumbnailColor: "#38BDF8",
      rarity: "Common"
    },
    {
      id: "body_pink_doubtful",
      name: "Pink Doubtful",
      category: "body",
      image: "/traits/body/Pink Doubtful.PNG",
      thumbnailColor: "#FB7185",
      rarity: "Common"
    },
    {
      id: "body_pink_hallucinated",
      name: "Pink Hallucinated",
      category: "body",
      image: "/traits/body/Pink Hallucinated.PNG",
      thumbnailColor: "#FB7185",
      rarity: "Common"
    },
    {
      id: "body_pink_irretrievable",
      name: "Pink Irretrievable",
      category: "body",
      image: "/traits/body/Pink Irretrievable.PNG",
      thumbnailColor: "#FB7185",
      rarity: "Common"
    },
    {
      id: "body_orange_doubtful",
      name: "Orange Doubtful",
      category: "body",
      image: "/traits/body/Orange Doubtful.PNG",
      thumbnailColor: "#FB923C",
      rarity: "Common"
    },
    {
      id: "body_orange_hallucinated",
      name: "Orange Hallucinated",
      category: "body",
      image: "/traits/body/Orange Hallucinated.PNG",
      thumbnailColor: "#FB923C",
      rarity: "Common"
    },
    {
      id: "body_orange_irretrievable",
      name: "Orange Irretrievable",
      category: "body",
      image: "/traits/body/Orange Irretrievable.PNG",
      thumbnailColor: "#FB923C",
      rarity: "Common"
    },
    {
      id: "body_green_doubtful",
      name: "Green Doubtful",
      category: "body",
      image: "/traits/body/Green Doubtful.PNG",
      thumbnailColor: "#34D399",
      rarity: "Common"
    },
    {
      id: "body_green_hallucinated",
      name: "Green Hallucinated",
      category: "body",
      image: "/traits/body/Green Hallucinated.PNG",
      thumbnailColor: "#34D399",
      rarity: "Common"
    },
    {
      id: "body_green_irretrievable",
      name: "Green Irretrievable",
      category: "body",
      image: "/traits/body/Green Irretrievable.PNG",
      thumbnailColor: "#34D399",
      rarity: "Common"
    },
    {
      id: "body_purple_doubtful",
      name: "Purple Doubtful",
      category: "body",
      image: "/traits/body/Purple Doubtful.PNG",
      thumbnailColor: "#A78BFA",
      rarity: "Common"
    },
    {
      id: "body_purple_hallucinated",
      name: "Purple Hallucinated",
      category: "body",
      image: "/traits/body/Purple Hallucinated.PNG",
      thumbnailColor: "#A78BFA",
      rarity: "Common"
    },
    {
      id: "body_purple_irretrievable",
      name: "Purple Irretrievable",
      category: "body",
      image: "/traits/body/Purple Irretrievable.PNG",
      thumbnailColor: "#A78BFA",
      rarity: "Common"
    },
    {
      id: "body_white_doubtful",
      name: "White Doubtful",
      category: "body",
      image: "/traits/body/White Doubtful.PNG",
      thumbnailColor: "#F1F5F9",
      rarity: "Rare"
    },
    {
      id: "body_white_hallucinated",
      name: "White Hallucinated",
      category: "body",
      image: "/traits/body/White Hallucinated.PNG",
      thumbnailColor: "#F1F5F9",
      rarity: "Rare"
    },
    {
      id: "body_white_irretrievable",
      name: "White Irretrievable",
      category: "body",
      image: "/traits/body/White Irretrievable.PNG",
      thumbnailColor: "#F1F5F9",
      rarity: "Rare"
    },
    {
      id: "body_black_doubtful",
      name: "Black Doubtful",
      category: "body",
      image: "/traits/body/Black Doubtful.PNG",
      thumbnailColor: "#334155",
      rarity: "Rare"
    },
    {
      id: "body_black_hallucinated",
      name: "Black Hallucinated",
      category: "body",
      image: "/traits/body/Black Hallucinated.PNG",
      thumbnailColor: "#334155",
      rarity: "Rare"
    },
    {
      id: "body_black_irretrievable",
      name: "Black Irretrievable",
      category: "body",
      image: "/traits/body/Black Irretrievable.PNG",
      thumbnailColor: "#334155",
      rarity: "Rare"
    },
    {
      id: "body_iris_doubtful",
      name: "Iris Doubtful",
      category: "body",
      image: "/traits/body/Iris Doubtful.PNG",
      thumbnailColor: "#E879F9",
      rarity: "Epic"
    },
    {
      id: "body_iris_hallucinated",
      name: "Iris Hallucinated",
      category: "body",
      image: "/traits/body/Iris Hallucinated.PNG",
      thumbnailColor: "#E879F9",
      rarity: "Epic"
    },
    {
      id: "body_iris_irretrievable",
      name: "Iris Irretrievable",
      category: "body",
      image: "/traits/body/Iris Irretrievable.PNG",
      thumbnailColor: "#E879F9",
      rarity: "Epic"
    },
    {
      id: "body_golden_doubtful",
      name: "Golden Doubtful",
      category: "body",
      image: "/traits/body/Golden Doubtful.PNG",
      thumbnailColor: "#FBBF24",
      rarity: "Legendary"
    },
    {
      id: "body_golden_hallucinated",
      name: "Golden Hallucinated",
      category: "body",
      image: "/traits/body/Golden Hallucinated.PNG",
      thumbnailColor: "#FBBF24",
      rarity: "Legendary"
    },
    {
      id: "body_golden_irretrievable",
      name: "Golden Irretrievable",
      category: "body",
      image: "/traits/body/Golden Irretrievable.PNG",
      thumbnailColor: "#FBBF24",
      rarity: "Legendary"
    }
  ],

  accessories: [
    {
      id: 'acc_none',
      name: 'None',
      category: 'accessories',
      image: '',
      thumbnailColor: '#E2E8F0',
      rarity: 'Common',
      isNone: true
    },
    {
      id: 'acc_arrows',
      name: 'Arrows',
      category: 'accessories',
      image: '/traits/accessories/Arrows.PNG',
      thumbnailColor: '#F97316',
      rarity: 'Rare'
    },
    {
      id: 'acc_bowtie',
      name: 'Bowtie',
      category: 'accessories',
      image: '/traits/accessories/Bowtie.PNG',
      thumbnailColor: '#F43F5E',
      rarity: 'Common'
    },
    {
      id: 'acc_collar',
      name: 'Collar',
      category: 'accessories',
      image: '/traits/accessories/Collar.PNG',
      thumbnailColor: '#F43F5E',
      rarity: 'Common'
    },
    {
      id: 'acc_earpod',
      name: 'Earpod',
      category: 'accessories',
      image: '/traits/accessories/earpod.PNG',
      thumbnailColor: '#F8FAFC',
      rarity: 'Rare'
    },
    {
      id: 'acc_golden_shell',
      name: 'Golden Shell',
      category: 'accessories',
      image: '/traits/accessories/Golden Shell.PNG',
      thumbnailColor: '#FBBF24',
      rarity: 'Legendary'
    },
    {
      id: 'acc_idea',
      name: 'Idea',
      category: 'accessories',
      image: '/traits/accessories/idea.PNG',
      thumbnailColor: '#FACC15',
      rarity: 'Rare'
    },
    {
      id: 'acc_katana',
      name: 'Katana',
      category: 'accessories',
      image: '/traits/accessories/Katana.PNG',
      thumbnailColor: '#38BDF8',
      rarity: 'Epic'
    },
    {
      id: 'acc_quack',
      name: 'Quack',
      category: 'accessories',
      image: '/traits/accessories/quack.PNG',
      thumbnailColor: '#FACC15',
      rarity: 'Rare'
    },
    {
      id: 'acc_shark_tooth',
      name: 'Shark Tooth',
      category: 'accessories',
      image: '/traits/accessories/Shark Tooth.PNG',
      thumbnailColor: '#E2E8F0',
      rarity: 'Rare'
    }
  ],

  eyeglasses: [
    {
      id: 'glasses_none',
      name: 'None',
      category: 'eyeglasses',
      image: '',
      thumbnailColor: '#E2E8F0',
      rarity: 'Common',
      isNone: true
    },
    {
      id: 'glasses_ar_visor',
      name: 'AR Visor',
      category: 'eyeglasses',
      image: '/traits/eyeglasses/AR Visor.PNG',
      thumbnailColor: '#06B6D4',
      rarity: 'Epic'
    },
    {
      id: 'glasses_diving_mask',
      name: 'Diving Mask',
      category: 'eyeglasses',
      image: '/traits/eyeglasses/Diving Mask.PNG',
      thumbnailColor: '#38BDF8',
      rarity: 'Rare'
    },
    {
      id: 'glasses_mustache_glass',
      name: 'Mustache Glass',
      category: 'eyeglasses',
      image: '/traits/eyeglasses/Mustache Glass.PNG',
      thumbnailColor: '#B45309',
      rarity: 'Rare'
    },
    {
      id: 'glasses_pink_fashion',
      name: 'Pink Fashion',
      category: 'eyeglasses',
      image: '/traits/eyeglasses/Pink Fashion.PNG',
      thumbnailColor: '#F472B6',
      rarity: 'Rare'
    },
    {
      id: 'glasses_robot_eye',
      name: 'Robot Eye',
      category: 'eyeglasses',
      image: '/traits/eyeglasses/Robot Eye.PNG',
      thumbnailColor: '#EF4444',
      rarity: 'Epic'
    },
    {
      id: 'glasses_stars_glasses',
      name: 'Stars Glasses',
      category: 'eyeglasses',
      image: '/traits/eyeglasses/Stars Glasses.PNG',
      thumbnailColor: '#FACC15',
      rarity: 'Epic'
    }
  ],

  head: [
    {
      id: 'head_none',
      name: 'None',
      category: 'head',
      image: '',
      thumbnailColor: '#E2E8F0',
      rarity: 'Common',
      isNone: true
    },
    {
      id: 'head_baby_octos',
      name: 'Baby Octos',
      category: 'head',
      image: '/traits/head/Baby Octos.PNG',
      thumbnailColor: '#FB7185',
      rarity: 'Epic'
    },
    {
      id: 'head_banana',
      name: 'Banana',
      category: 'head',
      image: '/traits/head/banana.PNG',
      thumbnailColor: '#FACC15',
      rarity: 'Rare'
    },
    {
      id: 'head_bandana',
      name: 'Bandana',
      category: 'head',
      image: '/traits/head/Bandana.PNG',
      thumbnailColor: '#EF4444',
      rarity: 'Common'
    },
    {
      id: 'head_brown_pork_pie',
      name: 'Brown Pork Pie',
      category: 'head',
      image: '/traits/head/Brown Pork Pie.PNG',
      thumbnailColor: '#B45309',
      rarity: 'Rare'
    },
    {
      id: 'head_chief',
      name: 'Chief',
      category: 'head',
      image: '/traits/head/Chief.PNG',
      thumbnailColor: '#EF4444',
      rarity: 'Epic'
    },
    {
      id: 'head_cilinder',
      name: 'Cilinder',
      category: 'head',
      image: '/traits/head/Cilinder.PNG',
      thumbnailColor: '#334155',
      rarity: 'Rare'
    },
    {
      id: 'head_death_mask',
      name: 'Death Mask',
      category: 'head',
      image: '/traits/head/Death Mask.PNG',
      thumbnailColor: '#475569',
      rarity: 'Epic'
    },
    {
      id: 'head_egg',
      name: 'Egg',
      category: 'head',
      image: '/traits/head/Egg.PNG',
      thumbnailColor: '#FACC15',
      rarity: 'Common'
    },
    {
      id: 'head_fork',
      name: 'Fork',
      category: 'head',
      image: '/traits/head/Fork.PNG',
      thumbnailColor: '#94A3B8',
      rarity: 'Rare'
    },
    {
      id: 'head_goat',
      name: 'Goat',
      category: 'head',
      image: '/traits/head/Goat.PNG',
      thumbnailColor: '#94A3B8',
      rarity: 'Rare'
    },
    {
      id: 'head_hero_flash',
      name: 'Hero Flash',
      category: 'head',
      image: '/traits/head/Hero Flash.PNG',
      thumbnailColor: '#EF4444',
      rarity: 'Epic'
    },
    {
      id: 'head_honey',
      name: 'Honey',
      category: 'head',
      image: '/traits/head/Honey.PNG',
      thumbnailColor: '#F59E0B',
      rarity: 'Rare'
    },
    {
      id: 'head_hypo',
      name: 'Hypo',
      category: 'head',
      image: '/traits/head/Hypo.PNG',
      thumbnailColor: '#38BDF8',
      rarity: 'Rare'
    },
    {
      id: 'head_knife',
      name: 'Knife',
      category: 'head',
      image: '/traits/head/knife.PNG',
      thumbnailColor: '#E2E8F0',
      rarity: 'Epic'
    },
    {
      id: 'head_police',
      name: 'Police',
      category: 'head',
      image: '/traits/head/police.PNG',
      thumbnailColor: '#3B82F6',
      rarity: 'Rare'
    },
    {
      id: 'head_punk_orange',
      name: 'Punk Orange',
      category: 'head',
      image: '/traits/head/Punk Orange.PNG',
      thumbnailColor: '#F97316',
      rarity: 'Rare'
    },
    {
      id: 'head_robin_hood',
      name: 'Robin Hood',
      category: 'head',
      image: '/traits/head/Robin Hood.PNG',
      thumbnailColor: '#10B981',
      rarity: 'Rare'
    },
    {
      id: 'head_rufy',
      name: 'Rufy',
      category: 'head',
      image: '/traits/head/Rufy.PNG',
      thumbnailColor: '#FBBF24',
      rarity: 'Legendary'
    },
    {
      id: 'head_sauron',
      name: 'Sauron',
      category: 'head',
      image: '/traits/head/Sauron.PNG',
      thumbnailColor: '#F97316',
      rarity: 'Legendary'
    },
    {
      id: 'head_shark_hat',
      name: 'Shark Hat',
      category: 'head',
      image: '/traits/head/Shark Hat.PNG',
      thumbnailColor: '#64748B',
      rarity: 'Epic'
    },
    {
      id: 'head_shell',
      name: 'Shell',
      category: 'head',
      image: '/traits/head/Shell.PNG',
      thumbnailColor: '#F472B6',
      rarity: 'Rare'
    },
    {
      id: 'head_small_hair',
      name: 'Small Hair',
      category: 'head',
      image: '/traits/head/Small Hair.PNG',
      thumbnailColor: '#A78BFA',
      rarity: 'Common'
    },
    {
      id: 'head_sombrero',
      name: 'Sombrero',
      category: 'head',
      image: '/traits/head/Sombrero.PNG',
      thumbnailColor: '#F59E0B',
      rarity: 'Rare'
    },
    {
      id: 'head_squid_games_mask',
      name: 'Squid Games Mask',
      category: 'head',
      image: '/traits/head/Squid Games Mask.PNG',
      thumbnailColor: '#F43F5E',
      rarity: 'Epic'
    },
    {
      id: 'head_wizard',
      name: 'Wizard',
      category: 'head',
      image: '/traits/head/Wizard.PNG',
      thumbnailColor: '#8B5CF6',
      rarity: 'Legendary'
    }
  ],

  front: [
    {
      id: 'front_none',
      name: 'None',
      category: 'front',
      image: '',
      thumbnailColor: '#E2E8F0',
      rarity: 'Common',
      isNone: true
    },
    {
      id: 'front_air',
      name: 'Air',
      category: 'front',
      image: '/traits/front/Air.PNG',
      thumbnailColor: '#38BDF8',
      rarity: 'Rare'
    },
    {
      id: 'front_bubbles',
      name: 'Bubbles',
      category: 'front',
      image: '/traits/front/Bubbles.PNG',
      thumbnailColor: '#38BDF8',
      rarity: 'Rare'
    },
    {
      id: 'front_ghost',
      name: 'Ghost',
      category: 'front',
      image: '/traits/front/Ghost.PNG',
      thumbnailColor: '#E2E8F0',
      rarity: 'Epic'
    },
    {
      id: 'front_long_coat',
      name: 'Long Coat',
      category: 'front',
      image: '/traits/front/Long Coat.PNG',
      thumbnailColor: '#475569',
      rarity: 'Epic'
    },
    {
      id: 'front_marine_star',
      name: 'Marine Star',
      category: 'front',
      image: '/traits/front/Marine Star.PNG',
      thumbnailColor: '#FB7185',
      rarity: 'Rare'
    },
    {
      id: 'front_red_coat',
      name: 'Red Coat',
      category: 'front',
      image: '/traits/front/Red Coat.PNG',
      thumbnailColor: '#EF4444',
      rarity: 'Epic'
    },
    {
      id: 'front_shell_armor',
      name: 'Shell Armor',
      category: 'front',
      image: '/traits/front/Shell Armor.PNG',
      thumbnailColor: '#F472B6',
      rarity: 'Legendary'
    }
  ]
};

// 4 Preset Combinations based strictly on uploaded traits
export const DEFAULT_QUICK_COMBOS: QuickCombo[] = [
  {
    id: 'combo_1',
    title: 'Marine Scholar',
    subtitle: 'Marine Dots • Green Doubtful • Pencil',
    color: '#34D399',
    traitIds: {
      background: 'bg_marine_dots',
      back: 'back_pencil',
      body: 'body_green_doubtful',
      accessories: 'acc_earpod',
      eyeglasses: 'glasses_none',
      head: 'head_none',
      front: 'front_none'
    }
  },
  {
    id: 'combo_2',
    title: 'Iris Fashion',
    subtitle: 'Iris • Purple Hallucinated • Pink Fashion',
    color: '#A78BFA',
    traitIds: {
      background: 'bg_iris',
      back: 'back_none',
      body: 'body_purple_hallucinated',
      accessories: 'acc_none',
      eyeglasses: 'glasses_pink_fashion',
      head: 'head_small_hair',
      front: 'front_none'
    }
  },
  {
    id: 'combo_3',
    title: 'Cyber Confetti',
    subtitle: 'Red Confetti • Pink Doubtful • AR Visor',
    color: '#FB7185',
    traitIds: {
      background: 'bg_red_confetti',
      back: 'back_none',
      body: 'body_pink_doubtful',
      accessories: 'acc_earpod',
      eyeglasses: 'glasses_ar_visor',
      head: 'head_none',
      front: 'front_none'
    }
  },
  {
    id: 'combo_4',
    title: 'Golden Pirate',
    subtitle: 'Golden • Golden Doubtful • Pirate Flag',
    color: '#FBBF24',
    traitIds: {
      background: 'bg_golden',
      back: 'back_pirate_flag',
      body: 'body_golden_doubtful',
      accessories: 'acc_none',
      eyeglasses: 'glasses_none',
      head: 'head_small_hair',
      front: 'front_none'
    }
  }
];

export const DEFAULT_SELECTED_TRAITS: Record<TraitCategory, TraitItem> = {
  background: TRAITS_DATABASE.background[0],
  back: TRAITS_DATABASE.back[0],
  body: TRAITS_DATABASE.body[0],
  accessories: TRAITS_DATABASE.accessories[0],
  eyeglasses: TRAITS_DATABASE.eyeglasses[0],
  head: TRAITS_DATABASE.head[0],
  front: TRAITS_DATABASE.front[0],
};

