CREATE DATABASE IF NOT EXISTS distrofit_db;
CREATE USER IF NOT EXISTS 'distro_user'@'localhost' IDENTIFIED BY 'password123';
GRANT ALL PRIVILEGES ON distrofit_db.* TO 'distro_user'@'localhost';
FLUSH PRIVILEGES;
