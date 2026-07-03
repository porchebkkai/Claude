/**
 * CanvaService.gs
 * ---------------------------------------------------------------------------
 * Fetches a Canva design's thumbnail via Canva's active oEmbed SPI endpoint.
 * The legacy `www.canva.com/_oembed` endpoint was retired in mid-2024.
 * ---------------------------------------------------------------------------
 */

/**
 * Resolves the thumbnail image URL for a Canva design link.
 * @param {string} inputUrl A Canva design URL in any share/edit/view format.
 * @return {Object} { success: true, thumbnailUrl } or { success: false, error }.
 */
function fetchCanvaThumbnail(inputUrl) {
  requireRole('Teacher');

  var match = String(inputUrl || '').match(/https?:\/\/(?:www\.)?canva\.com\/design\/([A-Za-z0-9_-]+)/);
  if (!match) return { success: false, error: 'Not a Canva design URL' };

  var canvaUrl = 'https://www.canva.com/design/' + match[1] + '/view';
  try {
    var resp = UrlFetchApp.fetch(
      'https://api.canva.com/_spi/presentation/_oembed?url=' + encodeURIComponent(canvaUrl),
      { muteHttpExceptions: true }
    );
    var code = resp.getResponseCode();
    if (code >= 200 && code < 300) {
      var data = JSON.parse(resp.getContentText());
      if (data && data.thumbnail_url) return { success: true, thumbnailUrl: data.thumbnail_url };
    }
    return { success: false, error: 'HTTP ' + code + ': ' + resp.getContentText().substring(0, 200) };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
