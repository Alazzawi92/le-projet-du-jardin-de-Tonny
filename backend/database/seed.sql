-- =========================================================
-- Seed SQL - Les Jardins de Tonny
-- =========================================================

USE jardins_tonny;

-- ---------------------------------------------------------
-- 1) Magasin de référence
-- ---------------------------------------------------------
INSERT INTO stores (name, city, active)
VALUES ('Magasin Marché Central', 'La Rochelle', 1);

SET @store_id := LAST_INSERT_ID();

-- ---------------------------------------------------------
-- 2) Utilisateurs (hash bcrypt valides)
-- Mots de passe de test:
-- - admin@jardins.local   => Admin123!
-- - vendeur@jardins.local => Vendeur123!
-- - magasin@jardins.local => Magasin123!
-- ---------------------------------------------------------
INSERT INTO users (name, email, password_hash, role, store_id, active)
VALUES
  ('Admin Tonny', 'admin@jardins.local', '$2b$10$sJpZdPnuxTobjz4/Ncrjq.eGGmJbU/Pd3R48G9J.UM/xhmHw0tyOO', 'ADMIN', NULL, 1),
  ('Vendeur Tonny', 'vendeur@jardins.local', '$2b$10$B7j/iSKTfHIopL.GOLD4UeoOGy48kXX5jPQLX.a3jamXSYGR.jrky', 'VENDEUR', NULL, 1),
  ('Magasin Marché Central', 'magasin@jardins.local', '$2b$10$HR7en3WhEu1a8pp..ggnk.K7vHYqrsHglQ1s832NXOsnTetqBFPmW', 'MAGASIN', @store_id, 1);

-- ---------------------------------------------------------
-- 3) Produits initiaux (5 produits)
-- ---------------------------------------------------------
INSERT INTO products (name, unit, active)
VALUES
  ('Carotte', 'kg', 1),
  ('Salade', 'piece', 1),
  ('Pomme de terre', 'kg', 1),
  ('Poireau', 'bunch', 1),
  ('Chou', 'piece', 1);
