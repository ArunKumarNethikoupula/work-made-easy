import type { FaqEntry } from '@/lib/types';

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: 'how-to-book',
    order: 1,
    question: 'How do I book a service?',
    answer:
      'Browse our catalogue, open the service you need, pick a date and a time slot, enter your address and contact details, and confirm. You will see an instant on-screen confirmation summarising your booking.',
  },
  {
    id: 'availability',
    order: 2,
    question: 'When are services available?',
    answer:
      'We offer 24/7 availability. Time slots are fixed 2-hour windows covering the full day, from 00:00–02:00 through to 22:00–00:00, so you can pick whatever suits you.',
  },
  {
    id: 'pricing',
    order: 3,
    question: 'How is pricing shown?',
    answer:
      'All prices are shown in UK Pounds (£) and are indicative starting prices. The final quote may vary based on the scope of work assessed by the professional.',
  },
  {
    id: 'payment',
    order: 4,
    question: 'How do I pay?',
    answer:
      'This is a demonstration experience with mocked data, so no real payment is taken. In a live deployment you would pay securely online or after the service is completed.',
  },
  {
    id: 'reschedule-cancel',
    order: 5,
    question: 'Can I reschedule or cancel a booking?',
    answer:
      'Yes. You can request a reschedule or cancellation before your slot begins. In this demo, bookings are created with a "requested" status that a provider would confirm.',
  },
  {
    id: 'coverage',
    order: 6,
    question: 'Which areas do you cover?',
    answer:
      'For this demo the catalogue is available everywhere. A live service would confirm coverage based on the postcode you enter during booking.',
  },
  {
    id: 'professionals',
    order: 7,
    question: 'Are the professionals verified?',
    answer:
      'In a live deployment every professional is background-checked, trained and rated by customers. Ratings shown here are illustrative sample values.',
  },
  {
    id: 'account-needed',
    order: 8,
    question: 'Do I need an account to book?',
    answer:
      'No. You can book as a guest — just provide your address and contact details at checkout. No sign-up is required.',
  },
];
