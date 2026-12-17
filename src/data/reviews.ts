export interface CustomerReview {
  id: string;
  customerName: string;
  occasion: string;
  rating: number;
  reviewText: string;
  hinglishHighlight?: string;
  cakeName: string;
  image: string;
  date: string;
  dateTag: string;
  highlightPhrase: string;
  comment: string;
  itemMentioned: string;
  imageAlt: string;
  badge: string;
  occasionTag: string;
  category: 'custom-designer' | 'birthday-anniversary' | 'cookies-tea' | 'signature-fusion';
}

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    customerName: 'Priya Sharma',
    occasion: 'Birthday Celebration',
    rating: 5,
    reviewText: 'Khushi ne jo strawberry cream cake banaya tha, woh ekdum fresh aur mouth-melting tha! Sabhi guests ko bahut pasand aaya. 100% pure veg & eggless quality best hai.',
    hinglishHighlight: 'Ekdum fresh aur mouth-melting cake!',
    cakeName: 'Fresh Strawberry Cream Cake',
    image: '/images/download_d25bf83e.jpg',
    date: '12 Dec 2026',
    dateTag: '12 Dec 2026',
    highlightPhrase: 'Ekdum fresh aur mouth-melting cake!',
    comment: 'Khushi ne jo strawberry cream cake banaya tha, woh ekdum fresh aur mouth-melting tha! Sabhi guests ko bahut pasand aaya.',
    itemMentioned: 'Fresh Strawberry Cream Cake',
    imageAlt: 'Priya birthday strawberry cream cake',
    badge: 'Verified Buyer',
    occasionTag: 'Birthday Celebration',
    category: 'birthday-anniversary',
  },
  {
    id: 'rev-2',
    customerName: 'Rahul Patel',
    occasion: 'Anniversary',
    rating: 5,
    reviewText: 'Bento box packaging aur chocolate truffle flavor superlative tha. Time par delivery mil gayi Palanpur mein. Highly recommended!',
    hinglishHighlight: 'Chocolate truffle flavor superlative tha!',
    cakeName: 'Rich Chocolate Truffle Bento',
    image: '/images/WhatsApp_Image_2026-12-07_at_11.59.14_AM_53e6f24c.jpeg',
    date: '05 Dec 2026',
    dateTag: '05 Dec 2026',
    highlightPhrase: 'Chocolate truffle flavor superlative tha!',
    comment: 'Bento box packaging aur chocolate truffle flavor superlative tha. Time par delivery mil gayi Palanpur mein.',
    itemMentioned: 'Rich Chocolate Truffle Bento',
    imageAlt: 'Rahul anniversary bento cake',
    badge: 'Verified Buyer',
    occasionTag: 'Anniversary',
    category: 'birthday-anniversary',
  },
  {
    id: 'rev-3',
    customerName: 'Anjali Mehta',
    occasion: 'Baby Shower',
    rating: 5,
    reviewText: 'Customized pastel cake jaisa socha tha, exact waisa hi mila. Taste bhi amazing aur looks mein bhi stunning!',
    hinglishHighlight: 'Exact waisa hi mila jaisa socha tha!',
    cakeName: 'Pastel Floral Celebration Cake',
    image: '/images/WhatsApp_Image_2026-12-07_at_18.47.00_408bffe9.jpeg',
    date: '28 Nov 2026',
    dateTag: '28 Nov 2026',
    highlightPhrase: 'Exact waisa hi mila jaisa socha tha!',
    comment: 'Customized pastel cake jaisa socha tha, exact waisa hi mila. Taste bhi amazing aur looks mein bhi stunning!',
    itemMentioned: 'Pastel Floral Celebration Cake',
    imageAlt: 'Anjali baby shower designer cake',
    badge: 'Verified Buyer',
    occasionTag: 'Baby Shower',
    category: 'custom-designer',
  },
  {
    id: 'rev-4',
    customerName: 'Karan Shah',
    occasion: 'Diwali Gathering',
    rating: 5,
    reviewText: 'Artisan cookies (Ajwain & Ragi butter) tea time ke liye perfect the. Crisp, buttery aur healthy options bhi hain.',
    hinglishHighlight: 'Tea time ke liye perfect cookies!',
    cakeName: 'Artisan Butter & Ajwain Cookies Pack',
    image: '/images/download__1__33133623.jpg',
    date: '15 Nov 2026',
    dateTag: '15 Nov 2026',
    highlightPhrase: 'Tea time ke liye perfect cookies!',
    comment: 'Artisan cookies (Ajwain & Ragi butter) tea time ke liye perfect the. Crisp, buttery aur healthy options bhi hain.',
    itemMentioned: 'Artisan Butter & Ajwain Cookies Pack',
    imageAlt: 'Karan cookies tea pack',
    badge: 'Verified Buyer',
    occasionTag: 'Diwali Gathering',
    category: 'cookies-tea',
  },
  {
    id: 'rev-5',
    customerName: 'Neha Desai',
    occasion: 'Family Celebration',
    rating: 5,
    reviewText: 'Royal Rasmalai fusion cake sabhi ko bahut pasand aaya! Saffron aur pistachio ka authentic taste tha.',
    hinglishHighlight: 'Saffron aur pistachio ka authentic taste!',
    cakeName: 'Royal Rasmalai Fusion Cake',
    image: '/images/WhatsApp_Image_2026-12-07_at_18.47.03_820aeff1.jpeg',
    date: '10 Nov 2026',
    dateTag: '10 Nov 2026',
    highlightPhrase: 'Saffron aur pistachio ka authentic taste!',
    comment: 'Royal Rasmalai fusion cake sabhi ko bahut pasand aaya! Saffron aur pistachio ka authentic taste tha.',
    itemMentioned: 'Royal Rasmalai Fusion Cake',
    imageAlt: 'Neha rasmalai fusion cake',
    badge: 'Verified Buyer',
    occasionTag: 'Family Celebration',
    category: 'signature-fusion',
  },
];
