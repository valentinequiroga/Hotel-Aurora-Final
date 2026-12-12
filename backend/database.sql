-- Base de datos del Hotel Aurora
-- Para crearla: phpMyAdmin → base hotel_aurora → pestaña SQL → pegar y Continuar

CREATE TABLE users (
  id        VARCHAR(20)  PRIMARY KEY,
  name      VARCHAR(100) NOT NULL,
  email     VARCHAR(100) NOT NULL UNIQUE,
  phone     VARCHAR(30),
  password  VARCHAR(255) NOT NULL,
  role      VARCHAR(20)  NOT NULL,
  createdAt DATE         NOT NULL
);

CREATE TABLE rooms (
  id            VARCHAR(20)  PRIMARY KEY,
  number        VARCHAR(10)  NOT NULL UNIQUE,
  name          VARCHAR(100) NOT NULL,
  type          VARCHAR(30)  NOT NULL,
  capacity      INT          NOT NULL,
  beds          VARCHAR(100),
  pricePerNight INT          NOT NULL,
  size          INT,
  active        BOOLEAN      NOT NULL DEFAULT TRUE,
  description   TEXT,
  amenities     JSON,
  image         VARCHAR(255) DEFAULT ''
);

CREATE TABLE reservations (
  id        VARCHAR(20) PRIMARY KEY,
  userId    VARCHAR(20) NOT NULL,
  roomId    VARCHAR(20) NOT NULL,
  checkIn   DATE        NOT NULL,
  checkOut  DATE        NOT NULL,
  guests    INT         NOT NULL,
  extras    JSON,
  total     INT         NOT NULL,
  status    VARCHAR(20) NOT NULL,
  createdAt DATE        NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (roomId) REFERENCES rooms(id)
);


-- =============================
-- Datos iniciales (copiados del seed del front)
-- =============================

-- Contraseñas para probar el login:
-- recepcion@aurora.com / admin123
-- lucia@mail.com / lucia123
-- martin@mail.com / martin123
-- carla@mail.com / carla123
INSERT INTO users (id, name, email, phone, password, role, createdAt) VALUES
('u-admin',  'Recepción Aurora', 'recepcion@aurora.com', '2944 55-0101', '$2a$10$WXgudNEkgnv6KWQ82yhcouklPOfEMIwFtKF2dEDzRWJS8JU2YtPya', 'admin',   '2026-03-01'),
('u-lucia',  'Lucía Fernández',  'lucia@mail.com',       '11 5555-1234', '$2a$10$GrjmSabUFUReMa.Jz/Gx8.qVSAJ7vFXhWajjD0iXDqQoTFXVVM/t.', 'huesped', '2026-05-14'),
('u-martin', 'Martín Gómez',     'martin@mail.com',      '341 555-9876', '$2a$10$s2AH/jEoTHJ/c2gy1RPnGO2t5xrjku0wq43CTJaOvaOEvP5.hTDH6', 'huesped', '2026-07-02'),
('u-carla',  'Carla Ibáñez',     'carla@mail.com',       '351 555-4321', '$2a$10$aHZb9juaZIHN7rE3xYIYgeQJW6VijhMPKS4uRWFINvu0YzXI6RnwO', 'huesped', '2026-09-20');

INSERT INTO rooms (id, number, name, type, capacity, beds, pricePerNight, size, active, description, amenities, image) VALUES
('r-101', '101', 'Clásica Individual',    'Simple',   1, '1 cama de una plaza',           42000,  14, TRUE,  'Compacta y luminosa, ideal para viajeros solos. Ventana al jardín.', '["Wi-Fi","Calefacción","Escritorio"]', ''),
('r-102', '102', 'Clásica Doble',         'Doble',    2, '1 cama queen',                  58000,  18, TRUE,  'Habitación doble con vista al jardín y ducha escocesa.', '["Wi-Fi","Calefacción","Vista al jardín"]', ''),
('r-103', '103', 'Clásica Twin',          'Twin',     2, '2 camas de una plaza',          56000,  18, TRUE,  'Dos camas separadas, pensada para amigos o compañeros de viaje.', '["Wi-Fi","Calefacción","Placard amplio"]', ''),
('r-104', '104', 'Doble Superior',        'Doble',    2, '1 cama king',                   64000,  20, TRUE,  'Cama king y sillón de lectura junto a la ventana.', '["Wi-Fi","Calefacción","Cafetera"]', ''),
('r-201', '201', 'Familiar Jardín',       'Familiar', 4, '1 cama queen + 2 de una plaza', 89000,  30, TRUE,  'Dos ambientes comunicados, perfecta para familias.', '["Wi-Fi","Calefacción","Heladera","Cuna a pedido"]', ''),
('r-202', '202', 'Doble Superior Balcón', 'Doble',    3, '1 cama queen + sofá cama',      69000,  22, TRUE,  'Doble superior con sofá cama para una tercera persona.', '["Wi-Fi","Calefacción","Balcón"]', ''),
('r-203', '203', 'Twin Superior',         'Twin',     2, '2 camas de una plaza',          56000,  18, TRUE,  'Twin en planta alta, silenciosa y luminosa.', '["Wi-Fi","Calefacción","Planta alta"]', ''),
('r-204', '204', 'Familiar Grande',       'Familiar', 5, '1 cama king + 3 de una plaza',  98000,  34, TRUE,  'La más amplia del hotel, con kitchenette.', '["Wi-Fi","Calefacción","Kitchenette","Heladera"]', ''),
('r-301', '301', 'Suite Aurora',          'Suite',    2, '1 cama king',                   125000, 36, TRUE,  'Suite en el altillo con hogar a leña y bañera con vista a la ciudad.', '["Wi-Fi","Hogar a leña","Bañera","Vista panorámica","Cafetera"]', ''),
('r-302', '302', 'Clásica Altillo',       'Simple',   1, '1 cama de plaza y media',       45000,  15, FALSE, 'En refacción: se reabre la próxima temporada.', '["Wi-Fi","Calefacción"]', '');

-- Fechas relativas a HOY, igual que en el seed del front
INSERT INTO reservations (id, userId, roomId, checkIn, checkOut, guests, extras, total, status, createdAt) VALUES
('res-001', 'u-lucia',  'r-102', CURDATE() - INTERVAL 12 DAY, CURDATE() - INTERVAL 9 DAY,  2, '["desayuno"]',             213000, 'finalizada', CURDATE() - INTERVAL 30 DAY),
('res-002', 'u-martin', 'r-201', CURDATE() - INTERVAL 2 DAY,  CURDATE() + INTERVAL 3 DAY,  4, '["desayuno","traslado"]',  590000, 'checkin',    CURDATE() - INTERVAL 20 DAY),
('res-003', 'u-lucia',  'r-301', CURDATE(),                   CURDATE() + INTERVAL 2 DAY,  2, '["late-checkout"]',        268000, 'checkin',    CURDATE() - INTERVAL 15 DAY),
('res-004', 'u-carla',  'r-104', CURDATE() + INTERVAL 3 DAY,  CURDATE() + INTERVAL 7 DAY,  2, '[]',                       256000, 'confirmada', CURDATE() - INTERVAL 6 DAY),
('res-005', 'u-martin', 'r-103', CURDATE() + INTERVAL 6 DAY,  CURDATE() + INTERVAL 8 DAY,  2, '["desayuno"]',             138000, 'pendiente',  CURDATE() - INTERVAL 2 DAY),
('res-006', 'u-carla',  'r-204', CURDATE() + INTERVAL 9 DAY,  CURDATE() + INTERVAL 12 DAY, 5, '["desayuno","traslado"]',  406500, 'pendiente',  CURDATE() - INTERVAL 1 DAY),
('res-007', 'u-lucia',  'r-202', CURDATE() + INTERVAL 5 DAY,  CURDATE() + INTERVAL 7 DAY,  3, '[]',                       138000, 'cancelada',  CURDATE() - INTERVAL 8 DAY),
('res-008', 'u-carla',  'r-101', CURDATE() + INTERVAL 1 DAY,  CURDATE() + INTERVAL 7 DAY,  1, '["desayuno"]',             291000, 'confirmada', CURDATE() - INTERVAL 10 DAY);