-- Migration: create password_resets with a FK type compatible with users.id
-- Usage (Windows):
--   "D:\XAMPP\mysql\bin\mysql.exe" -u root jardins_tonny < database/migrations/2026-03-02-password-resets-compatible.sql

SET @db_name = DATABASE();

SELECT COLUMN_TYPE
INTO @users_id_column_type
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = @db_name
  AND TABLE_NAME = 'users'
  AND COLUMN_NAME = 'id'
LIMIT 1;

SET @users_id_column_type = COALESCE(@users_id_column_type, 'INT');

SET @drop_fk_sql = 'ALTER TABLE password_resets DROP FOREIGN KEY fk_password_resets_user';
SET @drop_fk_exists = (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = @db_name
    AND TABLE_NAME = 'password_resets'
    AND CONSTRAINT_NAME = 'fk_password_resets_user'
    AND CONSTRAINT_TYPE = 'FOREIGN KEY'
);

SET @safe_drop_fk_sql = IF(@drop_fk_exists > 0, @drop_fk_sql, 'SELECT 1');
PREPARE stmt_drop_fk FROM @safe_drop_fk_sql;
EXECUTE stmt_drop_fk;
DEALLOCATE PREPARE stmt_drop_fk;

SET @create_sql = CONCAT(
  'CREATE TABLE IF NOT EXISTS password_resets (',
  'id ', @users_id_column_type, ' NOT NULL AUTO_INCREMENT, ',
  'user_id ', @users_id_column_type, ' NOT NULL, ',
  'token_hash CHAR(64) NOT NULL, ',
  'expires_at DATETIME NOT NULL, ',
  'used_at DATETIME NULL, ',
  'created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, ',
  'PRIMARY KEY (id), ',
  'UNIQUE KEY uq_password_resets_token_hash (token_hash), ',
  'KEY idx_password_resets_user_id (user_id), ',
  'KEY idx_password_resets_expires_at (expires_at)',
  ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
);

PREPARE stmt_create FROM @create_sql;
EXECUTE stmt_create;
DEALLOCATE PREPARE stmt_create;

SET @alter_user_id_sql = CONCAT(
  'ALTER TABLE password_resets MODIFY user_id ', @users_id_column_type, ' NOT NULL'
);
PREPARE stmt_alter_user_id FROM @alter_user_id_sql;
EXECUTE stmt_alter_user_id;
DEALLOCATE PREPARE stmt_alter_user_id;

SET @fk_exists = (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = @db_name
    AND TABLE_NAME = 'password_resets'
    AND CONSTRAINT_NAME = 'fk_password_resets_user'
    AND CONSTRAINT_TYPE = 'FOREIGN KEY'
);

SET @add_fk_sql = IF(
  @fk_exists = 0,
  'ALTER TABLE password_resets ADD CONSTRAINT fk_password_resets_user FOREIGN KEY (user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE',
  'SELECT 1'
);

PREPARE stmt_add_fk FROM @add_fk_sql;
EXECUTE stmt_add_fk;
DEALLOCATE PREPARE stmt_add_fk;
