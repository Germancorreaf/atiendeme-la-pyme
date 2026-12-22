// Los tests no esperan las pausas de "escribiendo…" (lib/chatPacing.js).
import { pacing } from '../src/lib/chatPacing.js';

pacing.disabled = true;
