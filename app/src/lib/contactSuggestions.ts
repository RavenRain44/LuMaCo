type CalendarEvent = {
  attendees: { email: string; name: string | null; response?: string | null }[] | null;
};

export function suggestContacts(events: CalendarEvent[], excluded: (string | null | undefined)[]) {
  const known = new Set(excluded.map(email => email?.trim().toLowerCase()));
  const candidates = new Map<string, { email: string; name: string; count: number }>();
  // Events arrive newest first. Keep the most recent available display name.
  for (const event of events) {
    const seen = new Set<string>();
    for (const person of event.attendees ?? []) {
      const email = person.email?.trim().toLowerCase();
      if (!email || known.has(email) || person.response === 'declined' ||
          !/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(email) ||
          /^(?:no[._-]?reply|do[._-]?not[._-]?reply|mailer-daemon)@/.test(email)) continue;
      const entry = candidates.get(email) ?? { email, name: '', count: 0 };
      if (!seen.has(email)) entry.count++;
      seen.add(email);
      const name = person.name?.trim();
      if (name && name.toLowerCase() !== email) entry.name ||= name;
      candidates.set(email, entry);
    }
  }
  // Stable sort keeps the most recently encountered people first on ties.
  return [...candidates.values()].sort((a, b) => b.count - a.count);
}
