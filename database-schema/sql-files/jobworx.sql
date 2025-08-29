\echo 'Delete and recreate jobworx db?'
\prompt 'Return for yes or control-C to cancel > ' foo

DROP DATABASE jobworx;
CREATE DATABASE jobworx;
\connect jobworx

\i jobworx-schema.sql

\echo 'Delete and recreate jobworx_test db?'
\prompt 'Return for yes or control-C to cancel > ' foo

DROP DATABASE jobworx_test;
CREATE DATABASE jobworx_test;
\connect jobworx_test

\i jobworx-schema.sql