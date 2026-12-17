export interface BusinessInfo {
  name: string;
  tagline: string;
  ownerName: string;
  email: string;
  phone: string;
  instagram: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  pincode: string;
  googleMapsUrl: string;
  establishedDate: string;
  mapSearchQuery: string;
  brandName: string;
  fullAddress: string;
}

export const BUSINESS_INFO: BusinessInfo = {
  name: 'RJ19 Bakes',
  tagline: 'A Taste Worth Remembering',
  ownerName: 'Khushi',
  email: 'rj19bakes@gmail.com',
  phone: '+91 6376660957',
  instagram: '@rj19_bakes',
  addressLine1: 'B201 Globcon Splendora',
  addressLine2: 'Palanpur, Surat',
  city: 'Surat',
  pincode: '395009',
  googleMapsUrl: 'https://maps.google.com/?q=B201+Globcon+Splendora+Palanpur+Surat',
  establishedDate: '27 July 2026',
  mapSearchQuery: 'B201 Globcon Splendora Palanpur Surat',
  brandName: 'RJ19 Bakes',
  fullAddress: 'B201 Globcon Splendora, Palanpur, Surat - 395009',
};
