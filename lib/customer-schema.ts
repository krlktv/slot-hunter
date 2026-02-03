import { z } from 'zod';

const phoneRegex = /^\d+$/;

export function capitalizeFirst(s: string): string {
  const t = s.trim();
  if (!t) return t;
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
}

export const customerSchema = z.object({
  name: z.string().min(1, 'Name is required').transform(capitalizeFirst),
  surname: z.string().min(1, 'Surname is required').transform(capitalizeFirst),
  email: z.string().min(1, 'Email is required').pipe(z.email('Invalid email')),
  phone: z
    .string()
    .min(1, 'Phone is required')
    .regex(phoneRegex, 'Digits only, no + sign')
    .min(9, 'Phone number too short')
    .max(15, 'Phone number too long'),
  externalId: z.string().min(1, 'Passport series and number are required'),
});

export type Customer = z.infer<typeof customerSchema>;

export type SavedCustomer = Customer & { id: string; savedAt: number };

const STORAGE_KEY = 'slot-hunter-customers';

export function getSavedCustomers(): SavedCustomer[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomer(customer: Customer): SavedCustomer {
  const saved: SavedCustomer = {
    name: customer.name,
    surname: customer.surname,
    email: customer.email,
    phone: customer.phone,
    externalId: customer.externalId,
    id: crypto.randomUUID(),
    savedAt: Date.now(),
  };
  const list = getSavedCustomers();
  list.unshift(saved);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return saved;
}

export function deleteSavedCustomer(id: string): void {
  const list = getSavedCustomers().filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}
