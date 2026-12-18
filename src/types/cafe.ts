export interface CafeTip {
  id: string;
  text: string;
  author: string;
  agreeCount: number;
  createdAt: string;
  relativeDate: string;
  isLocal?: boolean;
  localRating?: number;
}

export interface Cafe {
  id: string;
  name: string;
  lat: number;
  lng: number;
  distance: number;
  address: string;
  rating5: number | null;
  price: number | null;
  isHighPrice: boolean;
  isSpecialty: boolean;
  categories: string[];
  photoUrl?: string;
  tips: CafeTip[];
  source: 'foursquare' | 'overpass';
}

export interface CafesApiResponse {
  source: 'foursquare' | 'overpass';
  cafes: Cafe[];
  fallbackReason?: string;
}

export interface UserCoordinates {
  lat: number;
  lng: number;
}
