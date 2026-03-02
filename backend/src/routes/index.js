const authRoutes = require('./auth.routes');
const adminUsersRoutes = require('./admin.users.routes');
const adminStoresRoutes = require('./admin.stores.routes');
const adminProductsRoutes = require('./admin.products.routes');
const vendorRoutes = require('./vendor.routes');
const storeRoutes = require('./store.routes');

/**
 * Registre central des routes de l'application.
 * Aujourd'hui: auth
 * Plus tard: admin, vendor, store
 */
module.exports = {
  authRoutes,
  adminUsersRoutes,
  adminStoresRoutes,
  adminProductsRoutes,
  vendorRoutes,
  storeRoutes,
};
