/* ===========================================================================
   0. i18n — TRANSLATIONS, helpers, language toggle
   =========================================================================== */

/**
 * Flat key/value translation maps for every user-visible string.
 * Default language: 'th' (school is in Thailand).
 * Add keys to BOTH maps when extending.
 */
var TRANSLATIONS = {
  th: {
    /* App branding */
    appTitle:            'คลังสื่อการสอน โรงเรียนอิกเราะสามัญศึกษา',
    schoolName:          'โรงเรียนอิกเราะสามัญศึกษา',
    sidebarShort:        'คลังสื่อ',
    sidebarSub:          'คลังสื่อการสอน',
    headerSub:           'คลังสื่อการสอน',
    footerText:          '© 2026 โรงเรียนอิกเราะสามัญศึกษา',

    /* Navigation */
    navDashboard:        'แดชบอร์ด',
    navAllMedia:         'สื่อทั้งหมด',
    navAddMedia:         'เพิ่มสื่อใหม่',
    navCategories:       'หมวดหมู่',
    navReports:          'รายงาน',
    navSettings:         'ตั้งค่า',

    /* Dashboard */
    pageDashboardTitle:  'แดชบอร์ด',
    pageDashboardSub:    'ภาพรวมคลังสื่อการสอนของโรงเรียน',
    totalMedia:          'สื่อทั้งหมด',
    totalViews:          'ยอดการดู',
    totalDownloads:      'ยอดดาวน์โหลด',
    departments:         'แผนก',
    mediaByType:         'สื่อตามประเภท',
    uploadsTrend:        'การอัปโหลด (6 เดือนล่าสุด)',
    recentUploads:       'อัปโหลดล่าสุด',
    mostViewed:          'ดูมากที่สุด',
    noUploadsYet:        'ยังไม่มีการอัปโหลด',
    noDataYet:           'ยังไม่มีข้อมูล',

    /* Repository */
    pageRepoTitle:       'สื่อทั้งหมด',
    pageRepoSub:         'ค้นหาและจัดการสื่อการสอน',
    labelSearch:         'ค้นหา',
    placeholderSearch:   'ชื่อ คำอธิบาย ผู้สร้าง…',
    labelType:           'ประเภท',
    labelDept:           'แผนก',
    labelGrade:          'ระดับชั้น',
    btnReset:            'รีเซ็ต',
    btnExportCsv:        'ส่งออก CSV',
    btnAdd:              'เพิ่ม',
    noMediaFound:        'ไม่พบสื่อ',
    noMediaSub:          'ลองเปลี่ยนตัวกรองหรือเพิ่มสื่อใหม่',
    optAll:              'ทั้งหมด',
    colTitle:            'ชื่อ',
    colType:             'ประเภท',
    colDept:             'แผนก',
    colGrade:            'ระดับชั้น',
    colViews:            'ยอดดู',
    colStatus:           'สถานะ',
    colActions:          'จัดการ',
    btnView:             'ดู',
    viewCards:           'มุมมองการ์ด',
    viewTable:           'มุมมองตาราง',

    /* Upload */
    pageUploadTitle:     'เพิ่มสื่อใหม่',
    pageUploadSub:       'อัปโหลดไฟล์หรือเชื่อมโยงสื่อจากภายนอก',
    btnUploadFile:       'อัปโหลดไฟล์',
    btnExternalLink:     'ลิงก์ภายนอก',
    dzText:              'ลากและวางไฟล์ที่นี่ หรือ',
    dzBrowse:            'เลือกไฟล์',
    fieldLabel:          'ไฟล์',
    fieldExtUrl:         'URL ภายนอก',
    fieldTitle:          'ชื่อสื่อ',
    fieldType:           'ประเภทสื่อ',
    fieldDept:           'แผนก / กลุ่มสาระ',
    fieldGrade:          'ระดับชั้น',
    fieldStatus:         'สถานะการเผยแพร่',
    fieldCreator:        'ชื่อผู้สร้าง',
    fieldCreatorPh:      'ค่าเริ่มต้นเป็นบัญชีของคุณ',
    fieldDesc:           'คำอธิบาย',
    fieldDescPh:         'สรุปสั้นๆ ของเนื้อหา…',
    placeholderExtUrl:   'https://… (YouTube, เว็บไซต์ ฯลฯ)',
    fieldThumbUrl:       'URL รูปตัวอย่าง (ไม่บังคับ)',
    placeholderThumbUrl: 'เติมอัตโนมัติสำหรับลิงก์ Canva หรือวาง URL รูปภาพเอง',
    btnCancel:           'ยกเลิก',
    btnSave:             'บันทึกสื่อ',

    /* Categories */
    pageCatTitle:        'จัดการหมวดหมู่',
    pageCatSub:          'แผนกและกลุ่มสาระสำหรับจัดหมวดหมู่สื่อ',
    addCategoryTitle:    'เพิ่มหมวดหมู่',
    existingCatTitle:    'หมวดหมู่ที่มีอยู่',
    fieldCatName:        'ชื่อ',
    fieldCatType:        'ประเภท',
    fieldCatDesc:        'คำอธิบาย',

    /* Reports */
    pageReportsTitle:    'รายงานสถิติ',
    pageReportsSub:      'ข้อมูลเชิงลึกและสรุปผล',
    btnDownloadPdf:      'ดาวน์โหลด PDF',
    btnExportExcel:      'ส่งออก Excel',
    chartByDept:         'สื่อตามแผนก',
    chartByStatus:       'สื่อตามสถานะ',
    chartMonthlyTrend:   'แนวโน้มการอัปโหลดรายเดือน',

    /* Settings */
    pageSettingsTitle:   'การตั้งค่าระบบ',
    pageSettingsSub:     'การตั้งค่าและเครื่องมือข้อมูล',
    settingAccount:      'บัญชีผู้ใช้',
    settingSignedAs:     'เข้าสู่ระบบในชื่อ',
    settingRole:         'บทบาท',
    settingAppearance:   'ธีมและรูปแบบ',
    settingDarkMode:     'โหมดมืด',
    settingDarkModeDesc: 'สลับระหว่างธีมสว่างและมืด',
    settingToggle:       'สลับ',
    settingDataTools:    'เครื่องมือข้อมูล',
    settingExportAll:    'ส่งออกข้อมูลทั้งหมด (CSV)',
    settingImport:       'นำเข้าข้อมูล (CSV)',
    settingImportNote:   'ไฟล์นำเข้าต้องมีหัวคอลัมน์เดียวกันกับไฟล์ส่งออก',
    settingSecurity:     'ความปลอดภัยและการเข้าถึง',
    settingDomainOn:     'เปิดใช้งาน',
    settingDomainOff:    'ปิดใช้งาน',
    settingDomainLine:   'การจำกัดโดเมน:',

    /* Status / type labels */
    statusPublished:     'เผยแพร่',
    statusDraft:         'ฉบับร่าง',
    statusArchived:      'เก็บถาวร',
    typeDocument:        'เอกสาร',
    typeImage:           'รูปภาพ',
    typeVideo:           'วิดีโอ',
    typeAudio:           'เสียง',
    typePDF:             'PDF',
    typeLink:            'ลิงก์',

    /* Modals & confirmations */
    deleteConfirmTitle:  'ลบสื่อนี้?',
    deleteConfirmHtml:   'คุณกำลังจะลบ <b>{title}</b><br>ระบบจะย้ายไฟล์ Drive ไปยังถังขยะและไม่สามารถกู้คืนได้',
    deleteCatTitle:      'ลบหมวดหมู่?',
    deleteCatText:       'สื่อที่มีอยู่จะยังคงป้ายแผนกเดิม',
    editMediaTitle:      'แก้ไขสื่อ',
    btnEdit:             'แก้ไข',
    btnDelete:           'ลบ',
    btnSaveEdit:         'บันทึก',
    labelTitleEdit:      'ชื่อ',

    /* Toasts / messages */
    mediaDeletedMsg:     'ลบสื่อแล้ว',
    mediaUpdatedMsg:     'อัปเดตสื่อแล้ว',
    categoryAddedMsg:    'เพิ่มหมวดหมู่แล้ว',
    categoryDeletedMsg:  'ลบหมวดหมู่แล้ว',
    mediaSavedTitle:     'บันทึกสื่อแล้ว!',
    exportReadyMsg:      'พร้อมส่งออก',
    reportDownloadedMsg: 'ดาวน์โหลดรายงานแล้ว',
    addedToFavorites:    'เพิ่มในรายการโปรดแล้ว',
    removedFromFavorites:'ลบออกจากรายการโปรดแล้ว',
    importCompleteTitle: 'นำเข้าข้อมูลเสร็จสิ้น',
    importedLabel:       'นำเข้า:',
    skippedLabel:        'ข้าม:',
    permissionError:     'คุณไม่มีสิทธิ์เข้าถึงหน้านี้',
    errSomethingWrong:   'เกิดข้อผิดพลาด',

    /* Validation */
    errTitleRequired:    'กรุณาใส่ชื่อสื่อ',
    errTypeRequired:     'กรุณาเลือกประเภทสื่อ',
    errDeptRequired:     'กรุณาเลือกแผนก',
    errGradeRequired:    'กรุณาเลือกระดับชั้น',
    errNameRequired:     'กรุณาใส่ชื่อ',
    errChooseFile:       'กรุณาเลือกไฟล์',
    errEnterUrl:         'กรุณาใส่ URL',
    infoCanvaThumbFail:  'ไม่สามารถดึงรูปตัวอย่างจาก Canva ได้ กรุณาวาง URL รูปภาพเอง',
    errFileTooLarge:     'ไฟล์มีขนาดใหญ่เกินไป',
    errExtNotAllowed:    'ไฟล์ประเภทนี้ไม่ได้รับอนุญาต',
    errCouldNotRead:     'ไม่สามารถอ่านไฟล์ได้',

    /* Progress */
    progressReading:     'กำลังอ่านไฟล์…',
    progressReadingPct:  'กำลังอ่าน…',
    progressReady:       'พร้อมอัปโหลด',
    progressUploading:   'กำลังอัปโหลดไปยัง Drive…',
    progressSaving:      'กำลังบันทึก…',
    progressDone:        'เสร็จสิ้น',
    progressDefault:     'พร้อม',
    loadingEllipsis:     'กำลังโหลด…',

    /* Detail modal */
    detailDept:          'แผนก',
    detailGrade:         'ระดับชั้น',
    detailCreator:       'ผู้สร้าง',
    detailUploaded:      'วันที่อัปโหลด',
    detailViews:         'ครั้ง',
    btnOpen:             'เปิด',
    btnDownload:         'ดาวน์โหลด',
    btnFavorite:         'รายการโปรด',
    noDesc:              'ไม่มีคำอธิบาย',
    scanToShare:         'สแกนเพื่อแชร์',
    commentsTitle:       'ความคิดเห็นและรีวิว',
    noCommentsYet:       'ยังไม่มีความคิดเห็น',
    commentPlaceholder:  'เพิ่มความคิดเห็น…',
    errCommentEmpty:     'กรุณาใส่ความคิดเห็น',

    /* Categories table */
    noCategoriesYet:     'ยังไม่มีหมวดหมู่',
    loadingCats:         'กำลังโหลด…',

    /* Sign-in */
    signInTitle:         'คลังสื่อการสอน',
    signInHint:          'ลงชื่อเข้าใช้ด้วยบัญชี Google ของคุณ',
    btnSignOut:          'ออกจากระบบ'
  },

  en: {
    /* App branding */
    appTitle:            'Iqra Muslim School Teaching Resource Hub',
    schoolName:          'Iqra Muslim School',
    sidebarShort:        'Iqra Library',
    sidebarSub:          'Teaching Resource Hub',
    headerSub:           'Teaching Resource Hub',
    footerText:          '© 2026 Iqra Muslim School',

    /* Navigation */
    navDashboard:        'Dashboard',
    navAllMedia:         'All Media',
    navAddMedia:         'Add New Media',
    navCategories:       'Categories',
    navReports:          'Reports',
    navSettings:         'Settings',

    /* Dashboard */
    pageDashboardTitle:  'Dashboard',
    pageDashboardSub:    'Overview of your school\'s digital media library',
    totalMedia:          'Total Media',
    totalViews:          'Total Views',
    totalDownloads:      'Total Downloads',
    departments:         'Departments',
    mediaByType:         'Media by Type',
    uploadsTrend:        'Uploads (last 6 months)',
    recentUploads:       'Recent Uploads',
    mostViewed:          'Most Viewed',
    noUploadsYet:        'No uploads yet',
    noDataYet:           'No data yet',

    /* Repository */
    pageRepoTitle:       'All Media',
    pageRepoSub:         'Browse, search and manage the repository',
    labelSearch:         'Search',
    placeholderSearch:   'Title, description, creator…',
    labelType:           'Type',
    labelDept:           'Department',
    labelGrade:          'Grade',
    btnReset:            'Reset',
    btnExportCsv:        'Export CSV',
    btnAdd:              'Add',
    noMediaFound:        'No media found',
    noMediaSub:          'Try adjusting your filters or add new media.',
    optAll:              'All',
    colTitle:            'Title',
    colType:             'Type',
    colDept:             'Department',
    colGrade:            'Grade',
    colViews:            'Views',
    colStatus:           'Status',
    colActions:          'Actions',
    btnView:             'View',
    viewCards:           'Card view',
    viewTable:           'Table view',

    /* Upload */
    pageUploadTitle:     'Add New Media',
    pageUploadSub:       'Upload a file to Google Drive or link external media',
    btnUploadFile:       'Upload File',
    btnExternalLink:     'External Link',
    dzText:              'Drag & drop a file here, or',
    dzBrowse:            'browse',
    fieldLabel:          'File',
    fieldExtUrl:         'External URL',
    fieldTitle:          'Media Title',
    fieldType:           'Media Type',
    fieldDept:           'Department / Subject Group',
    fieldGrade:          'Grade Level',
    fieldStatus:         'Publication Status',
    fieldCreator:        'Creator Name',
    fieldCreatorPh:      'Defaults to your account',
    fieldDesc:           'Description',
    fieldDescPh:         'Short summary of the material…',
    placeholderExtUrl:   'https://… (YouTube, web page, shared drive, etc.)',
    fieldThumbUrl:       'Thumbnail URL (optional)',
    placeholderThumbUrl: 'Auto-filled for Canva links, or paste an image URL',
    btnCancel:           'Cancel',
    btnSave:             'Save Media',

    /* Categories */
    pageCatTitle:        'Category Management',
    pageCatSub:          'Departments and subject groups used to organise media',
    addCategoryTitle:    'Add Category',
    existingCatTitle:    'Existing Categories',
    fieldCatName:        'Name',
    fieldCatType:        'Type',
    fieldCatDesc:        'Description',

    /* Reports */
    pageReportsTitle:    'Statistical Reports',
    pageReportsSub:      'Insights and exportable summaries',
    btnDownloadPdf:      'Download PDF',
    btnExportExcel:      'Export Excel',
    chartByDept:         'Media by Department',
    chartByStatus:       'Media by Status',
    chartMonthlyTrend:   'Monthly Upload Trend',

    /* Settings */
    pageSettingsTitle:   'System Settings',
    pageSettingsSub:     'Preferences and data tools',
    settingAccount:      'Account',
    settingSignedAs:     'Signed in as',
    settingRole:         'Role',
    settingAppearance:   'Appearance',
    settingDarkMode:     'Dark Mode',
    settingDarkModeDesc: 'Switch between light and dark themes',
    settingToggle:       'Toggle',
    settingDataTools:    'Data Tools',
    settingExportAll:    'Export all media (CSV)',
    settingImport:       'Import media (CSV)',
    settingImportNote:   'Import expects the same column headers as the export file.',
    settingSecurity:     'Security & Access',
    settingDomainOn:     'On',
    settingDomainOff:    'Off',
    settingDomainLine:   'Domain restriction:',

    /* Status / type labels */
    statusPublished:     'Published',
    statusDraft:         'Draft',
    statusArchived:      'Archived',
    typeDocument:        'Document',
    typeImage:           'Image',
    typeVideo:           'Video',
    typeAudio:           'Audio',
    typePDF:             'PDF',
    typeLink:            'Link',

    /* Modals & confirmations */
    deleteConfirmTitle:  'Delete this media?',
    deleteConfirmHtml:   'You are about to delete <b>{title}</b>.<br>This also trashes the Drive file and cannot be undone.',
    deleteCatTitle:      'Delete category?',
    deleteCatText:       'Existing media keep their department label.',
    editMediaTitle:      'Edit Media',
    btnEdit:             'Edit',
    btnDelete:           'Delete',
    btnSaveEdit:         'Save',
    labelTitleEdit:      'Title',

    /* Toasts / messages */
    mediaDeletedMsg:     'Media deleted',
    mediaUpdatedMsg:     'Media updated',
    categoryAddedMsg:    'Category added',
    categoryDeletedMsg:  'Category deleted',
    mediaSavedTitle:     'Media saved!',
    exportReadyMsg:      'Export ready',
    reportDownloadedMsg: 'Report downloaded',
    addedToFavorites:    'Added to favorites',
    removedFromFavorites:'Removed from favorites',
    importCompleteTitle: 'Import complete',
    importedLabel:       'Imported:',
    skippedLabel:        'Skipped:',
    permissionError:     'You do not have permission to access that page.',
    errSomethingWrong:   'Something went wrong',

    /* Validation */
    errTitleRequired:    'Media title is required',
    errTypeRequired:     'Media type is required',
    errDeptRequired:     'Department is required',
    errGradeRequired:    'Grade level is required',
    errNameRequired:     'Name is required',
    errChooseFile:       'Please choose a file',
    errEnterUrl:         'Please enter a URL',
    infoCanvaThumbFail:  "Couldn't fetch Canva thumbnail — paste an image URL manually",
    errFileTooLarge:     'File is too large',
    errExtNotAllowed:    'This file type is not allowed',
    errCouldNotRead:     'Could not read file',

    /* Progress */
    progressReading:     'Reading file…',
    progressReadingPct:  'Reading…',
    progressReady:       'Ready to upload',
    progressUploading:   'Uploading to Drive…',
    progressSaving:      'Saving record…',
    progressDone:        'Done',
    progressDefault:     'Ready',
    loadingEllipsis:     'Loading…',

    /* Detail modal */
    detailDept:          'Department',
    detailGrade:         'Grade',
    detailCreator:       'Creator',
    detailUploaded:      'Uploaded',
    detailViews:         'views',
    btnOpen:             'Open',
    btnDownload:         'Download',
    btnFavorite:         'Favorite',
    noDesc:              'No description.',
    scanToShare:         'Scan to share',
    commentsTitle:       'Comments & Reviews',
    noCommentsYet:       'No comments yet.',
    commentPlaceholder:  'Add a comment…',
    errCommentEmpty:     'Comment cannot be empty',

    /* Categories table */
    noCategoriesYet:     'No categories yet',
    loadingCats:         'Loading…',

    /* Sign-in */
    signInTitle:         'Teaching Resource Hub',
    signInHint:          'Sign in with your Google account',
    btnSignOut:          'Sign out'
  }
};

/** Active language code — set by initLang() on boot. */
var LANG = 'th';

/**
 * Reads localStorage and applies the saved language, defaulting to 'th'.
 * Must be called before any rendering.
 */
function initLang() {
  var saved = localStorage.getItem('iqra-lang');
  LANG = (saved === 'en' || saved === 'th') ? saved : 'th';
  document.documentElement.lang = LANG;
  var label = document.getElementById('lang-label');
  if (label) label.textContent = LANG.toUpperCase();
}

/**
 * Switches to the given language, persists the choice, re-applies DOM strings
 * and re-renders the current page so dynamic content updates too.
 * @param {string} lang 'th' | 'en'
 */
function setLang(lang) {
  LANG = lang;
  localStorage.setItem('iqra-lang', lang);
  document.documentElement.lang = lang;
  document.title = t('appTitle');
  var label = document.getElementById('lang-label');
  if (label) label.textContent = lang.toUpperCase();
  applyI18n();
  route();  // re-render current page with new language
}

/**
 * Returns the translation for a key in the active language.
 * Falls back to English, then the key itself.
 * @param {string} key Translation key.
 * @return {string}
 */
function t(key) {
  return (TRANSLATIONS[LANG] && TRANSLATIONS[LANG][key] != null)
    ? TRANSLATIONS[LANG][key]
    : ((TRANSLATIONS.en && TRANSLATIONS.en[key] != null) ? TRANSLATIONS.en[key] : key);
}

/**
 * Walks the document for [data-i18n] and [data-i18n-placeholder] attributes
 * and sets textContent / placeholder from the translation map.
 * Call after page load and after every language switch.
 */
function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
    el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
  });
  document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
    el.title = t(el.getAttribute('data-i18n-title'));
  });
}

/* ===========================================================================
   1. SERVER BRIDGE — fetch() against the REST API (server/routes), carrying
   the `iqra-token` bearer token from localStorage when present. Replaces the
   old Apps Script RPC bridge from the GAS client.
   =========================================================================== */

/* Builds a query string from a params object, skipping empty values. */
function qs(params) {
  var parts = [];
  Object.keys(params || {}).forEach(function (k) {
    var v = params[k];
    if (v === undefined || v === null || v === '') return;
    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
  });
  return parts.length ? '?' + parts.join('&') : '';
}

/* Returns the stored ID token if present and not expired (60s skew), else null. */
function getStoredToken() {
  var token = localStorage.getItem('iqra-token');
  if (!token) return null;
  try {
    var payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && (payload.exp * 1000) < (Date.now() + 60000)) {
      localStorage.removeItem('iqra-token');
      return null;
    }
    return token;
  } catch (e) {
    localStorage.removeItem('iqra-token');
    return null;
  }
}

/* fetch → REST API. Rejects with Error carrying the server's message. */
function http(method, path, body) {
  var headers = {};
  var token = localStorage.getItem('iqra-token');
  if (token) headers['Authorization'] = 'Bearer ' + token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return fetch(path, {
    method: method,
    headers: headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  }).then(function (res) {
    if (res.status === 401) {
      localStorage.removeItem('iqra-token');
      location.reload();
      return new Promise(function () {}); // never resolves; page is reloading
    }
    if (!res.ok) {
      return res.json().catch(function () { return null; }).then(function (j) {
        throw new Error((j && j.error) || res.statusText);
      });
    }
    return res.json();
  });
}

var api = {
  bootstrap:      function ()        { return http('GET',    '/api/bootstrap'); },
  dashboard:      function ()        { return http('GET',    '/api/dashboard'); },
  list:           function (p)       { return http('GET',    '/api/media' + qs(p)); },
  search:         function (p)       { return http('GET',    '/api/media/search' + qs(p)); },
  getOne:         function (id)      { return http('GET',    '/api/media/' + encodeURIComponent(id)); },
  save:           function (rec)     { return http('POST',   '/api/media', rec); },
  update:         function (id, f)   { return http('PUT',    '/api/media/' + encodeURIComponent(id), f); },
  remove:         function (id)      { return http('DELETE', '/api/media/' + encodeURIComponent(id)); },
  recordDownload: function (id, a)   { return http('POST',   '/api/media/' + encodeURIComponent(id) + '/download', { action: a }); },
  categories:     function ()        { return http('GET',    '/api/categories'); },
  addCategory:    function (c)       { return http('POST',   '/api/categories', c); },
  updateCategory: function (id, f)   { return http('PUT',    '/api/categories/' + encodeURIComponent(id), f); },
  deleteCategory: function (id)      { return http('DELETE', '/api/categories/' + encodeURIComponent(id)); },
  toggleFavorite: function (id)      { return http('POST',   '/api/favorites/toggle', { mediaId: id }); },
  myFavorites:    function ()        { return http('GET',    '/api/favorites'); },
  comments:       function (id)      { return http('GET',    '/api/media/' + encodeURIComponent(id) + '/comments'); },
  addComment:     function (id, tx, r){ return http('POST',  '/api/media/' + encodeURIComponent(id) + '/comments', { text: tx, rating: r }); },
  deleteComment:  function (id)      { return http('DELETE', '/api/comments/' + encodeURIComponent(id)); },
  upload:         function (p)       { return http('POST',   '/api/upload', p); },
  canvaThumb:     function (url)     { return http('POST',   '/api/canva/thumbnail', { url: url }); },
  exportCsv:      function ()        { return http('GET',    '/api/export/csv'); },
  importCsv:      function (csv)     { return http('POST',   '/api/import/csv', { csv: csv }); },
  reportPdf:      function ()        { return http('GET',    '/api/export/pdf'); }
};

var Toast = Swal.mixin({
  toast: true, position: 'top-end', showConfirmButton: false,
  timer: 2600, timerProgressBar: true
});
function toastOk(msg)  { Toast.fire({ icon: 'success', title: msg }); }
function toastErr(msg) { Toast.fire({ icon: 'error',   title: msg }); }
function showError(err) {
  var msg = (err && err.message) ? err.message : String(err);
  Swal.fire({ icon: 'error', title: t('errSomethingWrong'), text: msg });
}

/* ===========================================================================
   2. APP STATE & BOOT
   =========================================================================== */

var APP = {
  user: null, options: null, settings: null,
  favorites: [],
  charts: {},
  repo: { page: 1, view: 'cards', filters: {}, lastResult: null }
};

document.addEventListener('DOMContentLoaded', boot);

async function boot() {
  document.getElementById('year').textContent = new Date().getFullYear();
  initLang();           // set language before anything renders
  applyI18n();          // update static sidebar/header strings
  document.title = t('appTitle');
  initTheme();
  wireChrome();

  if (!getStoredToken()) { showSignIn(); return; }

  try {
    var data = await api.bootstrap();
    APP.user    = data.user;
    APP.options = data.options;
    APP.settings = data.settings;
    paintUserChrome();
    api.myFavorites().then(function (f) { APP.favorites = f || []; }).catch(function () {});
  } catch (err) {
    showError(err);
  }

  window.addEventListener('hashchange', route);
  if (!location.hash) {
    var qp = new URLSearchParams(location.search).get('page');
    location.hash = '#' + (Object.prototype.hasOwnProperty.call(PAGES, qp) ? qp : 'dashboard');
  } else {
    route();
  }
}

/* Shows the GIS sign-in overlay; app does not boot until a credential arrives. */
async function showSignIn() {
  document.getElementById('signin-overlay').classList.remove('hidden');
  try {
    var cfg = await api.bootstrap(); // anonymous — only needs settings.googleClientId
    await gisReady();
    google.accounts.id.initialize({
      client_id: cfg.settings.googleClientId,
      callback: function (resp) {
        localStorage.setItem('iqra-token', resp.credential);
        location.reload();
      }
    });
    google.accounts.id.renderButton(document.getElementById('gis-button'),
      { theme: 'outline', size: 'large' });
  } catch (err) {
    showError(err);
  }
}

/* Resolves when the GIS client script has loaded (async defer — may race boot). */
function gisReady() {
  return new Promise(function (resolve) {
    (function check() {
      if (window.google && google.accounts && google.accounts.id) return resolve();
      setTimeout(check, 100);
    })();
  });
}

function paintUserChrome() {
  var u = APP.user || {};
  document.getElementById('user-email').textContent = u.email || 'Guest';
  document.getElementById('user-role').textContent  = u.role  || 'Viewer';
  document.getElementById('user-avatar').textContent = (u.email ? u.email[0] : '?').toUpperCase();
  if (!u.canEdit) {
    ['upload', 'categories'].forEach(function (p) {
      var link = document.querySelector('.nav-link[data-page="' + p + '"]');
      if (link) link.classList.add('hidden');
    });
  }
}

/* ===========================================================================
   3. ROUTER
   =========================================================================== */

var PAGES = {
  dashboard:  { template: 'page-dashboard',  render: renderDashboard },
  repository: { template: 'page-repository', render: renderRepository },
  upload:     { template: 'page-upload',     render: renderUpload },
  categories: { template: 'page-categories', render: renderCategories },
  reports:    { template: 'page-reports',    render: renderReports },
  settings:   { template: 'page-settings',   render: renderSettings }
};

function route() {
  var page = (location.hash || '#dashboard').slice(1).split('?')[0] || 'dashboard';
  if (!Object.prototype.hasOwnProperty.call(PAGES, page)) page = 'dashboard';

  if ((page === 'upload' || page === 'categories') && APP.user && !APP.user.canEdit) {
    toastErr(t('permissionError'));
    location.hash = '#dashboard';
    return;
  }

  setActiveNav(page);
  destroyCharts();
  mountTemplate(PAGES[page].template);
  applyI18n();          // update data-i18n nodes in the freshly mounted template
  closeSidebar();
  try { PAGES[page].render(); } catch (err) { showError(err); }
}

function mountTemplate(templateId) {
  var tpl = document.getElementById(templateId);
  var host = document.getElementById('app-content');
  host.innerHTML = '';
  host.appendChild(tpl.content.cloneNode(true));
}

function setActiveNav(page) {
  document.querySelectorAll('.nav-link').forEach(function (a) {
    a.classList.toggle('active', a.dataset.page === page);
  });
}

/* ===========================================================================
   4. DASHBOARD PAGE
   =========================================================================== */

async function renderDashboard() {
  var cards = document.getElementById('stat-cards');
  cards.innerHTML = skeletonCards(4);
  try {
    var d = await api.dashboard();
    if (!document.getElementById('stat-cards')) return; // navigated away
    cards.innerHTML = [
      statCard(t('totalMedia'),     d.totals.media,      'fa-photo-film', 'brand'),
      statCard(t('totalViews'),     d.totals.views,      'fa-eye',        'brand'),
      statCard(t('totalDownloads'), d.totals.downloads,  'fa-download',   'accent'),
      statCard(t('departments'),    d.totals.departments, 'fa-tags',      'brand')
    ].join('');

    drawDoughnut('chart-type', d.byType);
    drawLine('chart-uploads', d.uploadsByMonth, t('uploadsTrend'));

    document.getElementById('recent-list').innerHTML =
      (d.recent.length ? d.recent.map(miniRow).join('') : emptyLi(t('noUploadsYet')));
    document.getElementById('top-list').innerHTML =
      (d.topViewed.length ? d.topViewed.map(miniRow).join('') : emptyLi(t('noDataYet')));
  } catch (err) { showError(err); }
}

function statCard(label, value, icon, tone) {
  var bg = tone === 'accent' ? 'bg-accent-100 text-accent-400' : 'bg-brand-100 text-brand-600';
  return '<div class="ui-card shadow-card p-4 flex items-center gap-4">' +
    '<div class="w-12 h-12 rounded-xl flex items-center justify-center ' + bg + '">' +
    '<i class="fa-solid ' + icon + ' text-lg"></i></div>' +
    '<div><p class="text-2xl font-bold">' + value + '</p>' +
    '<p class="text-xs text-slate-400">' + label + '</p></div></div>';
}

function miniRow(m) {
  return '<li class="py-2 flex items-center gap-3 cursor-pointer hover:opacity-80" onclick="openDetail(\'' + m.mediaId + '\')">' +
    '<i class="fa-solid ' + typeIcon(m.mediaType) + ' text-brand-500 w-5 text-center"></i>' +
    '<div class="flex-1 min-w-0"><p class="text-sm font-medium truncate">' + escapeHtml(m.title) + '</p>' +
    '<p class="text-xs text-slate-400">' + typeLabel(m.mediaType) + ' · ' + escapeHtml(m.department || '—') + '</p></div>' +
    '<span class="text-xs text-slate-400"><i class="fa-solid fa-eye"></i> ' + (m.viewCount || 0) + '</span></li>';
}

/* ===========================================================================
   5. REPOSITORY PAGE
   =========================================================================== */

function renderRepository() {
  fillTypeSelect(document.getElementById('f-type'), true);
  fillSelect(document.getElementById('f-dept'),  APP.options.departments, true);
  fillSelect(document.getElementById('f-grade'), APP.options.gradeLevels, true);

  var search = document.getElementById('f-search');
  search.addEventListener('input', debounce(function () { APP.repo.page = 1; loadMedia(); }, 350));
  ['f-type', 'f-dept', 'f-grade'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', function () { APP.repo.page = 1; loadMedia(); });
  });
  document.getElementById('f-reset').addEventListener('click', function () {
    search.value = '';
    ['f-type', 'f-dept', 'f-grade'].forEach(function (id) { document.getElementById(id).value = ''; });
    APP.repo.page = 1; loadMedia();
  });
  document.getElementById('view-cards').addEventListener('click', function () { setRepoView('cards'); });
  document.getElementById('view-table').addEventListener('click', function () { setRepoView('table'); });
  document.getElementById('btn-export').addEventListener('click', exportCsv);

  setRepoView(APP.repo.view);
  loadMedia();
}

function setRepoView(view) {
  APP.repo.view = view;
  var grid  = document.getElementById('media-grid');
  var table = document.getElementById('media-table-wrap');
  var bC = document.getElementById('view-cards');
  var bT = document.getElementById('view-table');
  var on  = 'bg-brand-600 text-white', off = 'bg-white dark:bg-slate-800';
  if (view === 'cards') {
    grid.classList.remove('hidden'); table.classList.add('hidden');
    bC.className = 'px-3 py-2 text-sm ' + on; bT.className = 'px-3 py-2 text-sm ' + off;
  } else {
    grid.classList.add('hidden'); table.classList.remove('hidden');
    bT.className = 'px-3 py-2 text-sm ' + on; bC.className = 'px-3 py-2 text-sm ' + off;
  }
  if (APP.repo.lastResult) paintMedia(APP.repo.lastResult);
}

async function loadMedia() {
  var grid = document.getElementById('media-grid');
  if (APP.repo.view === 'cards') grid.innerHTML = skeletonCards(8);

  var params = {
    q:           document.getElementById('f-search').value.trim(),
    type:        document.getElementById('f-type').value,
    department:  document.getElementById('f-dept').value,
    gradeLevel:  document.getElementById('f-grade').value,
    page:        APP.repo.page,
    pageSize:    APP.options.pageSize
  };
  APP.repo.filters = params;

  try {
    var hasF = params.q || params.type || params.department || params.gradeLevel;
    var result = hasF ? await api.search(params) : await api.list(params);
    APP.repo.lastResult = result;
    paintMedia(result);
  } catch (err) { showError(err); }
}

function paintMedia(result) {
  var meta = document.getElementById('results-meta');
  if (!meta) return; // navigated away before response arrived
  var items = result.items || [];
  var empty = document.getElementById('empty-state');
  var grid  = document.getElementById('media-grid');
  var tbody = document.getElementById('media-tbody');

  meta.textContent = result.total + ' · ' + result.page + '/' + result.totalPages;

  if (!items.length) {
    empty.classList.remove('hidden');
    grid.innerHTML = ''; tbody.innerHTML = '';
    renderPagination(result); return;
  }
  empty.classList.add('hidden');

  if (APP.repo.view === 'cards') {
    grid.innerHTML = items.map(mediaCard).join('');
  } else {
    tbody.innerHTML = items.map(mediaTableRow).join('');
  }
  renderPagination(result);
}

function mediaCard(m) {
  var fav = APP.favorites.indexOf(m.mediaId) !== -1;
  var thumb = m.thumbnailUrl
    ? '<img src="' + m.thumbnailUrl + '" class="w-full h-40 object-cover bg-slate-100" ' +
      'onerror="this.replaceWith(thumbFallback(\'' + m.mediaType + '\'))">'
    : thumbFallbackHtml(m.mediaType);

  return '<div class="ui-card media-card shadow-card flex flex-col">' +
    '<div class="relative cursor-pointer" onclick="openDetail(\'' + m.mediaId + '\')">' + thumb +
      '<span class="badge badge-type absolute top-2 left-2"><i class="fa-solid ' + typeIcon(m.mediaType) + '"></i>' + typeLabel(m.mediaType) + '</span>' +
      '<button class="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/80 flex items-center justify-center"' +
        ' onclick="event.stopPropagation();toggleFav(\'' + m.mediaId + '\',this)">' +
        '<i class="' + (fav ? 'fa-solid text-red-500' : 'fa-regular text-slate-400') + ' fa-heart"></i></button>' +
    '</div>' +
    '<div class="p-4 flex-1 flex flex-col">' +
      '<h3 class="font-semibold line-clamp-2 mb-1">' + escapeHtml(m.title) + '</h3>' +
      '<p class="text-xs text-slate-400 mb-2">' + escapeHtml(m.department || '—') + ' · ' + escapeHtml(m.gradeLevel || '—') + '</p>' +
      '<p class="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 flex-1">' + escapeHtml(m.description || '') + '</p>' +
      '<div class="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">' +
        '<span class="text-xs text-slate-400"><i class="fa-solid fa-eye"></i> ' + (m.viewCount || 0) + '</span>' +
        statusBadge(m.status) +
      '</div>' +
      '<div class="flex gap-2 mt-3">' +
        '<button class="btn btn-ghost flex-1 text-xs" onclick="openDetail(\'' + m.mediaId + '\')"><i class="fa-solid fa-eye"></i> ' + t('btnView') + '</button>' +
        (m.driveLink ? '<button class="btn btn-primary flex-1 text-xs" onclick="downloadMedia(\'' + m.mediaId + '\')"><i class="fa-solid fa-download"></i></button>' : '') +
        editButtons(m) +
      '</div>' +
    '</div></div>';
}

function mediaTableRow(m) {
  return '<tr>' +
    '<td><button class="text-left font-medium hover:text-brand-600" onclick="openDetail(\'' + m.mediaId + '\')">' + escapeHtml(m.title) + '</button></td>' +
    '<td><span class="badge badge-type"><i class="fa-solid ' + typeIcon(m.mediaType) + '"></i>' + typeLabel(m.mediaType) + '</span></td>' +
    '<td>' + escapeHtml(m.department || '—') + '</td>' +
    '<td>' + escapeHtml(m.gradeLevel || '—') + '</td>' +
    '<td>' + (m.viewCount || 0) + '</td>' +
    '<td>' + statusBadge(m.status) + '</td>' +
    '<td class="text-right whitespace-nowrap">' +
      (m.driveLink ? '<button class="btn btn-ghost text-xs" onclick="downloadMedia(\'' + m.mediaId + '\')"><i class="fa-solid fa-download"></i></button> ' : '') +
      editButtons(m) +
    '</td></tr>';
}

function editButtons(m) {
  if (!APP.user || !APP.user.canEdit) return '';
  var del = APP.user.isAdmin
    ? '<button class="btn btn-ghost text-xs text-red-500" title="' + t('btnDelete') + '" onclick="confirmDelete(\'' + m.mediaId + '\',\'' + escapeAttr(m.title) + '\')"><i class="fa-solid fa-trash"></i></button>'
    : '';
  return '<button class="btn btn-ghost text-xs" title="' + t('btnEdit') + '" onclick="editMedia(\'' + m.mediaId + '\')"><i class="fa-solid fa-pen"></i></button> ' + del;
}

function renderPagination(result) {
  var el = document.getElementById('pagination');
  if (result.totalPages <= 1) { el.innerHTML = ''; return; }
  var html = pageBtn('«', result.page > 1, result.page - 1);
  for (var p = 1; p <= result.totalPages; p++) {
    if (p === 1 || p === result.totalPages || Math.abs(p - result.page) <= 1) {
      html += pageBtn(p, true, p, p === result.page);
    } else if (Math.abs(p - result.page) === 2) {
      html += '<span class="px-2 text-slate-400">…</span>';
    }
  }
  html += pageBtn('»', result.page < result.totalPages, result.page + 1);
  el.innerHTML = html;
}

function pageBtn(label, enabled, target, active) {
  var cls = active ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-slate-700';
  return '<button ' + (enabled ? '' : 'disabled') +
    ' class="btn ' + cls + ' px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-700"' +
    (enabled ? ' onclick="gotoPage(' + target + ')"' : '') + '>' + label + '</button>';
}

function gotoPage(p) { APP.repo.page = p; loadMedia(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

/* ----------------------------- CRUD actions ----------------------------- */

function confirmDelete(id, title) {
  Swal.fire({
    icon: 'warning',
    title: t('deleteConfirmTitle'),
    html: t('deleteConfirmHtml').replace('{title}', escapeHtml(title)),
    showCancelButton: true,
    confirmButtonText: t('btnDelete'),
    confirmButtonColor: '#ef4444'
  }).then(async function (r) {
    if (!r.isConfirmed) return;
    try { await api.remove(id); toastOk(t('mediaDeletedMsg')); loadMedia(); }
    catch (err) { showError(err); }
  });
}

async function editMedia(id) {
  try {
    var m = await api.getOne(id);
    var deptOpts   = APP.options.departments.map(opt(m.department)).join('');
    var typeOpts   = APP.options.mediaTypes.map(function (v) {
      return '<option value="' + v + '"' + (v === m.mediaType ? ' selected' : '') + '>' + typeLabel(v) + '</option>';
    }).join('');
    var gradeOpts  = APP.options.gradeLevels.map(opt(m.gradeLevel)).join('');
    var statusOpts = APP.options.statusOptions.map(function (v) {
      return '<option value="' + v + '"' + (v === m.status ? ' selected' : '') + '>' + statusLabelText(v) + '</option>';
    }).join('');

    var { value: form } = await Swal.fire({
      title: t('editMediaTitle'), width: 600, confirmButtonText: t('btnSaveEdit'),
      html:
        '<div class="text-left space-y-2">' +
        '<label class="label">' + t('labelTitleEdit') + '</label><input id="e-title" class="field" value="' + escapeAttr(m.title) + '">' +
        '<label class="label">' + t('fieldType') + '</label><select id="e-type" class="field">' + typeOpts + '</select>' +
        '<label class="label">' + t('fieldDept') + '</label><select id="e-dept" class="field">' + deptOpts + '</select>' +
        '<label class="label">' + t('fieldGrade') + '</label><select id="e-grade" class="field">' + gradeOpts + '</select>' +
        '<label class="label">' + t('fieldStatus') + '</label><select id="e-status" class="field">' + statusOpts + '</select>' +
        '<label class="label">' + t('fieldDesc') + '</label><textarea id="e-desc" class="field" rows="3">' + escapeHtml(m.description || '') + '</textarea>' +
        '</div>',
      focusConfirm: false,
      preConfirm: function () {
        return {
          title: document.getElementById('e-title').value.trim(),
          mediaType: document.getElementById('e-type').value,
          department: document.getElementById('e-dept').value,
          gradeLevel: document.getElementById('e-grade').value,
          status: document.getElementById('e-status').value,
          description: document.getElementById('e-desc').value.trim()
        };
      }
    });
    if (!form) return;
    if (!form.title) { toastErr(t('errTitleRequired')); return; }
    await api.update(id, form);
    toastOk(t('mediaUpdatedMsg'));
    loadMedia();
  } catch (err) { showError(err); }
}

/* ===========================================================================
   6. UPLOAD PAGE
   =========================================================================== */

var uploadState = { file: null, base64: null, mode: 'file' };

function renderUpload() {
  uploadState = { file: null, base64: null, mode: 'file' };

  fillTypeSelect(document.getElementById('m-type'), false);
  fillSelect(document.getElementById('m-dept'),   APP.options.departments, false);
  fillSelect(document.getElementById('m-grade'),  APP.options.gradeLevels, false);
  fillStatusSelect(document.getElementById('m-status'), false);

  document.getElementById('dz-hint').textContent =
    APP.options.allowedExtensions.slice(0, 12).join(', ') + '… · ' +
    Math.round(APP.options.maxFileSize / 1024 / 1024) + ' MB';

  document.getElementById('src-file').addEventListener('click', function () { setUploadMode('file'); });
  document.getElementById('src-link').addEventListener('click', function () { setUploadMode('link'); });

  var dz    = document.getElementById('dropzone');
  var input = document.getElementById('file-input');
  document.getElementById('browse-link').addEventListener('click', function () { input.click(); });
  dz.addEventListener('click', function (e) { if (e.target.id !== 'browse-link') input.click(); });
  input.addEventListener('change', function () { if (input.files[0]) acceptFile(input.files[0]); });
  ['dragenter', 'dragover'].forEach(function (ev) {
    dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('dragover'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove('dragover'); });
  });
  dz.addEventListener('drop', function (e) {
    if (e.dataTransfer.files[0]) acceptFile(e.dataTransfer.files[0]);
  });
  document.getElementById('file-remove').addEventListener('click', clearFile);
  document.getElementById('upload-form').addEventListener('submit', submitUpload);
  document.getElementById('m-link').addEventListener('change', maybeFetchCanvaThumb);
}

async function maybeFetchCanvaThumb() {
  var link = document.getElementById('m-link').value.trim();
  var thumbField = document.getElementById('m-thumb');
  if (!/canva\.com\/design\//i.test(link) || thumbField.value.trim()) return;
  try {
    var res = await api.canvaThumb(link);
    if (res.success) thumbField.value = res.thumbnailUrl;
    else { console.warn('Canva thumbnail fetch failed:', res.error); Toast.fire({ icon: 'info', title: t('infoCanvaThumbFail') }); }
  } catch (err) {
    console.warn('Canva thumbnail fetch failed:', err);
  }
}

function setUploadMode(mode) {
  uploadState.mode = mode;
  var fileSec = document.getElementById('file-section');
  var linkSec = document.getElementById('link-section');
  var bf = document.getElementById('src-file');
  var bl = document.getElementById('src-link');
  if (mode === 'file') {
    fileSec.classList.remove('hidden'); linkSec.classList.add('hidden');
    bf.className = 'btn btn-primary flex-1'; bl.className = 'btn btn-ghost flex-1';
  } else {
    fileSec.classList.add('hidden'); linkSec.classList.remove('hidden');
    bl.className = 'btn btn-primary flex-1'; bf.className = 'btn btn-ghost flex-1';
  }
}

function acceptFile(file) {
  var ext = (file.name.split('.').pop() || '').toLowerCase();
  if (APP.options.allowedExtensions.indexOf(ext) === -1) {
    toastErr('.' + ext + ' — ' + t('errExtNotAllowed'));
    return;
  }
  if (file.size > APP.options.maxFileSize) { toastErr(t('errFileTooLarge')); return; }
  uploadState.file = file;

  document.getElementById('file-preview').classList.remove('hidden');
  document.getElementById('file-name').textContent = file.name;
  document.getElementById('file-size').textContent = formatBytes(file.size);
  document.getElementById('file-icon').className = 'fa-solid ' + typeIcon(typeFromExt(ext)) + ' text-2xl text-brand-500';
  setProgress(0, t('progressReading'));

  var reader = new FileReader();
  reader.onprogress = function (e) {
    if (e.lengthComputable) setProgress(Math.round(e.loaded / e.total * 40), t('progressReadingPct'));
  };
  reader.onload = function () {
    uploadState.base64 = reader.result.split(',')[1];
    setProgress(40, t('progressReady'));
  };
  reader.onerror = function () { toastErr(t('errCouldNotRead')); };
  reader.readAsDataURL(file);

  var titleEl = document.getElementById('m-title');
  if (!titleEl.value) titleEl.value = file.name.replace(/\.[^.]+$/, '');
  document.getElementById('m-type').value = typeFromExt(ext);
}

function clearFile() {
  uploadState.file = null; uploadState.base64 = null;
  document.getElementById('file-input').value = '';
  document.getElementById('file-preview').classList.add('hidden');
  setProgress(0, t('progressDefault'));
}

function setProgress(pct, label) {
  document.getElementById('progress-bar').style.width = pct + '%';
  document.getElementById('progress-label').textContent = label + (pct ? ' (' + pct + '%)' : '');
}

async function submitUpload(e) {
  e.preventDefault();
  var saveBtn = document.getElementById('save-btn');
  var record = {
    title:       document.getElementById('m-title').value.trim(),
    mediaType:   document.getElementById('m-type').value,
    department:  document.getElementById('m-dept').value,
    gradeLevel:  document.getElementById('m-grade').value,
    status:      document.getElementById('m-status').value,
    creatorName: document.getElementById('m-creator').value.trim(),
    description: document.getElementById('m-desc').value.trim()
  };
  if (!record.title)      return toastErr(t('errTitleRequired'));
  if (!record.mediaType)  return toastErr(t('errTypeRequired'));
  if (!record.department) return toastErr(t('errDeptRequired'));
  if (!record.gradeLevel) return toastErr(t('errGradeRequired'));

  saveBtn.disabled = true;
  try {
    if (uploadState.mode === 'file') {
      if (!uploadState.base64) { saveBtn.disabled = false; return toastErr(t('errChooseFile')); }
      setProgress(60, t('progressUploading'));
      var up = await api.upload({
        data: uploadState.base64, fileName: uploadState.file.name,
        mimeType: uploadState.file.type, mediaType: record.mediaType
      });
      setProgress(85, t('progressSaving'));
      record.driveFileId  = up.fileId;
      record.driveLink    = up.url;
      record.thumbnailUrl = up.thumbnailUrl;
    } else {
      var link = document.getElementById('m-link').value.trim();
      if (!link) { saveBtn.disabled = false; return toastErr(t('errEnterUrl')); }
      record.driveLink = link;
      record.mediaType = record.mediaType || 'Link';
      record.thumbnailUrl = document.getElementById('m-thumb').value.trim();
      if (!record.thumbnailUrl && /canva\.com\/design\//i.test(link)) {
        try {
          var canvaRes = await api.canvaThumb(link);
          if (canvaRes.success) record.thumbnailUrl = canvaRes.thumbnailUrl;
        } catch (err) { console.warn('Canva thumbnail fetch failed:', err); }
      }
    }
    await api.save(record);
    setProgress(100, t('progressDone'));
    await Swal.fire({ icon: 'success', title: t('mediaSavedTitle'), timer: 1400, showConfirmButton: false });
    location.hash = '#repository';
  } catch (err) {
    showError(err);
  } finally {
    saveBtn.disabled = false;
  }
}

/* ===========================================================================
   7. CATEGORIES PAGE
   =========================================================================== */

async function renderCategories() {
  document.getElementById('cat-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var cat = {
      name:        document.getElementById('cat-name').value.trim(),
      type:        document.getElementById('cat-type').value,
      description: document.getElementById('cat-desc').value.trim()
    };
    if (!cat.name) return toastErr(t('errNameRequired'));
    try {
      await api.addCategory(cat);
      toastOk(t('categoryAddedMsg'));
      document.getElementById('cat-form').reset();
      loadCategories();
      APP.options.departments = (await api.categories())
        .filter(function (c) { return !c.type || c.type === 'Department'; })
        .map(function (c) { return c.name; });
    } catch (err) { showError(err); }
  });
  loadCategories();
}

async function loadCategories() {
  var tbody = document.getElementById('cat-tbody');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="4" class="text-center text-slate-400 py-6">' + t('loadingEllipsis') + '</td></tr>';
  try {
    var cats = await api.categories();
    tbody = document.getElementById('cat-tbody');
    if (!tbody) return; // navigated away before response arrived
    if (!cats.length) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-center text-slate-400 py-6">' + t('noCategoriesYet') + '</td></tr>';
      return;
    }
    var canDelete = APP.user && APP.user.isAdmin;
    tbody.innerHTML = cats.map(function (c) {
      return '<tr>' +
        '<td class="font-medium">' + escapeHtml(c.name) + '</td>' +
        '<td>' + escapeHtml(c.type || 'Department') + '</td>' +
        '<td class="text-slate-400">' + escapeHtml(c.description || '—') + '</td>' +
        '<td class="text-right">' +
          (canDelete ? '<button class="btn btn-ghost text-xs text-red-500" onclick="deleteCategory(\'' + c.categoryId + '\',\'' + escapeAttr(c.name) + '\')"><i class="fa-solid fa-trash"></i></button>' : '<span class="text-xs text-slate-300">—</span>') +
        '</td></tr>';
    }).join('');
  } catch (err) { showError(err); }
}

function deleteCategory(id, name) {
  Swal.fire({
    icon: 'warning', title: t('deleteCatTitle'),
    text: '"' + name + '" — ' + t('deleteCatText'),
    showCancelButton: true, confirmButtonColor: '#ef4444', confirmButtonText: t('btnDelete')
  }).then(async function (r) {
    if (!r.isConfirmed) return;
    try { await api.deleteCategory(id); toastOk(t('categoryDeletedMsg')); loadCategories(); }
    catch (err) { showError(err); }
  });
}

/* ===========================================================================
   8. REPORTS PAGE
   =========================================================================== */

async function renderReports() {
  document.getElementById('rep-pdf').addEventListener('click', downloadPdf);
  document.getElementById('rep-csv').addEventListener('click', exportCsv);

  var cards = document.getElementById('rep-stat-cards');
  cards.innerHTML = skeletonCards(4);
  try {
    var d = await api.dashboard();
    if (!document.getElementById('rep-stat-cards')) return; // navigated away
    cards.innerHTML = [
      statCard(t('totalMedia'),     d.totals.media,      'fa-photo-film', 'brand'),
      statCard(t('totalViews'),     d.totals.views,      'fa-eye',        'brand'),
      statCard(t('totalDownloads'), d.totals.downloads,  'fa-download',   'accent'),
      statCard(t('departments'),    d.totals.departments, 'fa-tags',      'brand')
    ].join('');
    drawBar('rep-chart-dept',   d.byDepartment, t('totalMedia'));
    drawDoughnut('rep-chart-status', d.byStatus);
    drawLine('rep-chart-trend', d.uploadsByMonth, t('uploadsTrend'));
  } catch (err) { showError(err); }
}

async function downloadPdf() {
  var btn = document.getElementById('rep-pdf');
  btn.disabled = true;
  try {
    var r = await api.reportPdf();
    downloadBase64(r.base64, r.mimeType, r.fileName);
    toastOk(t('reportDownloadedMsg'));
  } catch (err) { showError(err); } finally { btn.disabled = false; }
}

/* ===========================================================================
   9. SETTINGS PAGE
   =========================================================================== */

function renderSettings() {
  document.getElementById('set-email').textContent = APP.user.email  || 'Guest';
  document.getElementById('set-role').textContent  = APP.user.role   || 'Viewer';
  document.getElementById('set-domain').textContent = APP.settings.restrictToDomain
    ? (t('settingDomainOn') + ' (' + APP.settings.schoolDomain + ')') : t('settingDomainOff');

  document.getElementById('set-theme').addEventListener('click', toggleTheme);
  document.getElementById('set-export').addEventListener('click', exportCsv);

  var so = document.getElementById('set-signout');
  if (so) so.onclick = function () {
    localStorage.removeItem('iqra-token');
    if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect();
    location.reload();
  };

  var importInput = document.getElementById('set-import');
  if (!APP.user.canEdit) {
    importInput.disabled = true;
    importInput.parentElement.classList.add('opacity-50', 'pointer-events-none');
  }
  importInput.addEventListener('change', function () {
    var f = importInput.files[0]; if (!f) return;
    var reader = new FileReader();
    reader.onload = async function () {
      try {
        var res = await api.importCsv(reader.result);
        Swal.fire({
          icon: res.errors.length ? 'warning' : 'success',
          title: t('importCompleteTitle'),
          html: t('importedLabel') + ' <b>' + res.imported + '</b><br>' + t('skippedLabel') + ' <b>' + res.skipped + '</b>' +
            (res.errors.length ? '<br><small>' + res.errors.slice(0, 5).map(escapeHtml).join('<br>') + '</small>' : '')
        });
      } catch (err) { showError(err); }
      importInput.value = '';
    };
    reader.readAsText(f);
  });
}

/* ===========================================================================
   10. SHARED HELPERS
   =========================================================================== */

async function openDetail(id) {
  try {
    var m = await api.getOne(id);
    var comments = await api.comments(id);
    var fav = APP.favorites.indexOf(id) !== -1;

    var preview = m.thumbnailUrl
      ? '<img src="' + m.thumbnailUrl + '" class="w-full max-h-64 object-contain rounded-lg bg-slate-100" onerror="this.style.display=\'none\'">'
      : '<div class="w-full h-40 flex items-center justify-center rounded-lg bg-brand-50 dark:bg-slate-800"><i class="fa-solid ' + typeIcon(m.mediaType) + ' text-5xl text-brand-300"></i></div>';

    var qrId = 'qr-' + id.replace(/[^a-z0-9]/gi, '');
    var shareUrl = m.driveLink || (location.origin + location.pathname + '#repository');

    var html =
      '<div class="text-left">' +
        preview +
        '<div class="flex items-center gap-2 mt-3 flex-wrap">' +
          statusBadge(m.status) +
          '<span class="badge badge-type"><i class="fa-solid ' + typeIcon(m.mediaType) + '"></i>' + typeLabel(m.mediaType) + '</span>' +
          '<span class="text-xs text-slate-400"><i class="fa-solid fa-eye"></i> ' + (m.viewCount || 0) + ' ' + t('detailViews') + '</span>' +
        '</div>' +
        '<p class="text-sm text-slate-500 dark:text-slate-300 mt-3">' + escapeHtml(m.description || t('noDesc')) + '</p>' +
        '<dl class="grid grid-cols-2 gap-2 text-xs mt-3 text-slate-500">' +
          '<div><dt class="text-slate-400">' + t('detailDept') + '</dt><dd>' + escapeHtml(m.department || '—') + '</dd></div>' +
          '<div><dt class="text-slate-400">' + t('detailGrade') + '</dt><dd>' + escapeHtml(m.gradeLevel || '—') + '</dd></div>' +
          '<div><dt class="text-slate-400">' + t('detailCreator') + '</dt><dd>' + escapeHtml(m.creatorName || '—') + '</dd></div>' +
          '<div><dt class="text-slate-400">' + t('detailUploaded') + '</dt><dd>' + formatDate(m.uploadDate) + '</dd></div>' +
        '</dl>' +
        '<div class="flex items-center gap-2 mt-4">' +
          (m.driveLink ? '<a href="' + m.driveLink + '" target="_blank" class="btn btn-ghost text-sm"><i class="fa-solid fa-arrow-up-right-from-square"></i> ' + t('btnOpen') + '</a>' : '') +
          (m.driveLink ? '<button class="btn btn-primary text-sm" onclick="downloadMedia(\'' + id + '\')"><i class="fa-solid fa-download"></i> ' + t('btnDownload') + '</button>' : '') +
          '<button class="btn btn-ghost text-sm" id="d-fav"><i class="' + (fav ? 'fa-solid text-red-500' : 'fa-regular') + ' fa-heart"></i> ' + t('btnFavorite') + '</button>' +
        '</div>' +
        '<div class="mt-4 flex flex-col items-center gap-1 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">' +
          '<div id="' + qrId + '"></div><p class="text-xs text-slate-400">' + t('scanToShare') + '</p>' +
        '</div>' +
        commentsHtml(comments) +
      '</div>';

    Swal.fire({ title: m.title, html: html, width: 560, showConfirmButton: false, showCloseButton: true,
      didOpen: function () {
        try { new QRCode(document.getElementById(qrId), { text: shareUrl, width: 120, height: 120 }); } catch (e) {}
        document.getElementById('d-fav').addEventListener('click', function () { toggleFav(id, this); });
        var cb = document.getElementById('comment-submit');
        if (cb) cb.addEventListener('click', function () { submitComment(id); });
      }
    });
  } catch (err) { showError(err); }
}

function commentsHtml(comments) {
  var list = comments.length ? comments.map(function (c) {
    var stars = c.rating ? '<span class="text-accent-400">' + '★'.repeat(c.rating) + '</span> ' : '';
    return '<div class="py-2 border-b border-slate-100 dark:border-slate-700">' +
      '<p class="text-xs font-medium">' + escapeHtml(c.userName || c.userEmail) + ' ' + stars +
      '<span class="text-slate-400 font-normal">· ' + formatDate(c.createdDate) + '</span></p>' +
      '<p class="text-sm">' + escapeHtml(c.comment) + '</p></div>';
  }).join('') : '<p class="text-xs text-slate-400">' + t('noCommentsYet') + '</p>';

  return '<div class="mt-4"><h4 class="font-semibold text-sm mb-2">' +
    '<i class="fa-solid fa-comments text-brand-500 mr-1"></i>' + t('commentsTitle') + '</h4>' +
    '<div class="max-h-40 overflow-y-auto mb-2">' + list + '</div>' +
    '<div class="flex gap-2 items-start">' +
      '<select id="comment-rating" class="field w-20 text-sm"><option value="">★</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select>' +
      '<textarea id="comment-text" class="field text-sm" rows="1" placeholder="' + t('commentPlaceholder') + '"></textarea>' +
      '<button id="comment-submit" class="btn btn-primary text-sm"><i class="fa-solid fa-paper-plane"></i></button>' +
    '</div></div>';
}

async function submitComment(id) {
  var text   = document.getElementById('comment-text').value.trim();
  var rating = document.getElementById('comment-rating').value;
  if (!text) return toastErr(t('errCommentEmpty'));
  try { await api.addComment(id, text, rating); openDetail(id); }
  catch (err) { showError(err); }
}

async function toggleFav(id, btn) {
  try {
    var r = await api.toggleFavorite(id);
    if (r.favorited) { if (APP.favorites.indexOf(id) === -1) APP.favorites.push(id); }
    else { APP.favorites = APP.favorites.filter(function (x) { return x !== id; }); }
    var icon = btn.querySelector('i');
    if (icon) icon.className = (r.favorited ? 'fa-solid text-red-500' : 'fa-regular text-slate-400') + ' fa-heart';
    toastOk(t(r.favorited ? 'addedToFavorites' : 'removedFromFavorites'));
  } catch (err) { showError(err); }
}

async function downloadMedia(id) {
  try {
    var m = await api.getOne(id);
    api.recordDownload(id, 'download').catch(function () {});
    var url = m.driveFileId ? 'https://drive.google.com/uc?export=download&id=' + m.driveFileId : m.driveLink;
    window.open(url, '_blank');
  } catch (err) { showError(err); }
}

async function exportCsv() {
  try {
    var r = await api.exportCsv();
    var blob = new Blob([r.content], { type: r.mimeType });
    triggerDownload(URL.createObjectURL(blob), r.fileName);
    toastOk(t('exportReadyMsg'));
  } catch (err) { showError(err); }
}

/* --- Chart.js helpers --- */
var PALETTE = ['#2563eb', '#60a5fa', '#fde047', '#34d399', '#f87171', '#a78bfa', '#fb923c', '#22d3ee'];

function chartTextColor() {
  return document.documentElement.classList.contains('dark') ? '#cbd5e1' : '#475569';
}

function drawDoughnut(canvasId, series) {
  var ctx = document.getElementById(canvasId); if (!ctx) return;
  if (APP.charts[canvasId]) { try { APP.charts[canvasId].destroy(); } catch (e) {} delete APP.charts[canvasId]; }
  APP.charts[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: { labels: series.labels, datasets: [{ data: series.values, backgroundColor: PALETTE, borderWidth: 0 }] },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: chartTextColor() } } } }
  });
}

function drawBar(canvasId, series, label) {
  var ctx = document.getElementById(canvasId); if (!ctx) return;
  if (APP.charts[canvasId]) { try { APP.charts[canvasId].destroy(); } catch (e) {} delete APP.charts[canvasId]; }
  APP.charts[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: { labels: series.labels, datasets: [{ label: label, data: series.values, backgroundColor: '#2563eb', borderRadius: 6 }] },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { ticks: { color: chartTextColor() } }, y: { ticks: { color: chartTextColor() }, beginAtZero: true } } }
  });
}

function drawLine(canvasId, series, label) {
  var ctx = document.getElementById(canvasId); if (!ctx) return;
  if (APP.charts[canvasId]) { try { APP.charts[canvasId].destroy(); } catch (e) {} delete APP.charts[canvasId]; }
  APP.charts[canvasId] = new Chart(ctx, {
    type: 'line',
    data: { labels: series.labels, datasets: [{ label: label, data: series.values,
      borderColor: '#2563eb', backgroundColor: 'rgba(37,99,235,0.12)', fill: true, tension: 0.35, pointRadius: 4 }] },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { ticks: { color: chartTextColor() } }, y: { ticks: { color: chartTextColor() }, beginAtZero: true } } }
  });
}

function destroyCharts() {
  Object.keys(APP.charts).forEach(function (k) {
    try { APP.charts[k].destroy(); } catch (e) {}
    delete APP.charts[k];
  });
}

/* --- Theme (dark mode) --- */
function initTheme() {
  var saved = localStorage.getItem('iqra-theme');
  if (saved === 'dark') document.documentElement.classList.add('dark');
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
}
function toggleTheme() {
  var dark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('iqra-theme', dark ? 'dark' : 'light');
  destroyCharts();
  if (location.hash.indexOf('dashboard') !== -1) renderDashboard();
  if (location.hash.indexOf('reports') !== -1)   renderReports();
}

/* --- Sidebar (mobile) + language toggle wiring --- */
function wireChrome() {
  var sb = document.getElementById('sidebar');
  var bd = document.getElementById('backdrop');
  document.getElementById('menu-toggle').addEventListener('click', function () {
    sb.classList.toggle('-translate-x-full'); bd.classList.toggle('hidden');
  });
  bd.addEventListener('click', closeSidebar);

  // Intercept nav-link clicks so this SPA's hash router owns navigation
  // instead of a full page load to the link's href.
  document.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      location.hash = '#' + this.dataset.page;
    });
  });

  /* Language toggle */
  document.getElementById('lang-toggle').addEventListener('click', function () {
    setLang(LANG === 'th' ? 'en' : 'th');
  });
}
function closeSidebar() {
  if (window.innerWidth < 1024) {
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('backdrop').classList.add('hidden');
  }
}

/* --- Generic helpers --- */

/**
 * Fills a <select> with plain values (value == display label, or "All" at top).
 * For media type / status selects use the dedicated helpers below.
 */
function fillSelect(sel, values, includeAll) {
  if (!sel) return;
  sel.innerHTML = (includeAll ? '<option value="">' + t('optAll') + '</option>' : '') +
    values.map(function (v) { return '<option value="' + escapeAttr(v) + '">' + escapeHtml(v) + '</option>'; }).join('');
}

/** Fills a media-type <select> with translated display labels (value stays English). */
function fillTypeSelect(sel, includeAll) {
  if (!sel) return;
  sel.innerHTML = (includeAll ? '<option value="">' + t('optAll') + '</option>' : '') +
    APP.options.mediaTypes.map(function (v) {
      return '<option value="' + v + '">' + typeLabel(v) + '</option>';
    }).join('');
}

/** Fills a status <select> with translated labels. */
function fillStatusSelect(sel, includeAll) {
  if (!sel) return;
  sel.innerHTML = (includeAll ? '<option value="">' + t('optAll') + '</option>' : '') +
    APP.options.statusOptions.map(function (v) {
      return '<option value="' + v + '">' + statusLabelText(v) + '</option>';
    }).join('');
}

function opt(selected) {
  return function (v) {
    return '<option value="' + escapeAttr(v) + '"' + (v === selected ? ' selected' : '') + '>' + escapeHtml(v) + '</option>';
  };
}

/** Returns a localised label for a media type value. */
function typeLabel(type) {
  var map = { Document: 'typeDocument', Image: 'typeImage', Video: 'typeVideo', Audio: 'typeAudio', PDF: 'typePDF', Link: 'typeLink' };
  return t(map[type] || 'typeDocument');
}

/** Returns a localised label for a status value. */
function statusLabelText(status) {
  var map = { Published: 'statusPublished', Draft: 'statusDraft', Archived: 'statusArchived' };
  return t(map[status] || 'statusDraft');
}

function statusBadge(status) {
  var cls = status === 'Published' ? 'badge-published' : (status === 'Draft' ? 'badge-draft' : 'badge-archived');
  return '<span class="badge ' + cls + '">' + statusLabelText(status || 'Draft') + '</span>';
}

function typeIcon(type) {
  return ({ Document: 'fa-file-word', Image: 'fa-image', Video: 'fa-film',
            Audio: 'fa-music', PDF: 'fa-file-pdf', Link: 'fa-link' })[type] || 'fa-file';
}
function typeFromExt(ext) {
  if (['jpg','jpeg','png','gif','webp','svg','bmp'].indexOf(ext) !== -1) return 'Image';
  if (['mp4','webm','mov','avi','mkv'].indexOf(ext) !== -1) return 'Video';
  if (['mp3','wav','ogg','m4a','aac'].indexOf(ext) !== -1) return 'Audio';
  if (ext === 'pdf') return 'PDF';
  return 'Document';
}
function thumbFallbackHtml(type) {
  return '<div class="w-full h-40 flex items-center justify-center bg-brand-50 dark:bg-slate-800">' +
    '<i class="fa-solid ' + typeIcon(type) + ' text-4xl text-brand-300"></i></div>';
}
function thumbFallback(type) {
  var div = document.createElement('div');
  div.innerHTML = thumbFallbackHtml(type);
  return div.firstChild;
}
function skeletonCards(n) {
  var one = '<div class="ui-card shadow-card p-4"><div class="skeleton h-24 w-full"></div></div>';
  return new Array(n).fill(one).join('');
}
function emptyLi(text) { return '<li class="py-4 text-sm text-slate-400 text-center">' + text + '</li>'; }
function formatBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1048576).toFixed(1) + ' MB';
}
function formatDate(v) {
  if (!v) return '—';
  var d = new Date(v); if (isNaN(d)) return '—';
  return d.toLocaleDateString(LANG === 'th' ? 'th-TH' : 'en-GB',
    { year: 'numeric', month: 'short', day: 'numeric' });
}
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
  });
}
function escapeAttr(s) { return escapeHtml(s).replace(/"/g, '&quot;'); }
function triggerDownload(url, fileName) {
  var a = document.createElement('a');
  a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
}
function downloadBase64(base64, mime, fileName) {
  var bin = atob(base64); var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  triggerDownload(URL.createObjectURL(new Blob([bytes], { type: mime })), fileName);
}
function debounce(fn, ms) {
  var tmr; return function () {
    var a = arguments, c = this; clearTimeout(tmr);
    tmr = setTimeout(function () { fn.apply(c, a); }, ms);
  };
}
