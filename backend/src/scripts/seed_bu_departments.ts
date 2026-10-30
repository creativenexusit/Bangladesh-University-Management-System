/**
 * Direct entry point to synchronize Bangladesh University academic departments
 * into the live MongoDB Atlas database.
 */
import { syncDatabaseDepartments } from './sync_bu_departments.js';

syncDatabaseDepartments().catch(err => {
  console.error('Database sync error:', err);
  process.exit(1);
});
