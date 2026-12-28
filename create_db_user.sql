CREATE USER IF NOT EXISTS 'isla_api'@'%' IDENTIFIED BY 'isla_pass';
GRANT SELECT, INSERT, UPDATE, DELETE ON isla_paluto.* TO 'isla_api'@'%';
