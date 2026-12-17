/**
 * @fileoverview
 * See `types.ts` for context on these symbols.
 */

import { Symbol_for } from "@/shared/snapshot";

export const SABLECLIENTNAME = "sable client global";
export const SABLECLIENT = Symbol_for(SABLECLIENTNAME);

/**
 * Marks an error whose `stack` sable is reading for itself. The formatter
 * `shared/error.ts` installs hands raw CallSites back for one of these instead
 * of the sanitised string a page gets, which is the only way to reach them
 * once that formatter is in place - it refuses a page's attempt to replace it,
 * and would refuse ours the same way.
 *
 * `Symbol_for` rather than a module-private symbol: the reader and the
 * formatter can end up in different bundles across realms.
 */
export const RAWFRAMES = Symbol_for("sable raw frames");
