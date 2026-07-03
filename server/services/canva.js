/**
 * services/canva.js
 * ---------------------------------------------------------------------------
 * Node port of CanvaService.gs's fetchCanvaThumbnail(): resolves a Canva
 * design URL to its public oEmbed thumbnail. Never throws — always resolves
 * to a { success, ... } object, matching the GAS original where every path
 * (including a malformed JSON body) is caught and turned into a result.
 * requireRole('Teacher') is enforced at the route layer, not here.
 * ---------------------------------------------------------------------------
 */

const CANVA_URL_RE = /https?:\/\/(?:www\.)?canva\.com\/design\/([A-Za-z0-9_-]+)/;

/**
 * Resolves a Canva design URL to its oEmbed thumbnail URL.
 * @param {string} inputUrl
 * @return {Promise<Object>} { success: true, thumbnailUrl } or { success: false, error }
 */
async function fetchCanvaThumbnail(inputUrl) {
  const match = String(inputUrl || '').match(CANVA_URL_RE);
  if (!match) return { success: false, error: 'Not a Canva design URL' };

  const canvaUrl = 'https://www.canva.com/design/' + match[1] + '/view';
  try {
    const resp = await fetch('https://api.canva.com/_spi/presentation/_oembed?url=' + encodeURIComponent(canvaUrl));
    const text = await resp.text();
    if (resp.status >= 200 && resp.status < 300) {
      const data = JSON.parse(text);
      if (data && data.thumbnail_url) return { success: true, thumbnailUrl: data.thumbnail_url };
    }
    return { success: false, error: 'HTTP ' + resp.status + ': ' + text.substring(0, 200) };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

module.exports = { fetchCanvaThumbnail };
