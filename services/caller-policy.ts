/*
 * Who may call the service's privileged methods.
 *
 * The service runs as root, and its exec, spawn, install, setConfiguration
 * and similar methods used to answer any caller on the luna bus. Here they
 * answer only:
 *   - the channel's own app;
 *   - Debloat-TV's app, whose launch runs its installer through exec;
 *   - an id listed in ALLOWED_CALLERS_FILE (one per line, root-writable only),
 *     where "*" restores the old behaviour of answering everyone;
 *   - for elevateService only, an app asking to elevate its own service,
 *     so homebrew apps that elevate themselves keep working.
 *
 * A refusal names the caller's id, so it can be added to the file over SSH.
 */
import fs from 'fs';

export const ALLOWED_CALLERS_FILE = '/var/lib/webosbrew/allowed-callers';

/* Apps trusted without being listed: Debloat-TV's .ipk, offered in the channel's
   own catalog, installs its server by running payload/install.sh through exec. */
export const TRUSTED_APP_IDS: string[] = ['io.github.edocsil90.debloat-tv'];

interface Ls2Identity {
  applicationID?: () => string;
  senderServiceName?: () => string;
}

/** The ids a luna message carries for its sender: app id first, then service name. */
export function callerIds(ls2Message: unknown): string[] {
  const ids: string[] = [];
  if (!ls2Message || typeof ls2Message !== 'object') return ids;
  const msg = ls2Message as Ls2Identity;
  for (const getter of [msg.applicationID, msg.senderServiceName]) {
    if (typeof getter !== 'function') continue;
    try {
      const id = getter.call(msg);
      if (typeof id === 'string' && id !== '' && !ids.includes(id)) ids.push(id);
    } catch {
      // A message from the remote adapter has no sender to ask.
    }
  }
  return ids;
}

/** The allowlist file's ids; empty when the file is missing or unreadable. */
export function readAllowedCallers(file: string = ALLOWED_CALLERS_FILE): string[] {
  let text = '';
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    return [];
  }
  return text
    .split('\n')
    .map((line) => line.replace(/#.*$/, '').trim())
    .filter((line) => line !== '');
}

/*
 * A web app's calls may carry its id with a process suffix
 * ("org.webosbrew.hbchannel-1234"), so an id also matches with "-<digits>".
 */
function idMatches(callerId: string, allowedId: string): boolean {
  if (callerId === allowedId) return true;
  return callerId.indexOf(allowedId + '-') === 0 && /^\d+$/.test(callerId.slice(allowedId.length + 1));
}

export function isAllowedCaller(ids: string[], ownAppId: string, allowed: string[]): boolean {
  if (allowed.includes('*')) return true;
  const trusted = [ownAppId].concat(TRUSTED_APP_IDS, allowed);
  return ids.some((id) => trusted.some((allowedId) => idMatches(id, allowedId)));
}

/*
 * A webOS app or service id: letters, digits, dots, plus and minus, not
 * starting or ending with a dot and with no empty part. elevate-service builds
 * file paths from it, so "../" in one would write outside luna's directories.
 */
export function isValidPackageId(id: unknown): id is string {
  return typeof id === 'string' && id.length <= 255 && /^[A-Za-z0-9+-]+(\.[A-Za-z0-9+-]+)*$/.test(id);
}

/** Whether a caller asks to elevate a service of its own app ("<appId>" or "<appId>.<anything>"). */
export function isOwnService(ids: string[], serviceId: string): boolean {
  if (!isValidPackageId(serviceId)) return false;
  return ids.some((id) => {
    const appId = id.replace(/-\d+$/, '');
    return appId !== '' && (serviceId === appId || serviceId.indexOf(appId + '.') === 0);
  });
}

export function refusalText(ids: string[], file: string = ALLOWED_CALLERS_FILE): string {
  const who = ids.length ? ids.join(', ') : 'an unidentified caller';
  return `not allowed for ${who}; to allow it, add its id to ${file} on the TV`;
}
