\getenv dev_password RETAILCORE_DEV_PASSWORD
\getenv test_password RETAILCORE_TEST_PASSWORD

-- The local development role owns its database and may create Prisma shadow databases.
CREATE ROLE retailcore_dev LOGIN NOSUPERUSER CREATEDB NOCREATEROLE PASSWORD :'dev_password';
CREATE ROLE retailcore_test LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD :'test_password';

CREATE DATABASE retailcore_dev OWNER retailcore_dev;
CREATE DATABASE retailcore_test OWNER retailcore_test;

REVOKE ALL ON DATABASE retailcore_dev FROM PUBLIC;
REVOKE ALL ON DATABASE retailcore_test FROM PUBLIC;
