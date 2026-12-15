-- The two roles every environment has, made once, when the volume is new.
-- injeraye_owner owns the database and runs every migration.
-- injeraye_app is the application's login: no superuser, no BYPASSRLS, owning nothing, so row security holds it.
create role injeraye_owner login password 'injeraye_owner_dev' nosuperuser nobypassrls nocreaterole nocreatedb;
create role injeraye_app login password 'injeraye_app_dev' nosuperuser nobypassrls nocreaterole nocreatedb;
create database injeraye owner injeraye_owner;
