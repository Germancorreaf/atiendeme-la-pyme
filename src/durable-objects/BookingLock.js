// src/durable-objects/BookingLock.js
// Un objeto por hora y calendario (lib/booking.js, claimSlot). Un Durable
// Object procesa sus peticiones de a una, así que "¿está libre? → apartarla"
// no se mezcla entre dos conversaciones que piden la misma hora a la vez.
// El apartado vence solo (ttlMs) por si el Worker se corta antes de liberarlo.

export class BookingLock {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    const { op, holder, ttlMs = 120000 } = await request.json();
    const now = Date.now();
    const current = await this.state.storage.get('lock');
    const active = current && current.until > now;

    if (op === 'claim') {
      if (active && current.holder !== holder) return Response.json({ ok: false });
      await this.state.storage.put('lock', { holder, until: now + ttlMs });
      return Response.json({ ok: true });
    }
    if (op === 'release') {
      if (current && current.holder === holder) await this.state.storage.delete('lock');
      return Response.json({ ok: true });
    }
    return Response.json({ error: 'op desconocida' }, { status: 400 });
  }
}
