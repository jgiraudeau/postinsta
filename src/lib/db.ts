import * as sheets from './sheets';
import type { Client, ClientProfile, CalendarEntry } from '@/types';

// === Database Layer (Exclusively using Google Sheets) ===

export async function getClients(userId?: string): Promise<Client[]> {
  return sheets.getClients(userId);
}

export async function getClientById(id: string): Promise<Client | null> {
  return sheets.getClientById(id);
}

export async function updateClient(id: string, updates: Partial<Client>): Promise<void> {
  return sheets.updateClientById(id, updates);
}

export async function getClientByToken(token: string): Promise<Client | null> {
  return sheets.getClientByToken(token);
}

export async function addClient(client: Client): Promise<void> {
  // 1. Force the database source to Google Sheets
  client.source = 'sheets';
  
  // 2. Generate the clean slug and update client.sheetId so all future queries use the slugged tab name
  const clientSlug = sheets.slug(client.name);
  client.sheetId = clientSlug;

  // 3. Add to the Master Registry (Sheets)
  await sheets.addClient(client);

  // 4. Initialize the client-specific tabs (Profil_{slug} & Cal_{slug})
  await sheets.createClientTabs(client.name);
}

export async function readProfile(client: Client): Promise<ClientProfile> {
  // Use client.sheetId (which contains the slug) or fall back to the slugged name
  return sheets.readProfile(client.sheetId || sheets.slug(client.name));
}

export async function writeProfile(client: Client, profile: ClientProfile): Promise<void> {
  return sheets.writeProfile(client.sheetId || sheets.slug(client.name), profile);
}

export async function readCalendar(client: Client): Promise<CalendarEntry[]> {
  return sheets.readCalendar(client.sheetId || sheets.slug(client.name));
}

export async function writeCalendar(client: Client, entries: CalendarEntry[]): Promise<void> {
  return sheets.writeCalendar(client.sheetId || sheets.slug(client.name), entries);
}

export async function deleteDraftEntries(client: Client, startDate: string, endDate: string): Promise<void> {
  return sheets.deleteDraftEntries(client.sheetId || sheets.slug(client.name), startDate, endDate);
}

export async function updateEntry(client: Client, row: number, data: Partial<CalendarEntry>): Promise<void> {
  return sheets.updateEntry(client.sheetId || sheets.slug(client.name), row, data);
}

export async function canAccessClient(clientId: string, userId: string, isAdmin: boolean): Promise<boolean> {
  return sheets.canAccessClient(clientId, userId, isAdmin);
}
