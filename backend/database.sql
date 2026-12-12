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