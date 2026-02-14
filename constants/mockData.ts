// In constants/mockData.ts
import { Trip } from '../components/ui/TripCard';

export const trendingDestinations = [
  {
    id: 'paris-france-1',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760c0341?q=80&w=2940&auto=format&fit=crop',
    title: 'Paris, France',
    flight: '8H Flight',
    nights: '5 Nights',
    price: '15K',
  },
  {
    id: 'dubai-uae-2',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2940&auto=format&fit=crop',
    title: 'Dubai, UAE',
    flight: '4H Flight',
    nights: '4 Nights',
    price: '12K',
  },
  {
    id: 'tokyo-japan-3',
    image: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=80&w=2940&auto=format&fit=crop',
    title: 'Tokyo, Japan',
    flight: '9H Flight',
    nights: '6 Nights',
    price: '22K',
  },
];

export const weekendGetaways = [
  {
    id: 'lonavala-1',
    image: 'https://images.unsplash.com/photo-1606460381923-79532989c729?q=80&w=2838&auto=format&fit=crop',
    title: 'Lonavala',
    cost: '8K',
  },
  {
    id: 'coorg-2',
    image: 'https://images.unsplash.com/photo-1623034931221-5f096788e367?q=80&w=2835&auto=format&fit=crop',
    title: 'Coorg',
    cost: '12K',
  },
  {
    id: 'goa-3',
    image: 'https://images.unsplash.com/photo-1584791097929-aa825fe8e1e1?q=80&w=2787&auto=format&fit=crop',
    title: 'Goa',
    cost: '5K',
  },
];

export const upcomingTrips: Trip[] = [
  { 
    id: '1', 
    month: 'DEC', 
    day: '24', 
    from: 'BOM', 
    to: 'DEL', 
    startTime: '10:00 AM', 
    duration: '2h 30m', 
    flightNo: 'AI-887', 
    status: 'CONFIRMED',
    buttonType: 'qr-dark' // 'qr-dark', 'qr-gold', 'details'
  },
  { 
    id: '2', 
    month: 'JAN', 
    day: '05', 
    from: 'DEL', 
    to: 'LHR', 
    startTime: '02:00 AM', 
    duration: '9h 30m', 
    flightNo: 'BA-142', 
    status: 'CONFIRMED',
    buttonType: 'qr-gold'
  },
  { 
    id: '3', 
    month: 'FEB', 
    day: '14', 
    from: 'LHR', 
    to: 'NYC', 
    startTime: '08:15 AM', 
    duration: '7h 55m', 
    flightNo: 'VS-003', 
    status: 'PENDING',
    buttonType: 'details'
  },
];

export const pastTrips: Trip[] = [
  { 
    id: '4', 
    month: 'MAY', 
    day: '12', 
    from: 'SFO', 
    to: 'BOM', 
    startTime: '10:00 PM', 
    duration: '19h 00m', 
    flightNo: 'UA-867', 
    status: 'COMPLETED',
    buttonType: 'details'
  },
];