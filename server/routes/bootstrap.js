/**
 * routes/bootstrap.js
 * ---------------------------------------------------------------------------
 * Node port of Code.gs's getBootstrapData(). One-shot payload the front-end
 * uses to render chrome and populate dropdowns on first load.
 * ---------------------------------------------------------------------------
 */

const { Router } = require('express');
const { CONFIG, getGradeLevels } = require('../config');
const { wrap } = require('../middleware/http');
const { getUserRole, hasRole } = require('../services/users');
const { getDepartments } = require('../services/categories');

const router = Router();

router.get('/', wrap(async (req, res) => {
  const email = req.email;
  const role = await getUserRole(email);
  const departments = await getDepartments();

  res.json({
    app: {
      name: CONFIG.APP_NAME,
      schoolName: CONFIG.SCHOOL_NAME
    },
    user: {
      email,
      role,
      isAdmin: role === 'Admin',
      canEdit: hasRole(role, 'Teacher')
    },
    options: {
      mediaTypes: CONFIG.MEDIA_TYPES,
      gradeLevels: getGradeLevels(),
      statusOptions: CONFIG.STATUS_OPTIONS,
      departments,
      pageSize: CONFIG.DEFAULT_PAGE_SIZE,
      maxFileSize: CONFIG.MAX_FILE_SIZE,
      allowedExtensions: CONFIG.ALLOWED_EXTENSIONS
    },
    settings: {
      restrictToDomain: CONFIG.RESTRICT_TO_DOMAIN,
      schoolDomain: CONFIG.SCHOOL_DOMAIN,
      googleClientId: CONFIG.GOOGLE_CLIENT_ID
    }
  });
}));

module.exports = router;
