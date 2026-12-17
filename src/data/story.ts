export interface StoryChapter {
  id: string;
  title: string;
  subtitle: string;
  content: string[];
  image: string;
  index: number;
  tabLabel: string;
  paragraphs: string[];
  quote: string;
}

export interface BrandValue {
  title: string;
  description: string;
  iconName: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'chapter-1',
    title: 'The Kitchen Story',
    subtitle: 'Crafted with Love in Palanpur, Surat',
    content: [
      'RJ19 Bakes began on 27 July 2026 out of Khushi’s deep passion for artisanal baking and eggless confectionery. Based in Palanpur, Surat, every celebration cake, mini Bento box, and small-batch cookie is handcrafted with pure butter and love.',
      'We believe celebration cakes should not only look stunning on your party table but taste heavenly with every single bite. Zero compromises on quality, freshness, or purity.',
    ],
    image: '/images/WhatsApp_Image_2026-12-07_at_11.59.14_AM_53e6f24c.jpeg',
    index: 1,
    tabLabel: 'Kitchen Story',
    paragraphs: [
      'RJ19 Bakes began on 27 July 2026 out of Khushi’s deep passion for artisanal baking and eggless confectionery. Based in Palanpur, Surat, every celebration cake, mini Bento box, and small-batch cookie is handcrafted with pure butter and love.',
      'We believe celebration cakes should not only look stunning on your party table but taste heavenly with every single bite. Zero compromises on quality, freshness, or purity.',
    ],
    quote: 'Baked fresh with pure butter and uncompromised eggless goodness.',
  },
  {
    id: 'chapter-2',
    title: 'Pure Veg & Eggless Craft',
    subtitle: '100% Eggless with Zero Gelatin',
    content: [
      'Every single product at RJ19 Bakes is 100% pure vegetarian and eggless. We use high-grade dairy cream, real fruit purees, and finest chocolates without any animal gelatin or preservatives.',
      'From intimate birthday bento boxes to multi-tier wedding celebration cakes, our kitchen maintains pristine hygiene and artisanal standards.',
    ],
    image: '/images/WhatsApp_Image_2026-12-07_at_18.47.05_81eea9c5.jpeg',
    index: 2,
    tabLabel: 'Pure Craft',
    paragraphs: [
      'Every single product at RJ19 Bakes is 100% pure vegetarian and eggless. We use high-grade dairy cream, real fruit purees, and finest chocolates without any animal gelatin or preservatives.',
      'From intimate birthday bento boxes to multi-tier wedding celebration cakes, our kitchen maintains pristine hygiene and artisanal standards.',
    ],
    quote: '100% pure veg, eggless, and handcrafted for your cherished celebrations.',
  },
  {
    id: 'chapter-3',
    title: 'Baking Classes & Mentorship',
    subtitle: 'Empowering Home Bakers',
    content: [
      'Alongside custom baking orders, Khushi conducts professional home-baking masterclasses for aspiring bakers and home chefs in Surat.',
      'Learn eggless sponge techniques, buttercream sculpting, chocolate ganache work, and professional cake styling from scratch.',
    ],
    image: '/images/download_d25bf83e.jpg',
    index: 3,
    tabLabel: 'Masterclasses',
    paragraphs: [
      'Alongside custom baking orders, Khushi conducts professional home-baking masterclasses for aspiring bakers and home chefs in Surat.',
      'Learn eggless sponge techniques, buttercream sculpting, chocolate ganache work, and professional cake styling from scratch.',
    ],
    quote: 'Sharing the joy and science of professional home baking.',
  },
];

export const BRAND_VALUES: BrandValue[] = [
  {
    title: '100% Pure Veg & Eggless',
    description: 'Completely egg-free recipes crafted with pure dairy cream and premium baking ingredients.',
    iconName: 'Sparkles',
  },
  {
    title: 'Baked Fresh on Order',
    description: 'Never mass-produced or frozen. Every cake is baked specially for your occasion date.',
    iconName: 'Cake',
  },
  {
    title: 'Custom Inscriptions & Bento',
    description: 'Personalized messages on cakes, aesthetic mini bento boxes, and artisan cookie gift packs.',
    iconName: 'Heart',
  },
];
