/* AZM explicit allowlist matcher. No substring matching: URL parsing, host
 * boundary checks, protocol/port matching, and path-segment boundaries only. */
(function (root) {
  'use strict';

  function parseWebUrl(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return null;
    try {
      const value = raw.trim();
      const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`);
      if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return null;
      if (!u.hostname || u.hostname.endsWith('.')) return null;
      return u;
    } catch (_) { return null; }
  }

  function parseRule(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return null;
    let value = raw.trim();
    let wildcard = false;
    value = value.replace(/^(https?:\/\/)?\*\./i, (_m, scheme) => {
      wildcard = true;
      return `${scheme || 'https://'}__azm_wildcard__.`;
    });
    const u = parseWebUrl(value);
    if (!u) return null;
    const host = u.hostname.toLowerCase().replace(/^__azm_wildcard__\./, '');
    if (!host || host.includes('__azm_wildcard__') || host.split('.').some((x) => !x || x.length > 63)) return null;
    return { protocol: u.protocol, host, port: u.port, path: trimPath(u.pathname), wildcard };
  }

  function trimPath(path) {
    const p = String(path || '/').replace(/\/{2,}/g, '/').replace(/\/+$/, '');
    return p || '/';
  }

  function hostMatches(rule, hostname) {
    const host = hostname.toLowerCase();
    if (rule.wildcard) return host !== rule.host && host.endsWith(`.${rule.host}`);
    return host === rule.host;
  }

  function isAllowed(visited, rules) {
    if (!(visited instanceof URL) || visited.username || visited.password || !Array.isArray(rules)) return false;
    for (const raw of rules) {
      const rule = parseRule(raw);
      if (!rule || visited.protocol !== rule.protocol || visited.port !== rule.port) continue;
      if (!hostMatches(rule, visited.hostname)) continue;
      const allowedPath = rule.path;
      const visitedPath = trimPath(visited.pathname);
      if (allowedPath === '/' || visitedPath === allowedPath || visitedPath.startsWith(`${allowedPath}/`)) return true;
    }
    return false;
  }

  root.AzmAllowlist = Object.freeze({ parseWebUrl, parseRule, isAllowed });
  if (typeof module !== 'undefined' && module.exports) module.exports = root.AzmAllowlist;
})(typeof self !== 'undefined' ? self : globalThis);
