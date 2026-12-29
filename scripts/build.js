'use strict';

var fs = require('fs');
var path = require('path');
var pages = require('../src/templates/pages');

var ROOT_DIR = path.resolve(__dirname, '..');
var DIST_DIR = path.join(ROOT_DIR, 'dist');
var CONFIG_PATH = path.join(ROOT_DIR, 'src', 'data', 'site-config.json');
var CSS_PATH = path.join(ROOT_DIR, 'src', 'assets', 'css', 'styles.css');
var JS_SRC_DIR = path.join(ROOT_DIR, 'src', 'assets', 'js');
var IMAGES_SRC_DIR = path.join(ROOT_DIR, 'images');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function copyDirectory(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  ensureDir(destDir);
  var entries = fs.readdirSync(srcDir, { withFileTypes: true });
  entries.forEach(function (entry) {
    var srcPath = path.join(srcDir, entry.name);
    var destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  });
}

function writePage(routePath, htmlContent) {
  var cleanRoute = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
  var targetFile;
  if (!cleanRoute) {
    targetFile = path.join(DIST_DIR, 'index.html');
  } else if (cleanRoute.endsWith('.html')) {
    targetFile = path.join(DIST_DIR, cleanRoute);
  } else {
    targetFile = path.join(DIST_DIR, cleanRoute, 'index.html');
  }
  ensureDir(path.dirname(targetFile));
  fs.writeFileSync(targetFile, htmlContent, 'utf8');
}

function findExistingImage(requestedFile) {
  if (!fs.existsSync(IMAGES_SRC_DIR)) return '';
  var direct = path.join(IMAGES_SRC_DIR, requestedFile);
  if (fs.existsSync(direct)) return requestedFile;

  var baseName = requestedFile.replace(/\.[^.]+$/, '');
  var extensions = ['.webp', '.jpg', '.jpeg', '.png'];
  for (var i = 0; i < extensions.length; i++) {
    var candidate = baseName + extensions[i];
    if (fs.existsSync(path.join(IMAGES_SRC_DIR, candidate))) {
      return candidate;
    }
  }
  return '';
}

function createArchitecturalSvg(slug, label, variantIndex) {
  var palettes = {
    'foam-decor': ['#22201e', '#9a5032', '#e7d5c8'],
    'wood-alternative': ['#2b211a', '#8c583a', '#e3c9b3'],
    'marble-alternative': ['#242629', '#7f6958', '#ece9e4'],
    'gypsum-board': ['#1e2022', '#9a5032', '#f3ede6'],
    'wallpaper': ['#252220', '#8f523a', '#ebe1d8'],
    'interior-painting': ['#22201e', '#9a5032', '#f7f3ee'],
    'exterior-painting': ['#282421', '#8a4c32', '#e8dfd5'],
    'building-renovation': ['#1b1a18', '#9a5032', '#e6ded4']
  };
  var pal = palettes[slug] || ['#22201e', '#9a5032', '#f7f3ee'];
  var bg = pal[0];
  var accent = pal[1];
  var light = pal[2];
  var shift = variantIndex * 28;

  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500" role="img" aria-label="' +
    label.replace(/"/g, '') +
    '">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="' + bg + '"/>' +
    '<stop offset="100%" stop-color="#151412"/>' +
    '</linearGradient></defs>' +
    '<rect width="800" height="500" fill="url(#g)"/>' +
    '<g opacity="0.22" stroke="' + light + '" stroke-width="2" fill="none">' +
    '<rect x="' + (48 + shift) + '" y="48" width="220" height="404"/>' +
    '<rect x="' + (292 + shift) + '" y="48" width="220" height="404"/>' +
    '<rect x="536" y="48" width="216" height="404"/>' +
    '</g>' +
    '<rect x="64" y="346" width="672" height="90" fill="rgba(21,20,18,0.82)" stroke="' + accent + '" stroke-width="3"/>' +
    '<rect x="688" y="346" width="48" height="90" fill="' + accent + '"/>' +
    '<text x="668" y="388" fill="#ffffff" font-family="Tahoma, Arial, sans-serif" font-size="28" font-weight="bold" text-anchor="end">' +
    label.replace(/&/g, '&amp;').replace(/</g, '&lt;') +
    '</text>' +
    '<text x="668" y="420" fill="' + light + '" font-family="Tahoma, Arial, sans-serif" font-size="18" text-anchor="end">فني ديكورات جدة • 0594918803</text>' +
    '</svg>'
  );
}

function createBrandLogoSvg() {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">' +
    '<rect width="160" height="160" fill="#22201e"/>' +
    '<rect x="10" y="10" width="140" height="140" fill="none" stroke="#9a5032" stroke-width="6"/>' +
    '<path d="M40 112 V48 H120 V66 H62 V76 H106 V92 H62 V112 Z" fill="#f7f3ee"/>' +
    '<rect x="102" y="96" width="20" height="16" fill="#b86b4b"/>' +
    '</svg>'
  );
}

function resolveSiteImages(config) {
  var distImagesDir = path.join(DIST_DIR, 'images');
  ensureDir(distImagesDir);

  var resolved = {};
  var missingRealFiles = [];

  // Logo resolution
  var foundLogo = findExistingImage(config.site.logo);
  if (foundLogo) {
    resolved[config.site.logo] = '/images/' + encodeURI(foundLogo);
  } else {
    var svgLogoName = 'brand-logo.svg';
    fs.writeFileSync(path.join(distImagesDir, svgLogoName), createBrandLogoSvg(), 'utf8');
    resolved[config.site.logo] = '/images/' + svgLogoName;
    missingRealFiles.push('images/' + config.site.logo);
  }

  // Services & gallery images resolution
  config.services.forEach(function (srv) {
    var allCandidates = [{ file: srv.heroImage, alt: srv.title }].concat(
      [{ file: srv.cardImage, alt: srv.title }],
      srv.images
    );

    allCandidates.forEach(function (item, idx) {
      if (resolved[item.file]) return;
      var found = findExistingImage(item.file);
      if (found) {
        resolved[item.file] = '/images/' + encodeURI(found);
      } else {
        var svgFileName = 'art-' + srv.slug + '-' + idx + '.svg';
        fs.writeFileSync(
          path.join(distImagesDir, svgFileName),
          createArchitecturalSvg(srv.slug, item.alt || srv.title, idx % 3),
          'utf8'
        );
        resolved[item.file] = '/images/' + svgFileName;
        missingRealFiles.push('images/' + item.file);
      }
    });
  });

  if (missingRealFiles.length > 0) {
    console.warn(
      '[INFO] Real photos not yet placed in images/ (' +
        missingRealFiles.length +
        ' files). Generated clean architectural SVG fallbacks for zero broken images. Replace by adding:\n  - ' +
        missingRealFiles.join('\n  - ')
    );
  }

  return resolved;
}

function build() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error('Missing site-config.json at ' + CONFIG_PATH);
  }

  var config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  var rawCss = fs.readFileSync(CSS_PATH, 'utf8');
  var inlinedCss = minifyCss(rawCss);

  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
  }
  ensureDir(DIST_DIR);

  // Copy JS assets
  copyDirectory(JS_SRC_DIR, path.join(DIST_DIR, 'assets', 'js'));

  // Copy real images if present
  if (fs.existsSync(IMAGES_SRC_DIR)) {
    copyDirectory(IMAGES_SRC_DIR, path.join(DIST_DIR, 'images'));
  }

  // Resolve real images or create local SVG fallbacks
  config._resolvedImages = resolveSiteImages(config);

  // OG Image copy (must be JPEG/PNG for WhatsApp preview)
  var ogCandidates = [
    path.join(ROOT_DIR, config.site.ogImageSource),
    path.join(IMAGES_SRC_DIR, config.site.ogImageSource),
    path.join(ROOT_DIR, 'og-image.jpg'),
    path.join(IMAGES_SRC_DIR, 'og-image.jpg'),
    path.join(ROOT_DIR, 'og-image.png'),
    path.join(IMAGES_SRC_DIR, 'og-image.png')
  ];
  var foundOgSource = '';
  for (var i = 0; i < ogCandidates.length; i++) {
    if (fs.existsSync(ogCandidates[i])) {
      foundOgSource = ogCandidates[i];
      break;
    }
  }

  if (foundOgSource) {
    fs.copyFileSync(foundOgSource, path.join(DIST_DIR, config.site.ogImagePublicPath.replace(/^\/+/, '')));
  } else {
    console.warn(
      '[WARN] WhatsApp OG image (og-image.jpeg or og-image.png) was NOT found in root or images/. Add a real JPG/PNG image for rich WhatsApp link previews.'
    );
  }

  // Build HTML Pages
  var indexableRoutes = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/gallery/', priority: '0.8', changefreq: 'weekly' },
    { path: '/about/', priority: '0.7', changefreq: 'monthly' },
    { path: '/contact/', priority: '0.9', changefreq: 'monthly' },
    { path: '/faq/', priority: '0.7', changefreq: 'monthly' },
    { path: '/privacy-policy/', priority: '0.4', changefreq: 'yearly' },
    { path: '/terms/', priority: '0.4', changefreq: 'yearly' },
    { path: '/sitemap/', priority: '0.5', changefreq: 'monthly' }
  ];

  writePage('/', pages.renderHomePage(config, inlinedCss));
  writePage('/gallery/', pages.renderGalleryPage(config, inlinedCss));
  writePage('/about/', pages.renderAboutPage(config, inlinedCss));
  writePage('/contact/', pages.renderContactPage(config, inlinedCss));
  writePage('/faq/', pages.renderFaqPage(config, inlinedCss));
  writePage('/privacy-policy/', pages.renderPrivacyPage(config, inlinedCss));
  writePage('/terms/', pages.renderTermsPage(config, inlinedCss));
  writePage('/sitemap/', pages.renderSitemapPage(config, inlinedCss));

  config.services.forEach(function (srv) {
    var route = '/' + srv.slug + '/';
    writePage(route, pages.renderServicePage(config, srv, inlinedCss));
    indexableRoutes.push({ path: route, priority: '0.9', changefreq: 'weekly' });
  });

  writePage('/404.html', pages.render404Page(config, inlinedCss));

  // Generate sitemap.xml
  var baseDomain = String(config.site.domain || '').replace(/\/+$/, '');
  var today = new Date().toISOString().split('T')[0];
  var sitemapXml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    indexableRoutes
      .map(function (item) {
        return (
          '  <url>\n' +
          '    <loc>' + baseDomain + item.path + '</loc>\n' +
          '    <lastmod>' + today + '</lastmod>\n' +
          '    <changefreq>' + item.changefreq + '</changefreq>\n' +
          '    <priority>' + item.priority + '</priority>\n' +
          '  </url>'
        );
      })
      .join('\n') +
    '\n</urlset>\n';
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // Generate robots.txt
  var robotsTxt =
    'User-agent: *\n' +
    'Allow: /\n\n' +
    'Sitemap: ' + baseDomain + '/sitemap.xml\n';
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  // Generate _redirects
  var redirectsLines = [
    '/index.html / 301',
    '/gallery.html /gallery/ 301',
    '/about.html /about/ 301',
    '/contact.html /contact/ 301',
    '/faq.html /faq/ 301',
    '/privacy-policy.html /privacy-policy/ 301',
    '/terms.html /terms/ 301',
    '/sitemap.html /sitemap/ 301'
  ];
  config.services.forEach(function (srv) {
    redirectsLines.push('/' + srv.slug + '.html /' + srv.slug + '/ 301');
  });
  fs.writeFileSync(path.join(DIST_DIR, '_redirects'), redirectsLines.join('\n') + '\n', 'utf8');

  // Generate _headers
  var headersContent =
    '/images/*\n' +
    '  Cache-Control: public, max-age=31536000, immutable\n\n' +
    '/assets/*\n' +
    '  Cache-Control: public, max-age=31536000, immutable\n\n' +
    '/og-image.jpeg\n' +
    '  Cache-Control: public, max-age=604800\n\n' +
    '/*\n' +
    '  X-Content-Type-Options: nosniff\n' +
    '  Referrer-Policy: strict-origin-when-cross-origin\n' +
    '  X-Frame-Options: SAMEORIGIN\n';
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headersContent, 'utf8');

  console.log('[BUILD] Successfully generated ' + (indexableRoutes.length + 1) + ' HTML pages + SEO/CDN files in dist/');
}

build();
