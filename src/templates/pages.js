'use strict';

var partials = require('./partials');
var escapeHtml = partials.escapeHtml;
var imgUrl = partials.imgUrl;
var buildWhatsappUrl = partials.buildWhatsappUrl;
var ICONS = partials.ICONS;

function makeBreadcrumbSchema(config, items) {
  var base = String(config.site.domain || '').replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(function (item, idx) {
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: base + item.path
      };
    })
  };
}

function makeFaqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(function (faq) {
      return {
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a
        }
      };
    })
  };
}

function renderBreadcrumbsHtml(items) {
  return (
    '<nav class="breadcrumbs" aria-label="مسار التنقل">\n' +
    items
      .map(function (item, index) {
        if (index === items.length - 1) {
          return '<span aria-current="page">' + escapeHtml(item.name) + '</span>';
        }
        return '<a href="' + escapeHtml(item.path) + '">' + escapeHtml(item.name) + '</a> <span aria-hidden="true">/</span>';
      })
      .join(' ') +
    '\n</nav>'
  );
}

function renderFeaturesGrid(features) {
  return (
    '<div class="features-grid">\n' +
    features
      .map(function (feat) {
        return (
          '<article class="feature-card">\n' +
          '  <div class="feature-icon">' + ICONS.shield + '</div>\n' +
          '  <div>\n' +
          '    <h3 class="feature-title">' + escapeHtml(feat.title) + '</h3>\n' +
          '    <p class="feature-desc">' + escapeHtml(feat.description) + '</p>\n' +
          '  </div>\n' +
          '</article>'
        );
      })
      .join('\n') +
    '\n</div>'
  );
}

function renderTestimonialsGrid(testimonials) {
  return (
    '<div class="testimonials-grid">\n' +
    testimonials
      .map(function (t) {
        return (
          '<article class="testimonial-card">\n' +
          '  <p class="testimonial-quote">“' + escapeHtml(t.quote) + '”</p>\n' +
          '  <div class="testimonial-author">\n' +
          '    <span class="testimonial-name">' + escapeHtml(t.name) + '</span>\n' +
          '    <span class="testimonial-area">' + escapeHtml(t.area) + '</span>\n' +
          '  </div>\n' +
          '</article>'
        );
      })
      .join('\n') +
    '\n</div>'
  );
}

function renderFaqList(faqs) {
  return (
    '<div class="faq-list">\n' +
    faqs
      .map(function (faq, idx) {
        var openClass = idx === 0 ? ' is-open' : '';
        var expanded = idx === 0 ? 'true' : 'false';
        return (
          '<article class="faq-item' + openClass + '">\n' +
          '  <button type="button" class="faq-question" data-faq-btn aria-expanded="' + expanded + '">\n' +
          '    <span>' + escapeHtml(faq.q) + '</span>\n' +
          '    <span class="faq-chevron">' + ICONS.chevronDown + '</span>\n' +
          '  </button>\n' +
          '  <div class="faq-answer">' + escapeHtml(faq.a) + '</div>\n' +
          '</article>'
        );
      })
      .join('\n') +
    '\n</div>'
  );
}

function renderHomePage(config, inlinedCss) {
  var heroBg = imgUrl(config.services[0].heroImage, config);
  var waUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + config.site.specialty
  );

  var servicesHtml = config.services
    .map(function (srv) {
      return partials.renderServiceCard(config, srv);
    })
    .join('\n');

  var featuredGalleryHtml = config.services
    .map(function (srv) {
      var img = srv.images[0];
      var url = imgUrl(img.file, config);
      return (
        '<article class="gallery-item">\n' +
        '  <button type="button" class="gallery-item-btn" data-lightbox-src="' + escapeHtml(url) + '" data-lightbox-alt="' + escapeHtml(img.alt) + '" aria-label="عرض ' + escapeHtml(img.alt) + '">\n' +
        '    <img src="' + escapeHtml(url) + '" alt="' + escapeHtml(img.alt) + '" width="480" height="360" loading="lazy" decoding="async" />\n' +
        '  </button>\n' +
        '  <div class="gallery-caption">' + escapeHtml(srv.shortTitle) + '</div>\n' +
        '</article>'
      );
    })
    .join('\n');

  var areasHtml = config.site.areasList
    .map(function (area) {
      return '<span class="area-pill">' + ICONS.mapPin + '<span>' + escapeHtml(area) + '</span></span>';
    })
    .join('\n');

  var content =
    '<section class="hero-section" style="background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    <div class="hero-badge">' + ICONS.shield + '<span>' + escapeHtml(config.site.promoText) + '</span></div>\n' +
    '    <h1 class="hero-title">' + escapeHtml(config.site.shortName) + ' — إبداع واحترافية في الدهانات والديكورات</h1>\n' +
    '    <p class="hero-subtitle">' + escapeHtml(config.site.description) + '</p>\n' +
    '    <div class="hero-cta-row">\n' +
    '      <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-terracotta">' + ICONS.phone + '<span>اتصل بنا الآن ' + escapeHtml(config.contact.phoneDisplay) + '</span></a>\n' +
    '      <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' + ICONS.whatsapp + '<span>طلب الخدمة واتساب</span></a>\n' +
    '    </div>\n' +
    '    <div class="hero-trust-pills">\n' +
    '      <span class="trust-pill">' + ICONS.check + '<span>دهانات جوتن والجزيرة وهمبل</span></span>\n' +
    '      <span class="trust-pill">' + ICONS.check + '<span>ضمان سنتين ضد التقشير</span></span>\n' +
    '      <span class="trust-pill">' + ICONS.check + '<span>ديكورات بديل خشب ورخام وفوم</span></span>\n' +
    '      <span class="trust-pill">' + ICONS.check + '<span>متواجدون 24 ساعة في جدة</span></span>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="form-band" aria-label="طلب خدمة سريع">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderWhatsappForm({ config: config, formId: 'hero-wa-form', horizontal: true }) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section" id="services">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">خدمات فني ديكورات جدة</span>\n' +
    '      <h2 class="section-title">الدقة والإتقان في التفاصيل هي أساس نجاحنا</h2>\n' +
    '      <p class="section-subtitle">ديكورات تناسب جميع الأذواق وبأسعار تنافسية في جميع أحياء جدة.</p>\n' +
    '    </div>\n' +
    '    <div class="cards-grid">\n' +
    '      ' + servicesHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-stone" id="features">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">مميزات فني ديكورات جدة</span>\n' +
    '      <h2 class="section-title">لماذا يعتمد عملاؤنا في جدة على خدماتنا؟</h2>\n' +
    '      <p class="section-subtitle">ندرك أن الديكور انعكاس لذوقك الشخصي، لذا نعمل على تحقيق رؤيتك بأعلى جودة.</p>\n' +
    '    </div>\n' +
    '    ' + renderFeaturesGrid(config.features) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section" id="recent-works">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">جديد أعمالنا</span>\n' +
    '      <h2 class="section-title">جودة فائقة في كل التفاصيل — تصفح نماذج من أعمالنا</h2>\n' +
    '      <p class="section-subtitle">أمثلة حية لمشاريع الدهانات والديكورات والترميم في جدة.</p>\n' +
    '    </div>\n' +
    '    <div class="gallery-grid">\n' +
    '      ' + featuredGalleryHtml + '\n' +
    '    </div>\n' +
    '    <div style="text-align:center;margin-top:24px;">\n' +
    '      <a href="/gallery/" class="btn btn-primary">تصفح المزيد من الأعمال</a>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-stone" id="testimonials">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">شهادات شكر وتقدير من عملائنا</span>\n' +
    '      <h2 class="section-title">ثقة عملائنا في جدة هي شهادة نجاحنا</h2>\n' +
    '    </div>\n' +
    '    ' + renderTestimonialsGrid(config.testimonials) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-dark">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header" style="margin-bottom:18px;">\n' +
    '      <span class="section-kicker">نحن في انتظار اتصالك</span>\n' +
    '      <h2 class="section-title">نخدم جميع أحياء ' + escapeHtml(config.site.city) + ' طوال أيام الأسبوع</h2>\n' +
    '      <p class="section-subtitle">' + escapeHtml(config.site.workingHours) + '</p>\n' +
    '    </div>\n' +
    '    <div class="areas-wrap">\n' +
    '      ' + areasHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-stone">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">الأسئلة الشائعة</span>\n' +
    '      <h2 class="section-title">إجابات سريعة حول خدماتنا في جدة</h2>\n' +
    '    </div>\n' +
    '    ' + renderFaqList(config.faqs) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, config.site.promoText, 'تواصل معنا اليوم لتحويل مساحتك إلى مكان ينطق بالجمال والإبداع في جدة.') + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: config.site.businessName,
    description: config.site.description,
    canonicalPath: '/',
    activePath: '/',
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeFaqSchema(config.faqs)],
    content: content
  });
}

function renderServicePage(config, service, inlinedCss) {
  var heroBg = imgUrl(service.heroImage, config);
  var pagePath = '/' + service.slug + '/';
  var waUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + service.title
  );

  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: service.shortTitle, path: pagePath }
  ];

  var detailsHtml = service.details
    .map(function (line) {
      return '<li><span class="check-list-icon">' + ICONS.check + '</span><span>' + escapeHtml(line) + '</span></li>';
    })
    .join('\n');

  var deliverablesHtml = service.deliverables
    .map(function (tag) {
      return '<span class="tag-chip">' + escapeHtml(tag) + '</span>';
    })
    .join('');

  var serviceGalleryHtml = service.images
    .map(function (img) {
      var url = imgUrl(img.file, config);
      return (
        '<article class="gallery-item">\n' +
        '  <button type="button" class="gallery-item-btn" data-lightbox-src="' + escapeHtml(url) + '" data-lightbox-alt="' + escapeHtml(img.alt) + '" aria-label="عرض ' + escapeHtml(img.alt) + '">\n' +
        '    <img src="' + escapeHtml(url) + '" alt="' + escapeHtml(img.alt) + '" width="480" height="360" loading="lazy" decoding="async" />\n' +
        '  </button>\n' +
        '  <div class="gallery-caption">' + escapeHtml(img.alt) + '</div>\n' +
        '</article>'
      );
    })
    .join('\n');

  var otherServicesHtml = config.services
    .filter(function (s) {
      return s.slug !== service.slug;
    })
    .slice(0, 4)
    .map(function (s) {
      return partials.renderServiceCard(config, s);
    })
    .join('\n');

  var serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.seoDescription,
    provider: {
      '@type': 'HomeAndConstructionBusiness',
      name: config.site.shortName,
      telephone: '+966' + String(config.contact.phoneTel).replace(/^0/, '')
    },
    areaServed: {
      '@type': 'City',
      name: config.site.city
    }
  };

  var content =
    '<section class="hero-section" style="background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <div class="hero-badge">' + ICONS.shield + '<span>' + escapeHtml(service.heroBadge) + '</span></div>\n' +
    '    <h1 class="hero-title">' + escapeHtml(service.heroTitle) + '</h1>\n' +
    '    <p class="hero-subtitle">' + escapeHtml(service.heroSubtitle) + '</p>\n' +
    '    <div class="hero-cta-row">\n' +
    '      <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-terracotta">' + ICONS.phone + '<span>اتصل الآن ' + escapeHtml(config.contact.phoneDisplay) + '</span></a>\n' +
    '      <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' + ICONS.whatsapp + '<span>اطلب الخدمة واتساب</span></a>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="form-band">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderWhatsappForm({ config: config, defaultService: service.title, formId: 'service-wa-form', horizontal: true, title: 'اطلب عرض سعر وخصم أول طلب لخدمة ' + service.shortTitle }) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="content-box">\n' +
    '      <span class="section-kicker">تفاصيل الخدمة</span>\n' +
    '      <h2 class="section-title" style="margin-bottom:14px;">ما الذي نقدمه في ' + escapeHtml(service.title) + '؟</h2>\n' +
    '      <ul class="check-list" style="margin-bottom:18px;">\n' +
    '        ' + detailsHtml + '\n' +
    '      </ul>\n' +
    '      <div class="service-card-tags" style="margin-bottom:0;">' + deliverablesHtml + '</div>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-stone">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">نماذج الخدمة</span>\n' +
    '      <h2 class="section-title">أعمال ' + escapeHtml(service.shortTitle) + ' في جدة</h2>\n' +
    '    </div>\n' +
    '    <div class="gallery-grid">\n' +
    '      ' + serviceGalleryHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">خدماتنا الأخرى في جدة</span>\n' +
    '      <h2 class="section-title">حلول متكاملة للدهانات والديكورات والترميم</h2>\n' +
    '    </div>\n' +
    '    <div class="cards-grid">\n' +
    '      ' + otherServicesHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-stone">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, 'تواصل معنا لتنفيذ ' + service.shortTitle + ' في جدة', config.site.promoText + ' — متواجدون لخدمتكم 24 ساعة.') + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: service.seoTitle,
    description: service.seoDescription,
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems), serviceSchema],
    content: content
  });
}

function renderGalleryPage(config, inlinedCss) {
  var heroBg = imgUrl(config.services[1].heroImage, config);
  var pagePath = '/gallery/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'معرض الأعمال', path: pagePath }
  ];

  var filterBtnsHtml =
    '<button type="button" class="filter-btn is-active" data-gallery-filter="all" aria-pressed="true">جميع الأعمال</button>\n' +
    config.services
      .map(function (srv) {
        return '<button type="button" class="filter-btn" data-gallery-filter="' + escapeHtml(srv.slug) + '" aria-pressed="false">' + escapeHtml(srv.shortTitle) + '</button>';
      })
      .join('\n');

  var allImagesHtml = config.services
    .map(function (srv) {
      return srv.images
        .map(function (img) {
          var url = imgUrl(img.file, config);
          return (
            '<article class="gallery-item" data-gallery-item="' + escapeHtml(srv.slug) + '">\n' +
            '  <button type="button" class="gallery-item-btn" data-lightbox-src="' + escapeHtml(url) + '" data-lightbox-alt="' + escapeHtml(img.alt) + '" aria-label="عرض ' + escapeHtml(img.alt) + '">\n' +
            '    <img src="' + escapeHtml(url) + '" alt="' + escapeHtml(img.alt) + '" width="480" height="360" loading="lazy" decoding="async" />\n' +
            '  </button>\n' +
            '  <div class="gallery-caption">' + escapeHtml(srv.shortTitle) + ' — ' + escapeHtml(img.alt) + '</div>\n' +
            '</article>'
          );
        })
        .join('\n');
    })
    .join('\n');

  var content =
    '<section class="hero-section" style="min-height:240px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">معرض أعمال ' + escapeHtml(config.site.shortName) + '</h1>\n' +
    '    <p class="hero-subtitle">نماذج مصنّفة لأعمال الفوم وبديل الخشب وبديل الرخام والجبس بورد وورق الجدران والدهانات والترميم في جدة.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="gallery-filters" role="group" aria-label="تصنيف الأعمال">\n' +
    '      ' + filterBtnsHtml + '\n' +
    '    </div>\n' +
    '    <div class="gallery-grid">\n' +
    '      ' + allImagesHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-stone">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, 'تريد تنفيذ تصميم مشابه في منزلك بجدة؟', config.site.promoText) + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'معرض الأعمال | ' + config.site.shortName,
    description: 'معرض أعمال فني ديكورات جدة في الفوم وبديل الخشب وبديل الرخام والجبس بورد وورق الجدران والدهانات والترميم في جدة.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderAboutPage(config, inlinedCss) {
  var heroBg = imgUrl(config.services[5].heroImage, config);
  var pagePath = '/about/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'من نحن', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:240px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">من نحن — ' + escapeHtml(config.site.shortName) + '</h1>\n' +
    '    <p class="hero-subtitle">المكان الذي يجمع بين الإبداع والاحترافية في عالم الديكورات والدهانات والترميم في جدة.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="content-box" style="margin-bottom:26px;">\n' +
    '      <span class="section-kicker">مقاول دهانات وديكور بجدة</span>\n' +
    '      <h2 class="section-title">شريكك الموثوق لتجديد منزلك في جدة</h2>\n' +
    '      <p style="color:var(--color-muted);margin:0;">نحن متواجدون لخدمتكم طوال أيام الأسبوع على مدار 24 ساعة في جدة لتنفيذ أعمال الدهانات الداخلية والخارجية (جوتن والجزيرة وهمبل بضمان سنتين ضد التقشير)، وتركيب بديل الخشب وبديل الرخام والفوم والجبس بورد والشيبورد وورق الجدران، بالإضافة إلى أعمال الترميم والتشطيب وأرضيات الإيبوكسي والباركيه.</p>\n' +
    '    </div>\n' +
    '    ' + renderFeaturesGrid(config.features) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-stone">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">آراء عملائنا في جدة</span>\n' +
    '      <h2 class="section-title">شهادات عملاء فني ديكورات جدة</h2>\n' +
    '    </div>\n' +
    '    ' + renderTestimonialsGrid(config.testimonials) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, config.site.promoText, 'اتصل بنا الآن في جدة لنحول أفكارك إلى واقع ملموس.') + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'من نحن ومميزاتنا | ' + config.site.shortName,
    description: 'تعرف على فني ديكورات جدة ومميزاتنا وشهادات عملائنا في خدمات الدهانات والديكورات والترميم في جدة.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderContactPage(config, inlinedCss) {
  var heroBg = imgUrl(config.services[2].heroImage, config);
  var pagePath = '/contact/';
  var waUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + config.site.specialty
  );

  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'اتصل بنا', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:240px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">تواصل معنا — ' + escapeHtml(config.site.shortName) + '</h1>\n' +
    '    <p class="hero-subtitle">' + escapeHtml(config.site.workingHours) + '</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container split-2">\n' +
    '    <div class="content-box" style="margin-bottom:20px;">\n' +
    '      <span class="section-kicker">بيانات الاتصال</span>\n' +
    '      <h2 class="section-title" style="margin-bottom:14px;">نحن في انتظار اتصالك</h2>\n' +
    '      <ul class="check-list" style="margin-bottom:20px;">\n' +
    '        <li><span class="check-list-icon">' + ICONS.phone + '</span><span><strong>رقم الجوال:</strong> <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" dir="ltr" style="font-weight:800;text-decoration:underline;">' + escapeHtml(config.contact.phoneDisplay) + '</a></span></li>\n' +
    '        <li><span class="check-list-icon">' + ICONS.whatsapp + '</span><span><strong>واتساب:</strong> <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" style="font-weight:800;color:var(--color-wa);text-decoration:underline;">مراسلة فورية</a></span></li>\n' +
    '        <li><span class="check-list-icon">' + ICONS.mapPin + '</span><span><strong>العنوان:</strong> ' + escapeHtml(config.site.city) + '، السعودية</span></li>\n' +
    '        <li><span class="check-list-icon">' + ICONS.check + '</span><span><strong>أيام وساعات العمل:</strong> ' + escapeHtml(config.site.workingHours) + '</span></li>\n' +
    '        <li><span class="check-list-icon">' + ICONS.shield + '</span><span><strong>العرض الحالي:</strong> ' + escapeHtml(config.site.promoText) + '</span></li>\n' +
    '      </ul>\n' +
    '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">\n' +
    '        <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-terracotta">' + ICONS.phone + '<span>اتصل الآن</span></a>\n' +
    '        <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' + ICONS.whatsapp + '<span>واتساب</span></a>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '    <div>\n' +
    '      ' + partials.renderWhatsappForm({ config: config, formId: 'contact-wa-form', title: 'اطلب الخدمة الآن عبر الواتساب' }) + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'اتصل بنا | ' + config.site.shortName,
    description: 'تواصل مع فني ديكورات جدة عبر الجوال 0594918803 أو الواتساب لطلب خدمات الدهانات والديكورات والترميم في جدة.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderFaqPage(config, inlinedCss) {
  var heroBg = imgUrl(config.services[4].heroImage, config);
  var pagePath = '/faq/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'الأسئلة الشائعة', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:230px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">الأسئلة الشائعة</h1>\n' +
    '    <p class="hero-subtitle">إجابات حول خدمات الدهانات والديكورات والترميم والضمان في جدة.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    ' + renderFaqList(config.faqs) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-stone">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, 'لديك استفسار إضافي؟ تواصل معنا مباشرة', config.site.promoText) + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'الأسئلة الشائعة | ' + config.site.shortName,
    description: 'الأسئلة الشائعة حول خدمات فني ديكورات جدة في الدهانات وبديل الخشب وبديل الرخام والفوم والترميم.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems), makeFaqSchema(config.faqs)],
    content: content
  });
}

function renderPrivacyPage(config, inlinedCss) {
  var heroBg = imgUrl(config.services[5].heroImage, config);
  var pagePath = '/privacy-policy/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'سياسة الخصوصية', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:210px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">سياسة الخصوصية</h1>\n' +
    '    <p class="hero-subtitle">نحافظ على خصوصية بيانات زوار موقع ' + escapeHtml(config.site.shortName) + '.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="prose-card">\n' +
    '      <h2>المعلومات المقدمة في نموذج الطلب</h2>\n' +
    '      <p>عند تعبئة نموذج طلب الخدمة وإرساله عبر الواتساب، يتم توجيه البيانات المدخلة (الاسم، رقم الجوال، الخدمة، الحي في جدة) مباشرة إلى محادثة الواتساب الخاصة بنا للرد على طلبك وتقديم عرض السعر.</p>\n' +
    '      <h2>سرية البيانات</h2>\n' +
    '      <p>تُستخدم معلومات الاتصال فقط للتنسيق معك حول خدمات الدهانات والديكورات والترميم في جدة، ولا نشاركها أو نبيعها لأي جهات خارجية.</p>\n' +
    '      <h2>قياس أداء الإعلانات</h2>\n' +
    '      <p>قد نستخدم قياس تحويلات Google Ads لقياس نقرات الاتصال والواتساب وإرسال النماذج بهدف تحسين جودة الخدمة للعملاء في جدة.</p>\n' +
    '      <h2>التواصل</h2>\n' +
    '      <p>للاستفسار يمكنك الاتصال على الرقم: <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" dir="ltr" style="font-weight:800;">' + escapeHtml(config.contact.phoneDisplay) + '</a>.</p>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'سياسة الخصوصية | ' + config.site.shortName,
    description: 'سياسة الخصوصية لموقع فني ديكورات جدة.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderTermsPage(config, inlinedCss) {
  var heroBg = imgUrl(config.services[6].heroImage, config);
  var pagePath = '/terms/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'الشروط والأحكام', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:210px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">الشروط والأحكام</h1>\n' +
    '    <p class="hero-subtitle">شروط تقديم خدمات الدهانات والديكورات والترميم في جدة.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="prose-card">\n' +
    '      <h2>الاتفاق والمعاينة</h2>\n' +
    '      <p>يتم الاتفاق على نوع الخامات والمواصفات والتكلفة ومدة التنفيذ بوضوح مع العميل في جدة قبل بدء العمل.</p>\n' +
    '      <h2>جودة المواد والضمان</h2>\n' +
    '      <p>نلتزم باستخدام الدهانات الأصلية (جوتن، الجزيرة، همبل) والخامات المعتمدة، مع ' + escapeHtml(config.site.warranty) + ' وفق المواصفات المتفق عليها.</p>\n' +
    '      <h2>الخصومات والعروض</h2>\n' +
    '      <p>يطبق الخصم الخاص على أول طلب وفق الاتفاق المباشر عند التواصل على <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" dir="ltr" style="font-weight:800;">' + escapeHtml(config.contact.phoneDisplay) + '</a>.</p>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'الشروط والأحكام | ' + config.site.shortName,
    description: 'الشروط والأحكام الخاصة بخدمات فني ديكورات جدة.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderSitemapPage(config, inlinedCss) {
  var heroBg = imgUrl(config.services[3].heroImage, config);
  var pagePath = '/sitemap/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'خريطة الموقع', path: pagePath }
  ];

  var serviceLinks = config.services
    .map(function (srv) {
      return '<li><a href="/' + escapeHtml(srv.slug) + '/">' + escapeHtml(srv.title) + '</a></li>';
    })
    .join('\n');

  var content =
    '<section class="hero-section" style="min-height:210px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">خريطة الموقع</h1>\n' +
    '    <p class="hero-subtitle">فهرس كامل لجميع صفحات وخدمات ' + escapeHtml(config.site.shortName) + '.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="prose-card">\n' +
    '      <div class="sitemap-links-grid">\n' +
    '        <div class="sitemap-group">\n' +
    '          <h3>الصفحات الأساسية</h3>\n' +
    '          <ul>\n' +
    '            <li><a href="/">الصفحة الرئيسية</a></li>\n' +
    '            <li><a href="/gallery/">معرض الأعمال</a></li>\n' +
    '            <li><a href="/about/">من نحن ومميزاتنا</a></li>\n' +
    '            <li><a href="/contact/">اتصل بنا وطلب الخدمة</a></li>\n' +
    '            <li><a href="/faq/">الأسئلة الشائعة</a></li>\n' +
    '            <li><a href="/privacy-policy/">سياسة الخصوصية</a></li>\n' +
    '            <li><a href="/terms/">الشروط والأحكام</a></li>\n' +
    '          </ul>\n' +
    '        </div>\n' +
    '        <div class="sitemap-group">\n' +
    '          <h3>صفحات الخدمات في جدة</h3>\n' +
    '          <ul>\n' +
    '            ' + serviceLinks + '\n' +
    '          </ul>\n' +
    '        </div>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'خريطة الموقع | ' + config.site.shortName,
    description: 'خريطة الموقع الكاملة لجميع صفحات وخدمات فني ديكورات جدة.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function render404Page(config, inlinedCss) {
  var heroBg = imgUrl(config.services[0].heroImage, config);
  var waUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + config.site.specialty
  );

  var content =
    '<section class="hero-section" style="min-height:400px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-centered">\n' +
    '    <div class="hero-badge">404 • الصفحة غير موجودة</div>\n' +
    '    <h1 class="hero-title">عذراً، لم يتم العثور على الصفحة المطلوبة</h1>\n' +
    '    <p class="hero-subtitle">يمكنك العودة للرئيسية أو التواصل معنا مباشرة لطلب خدمات الديكورات والدهانات في جدة.</p>\n' +
    '    <div class="hero-cta-row">\n' +
    '      <a href="/" class="btn btn-terracotta">العودة للرئيسية</a>\n' +
    '      <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-outline-light">' + ICONS.phone + '<span>اتصل ' + escapeHtml(config.contact.phoneDisplay) + '</span></a>\n' +
    '      <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' + ICONS.whatsapp + '<span>واتساب</span></a>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'الصفحة غير موجودة (404) | ' + config.site.shortName,
    description: 'الصفحة المطلوبة غير موجودة في موقع فني ديكورات جدة.',
    canonicalPath: '/404.html',
    activePath: '',
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    noindex: true,
    content: content
  });
}

module.exports = {
  renderHomePage: renderHomePage,
  renderServicePage: renderServicePage,
  renderGalleryPage: renderGalleryPage,
  renderAboutPage: renderAboutPage,
  renderContactPage: renderContactPage,
  renderFaqPage: renderFaqPage,
  renderPrivacyPage: renderPrivacyPage,
  renderTermsPage: renderTermsPage,
  renderSitemapPage: renderSitemapPage,
  render404Page: render404Page
};
